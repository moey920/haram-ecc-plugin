#!/usr/bin/env node
'use strict';
// PreToolUse(Bash): 되돌리기 어려운 명령은 막거나(deny) 사용자 확인(ask)을 받는다.
// 규칙 하나를 끄려면 설정 hooks.disable 에 규칙 이름을 넣는다(README 「자동 안전 훅」).
// 자동 모드 · 권한 건너뛰기 모드에서는 'ask' 를 내지 않고 그 모드의 판단에 맡긴다(lib/common deferAsk).
// 'deny' 와 설정으로 지정한 보호 대상(protect)은 모드와 상관없이 그대로다.

const { readInput, loadConfig, hooksOff, ruleOff, deferAsk, decide } = require('./lib/common');

// 따옴표 안 글자와 here-doc 본문을 지운다 — echo "rm -rf /" 같은 설명 글을 명령으로 오해하지 않게.
function stripQuoted(cmd) {
  return cmd
    .replace(/<<-?\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?[^\n]*\n[\s\S]*?\n\s*\1\b/g, ' ')
    .replace(/'[^']*'/g, "''")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""');
}

// here-doc 본문만 지운다(따옴표는 둔다) — 코드 파일을 고치는 스크립트 안의 SQL 글자를 명령으로 보지 않게.
function stripHeredocs(cmd) {
  return cmd.replace(/<<-?\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?[^\n]*\n[\s\S]*?\n\s*\1\b/g, ' ');
}

// 한 토막의 첫 명령 이름(앞의 VAR=값 · sudo · env · time · 괄호는 건너뛴다)
function firstCommand(seg) {
  const toks = seg.replace(/^[\s($]+/, '').split(/\s+/).filter(Boolean);
  for (const t of toks) {
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t) || t === 'sudo' || t === 'env' || t === 'time' || t === 'nohup' || t === 'exec') continue;
    return t.replace(/^.*\//, '');
  }
  return '';
}

function segments(cmd) {
  return cmd.split(/\|\||&&|[;|\n]/).map(s => s.trim()).filter(Boolean);
}

const DANGEROUS_RM_TARGETS = new Set([
  '/', '/*', '~', '~/', '~/*', '$HOME', '$HOME/', '$HOME/*', '${HOME}', '${HOME}/', '${HOME}/*',
  '/home', '/home/', '/root', '/root/', '/etc', '/usr', '/var', '/boot', '/bin', '/lib',
]);

function rmRoot(stripped) {
  for (const seg of segments(stripped)) {
    const t = seg.split(/\s+/);
    let i = t.indexOf('rm');
    if (i < 0) continue;
    let r = false; let f = false; const targets = [];
    for (const tok of t.slice(i + 1)) {
      if (tok === '--recursive') r = true;
      else if (tok === '--force') f = true;
      else if (/^-[a-zA-Z]+$/.test(tok)) { if (/r/i.test(tok)) r = true; if (/f/.test(tok)) f = true; }
      else if (tok === '--') continue;
      else targets.push(tok.replace(/\/+$/, (m) => (m ? '/' : '')));
    }
    if (r && f && targets.some(x => DANGEROUS_RM_TARGETS.has(x) || DANGEROUS_RM_TARGETS.has(x.replace(/\/$/, '')))) return true;
  }
  return false;
}

// 받은 내용을 「프로그램으로」 돌리는지 본다. 데이터로만 읽는 것은 통과:
//   curl … | python3 -c '…' · | python3 -m json.tool · | node -e '…' · | jq · | bash -c '…' · | python3 내파일.py
// 프로그램으로 돌리는 것: curl … | bash · | sh -s · | python3 · | python3 - · | node
const INTERP = /^(?:sh|bash|zsh|dash|ksh|python[0-9.]*|node|perl|ruby|php)$/;
function inlineFlag(cmd, tok) {
  if (/^(?:sh|bash|zsh|dash|ksh)$/.test(cmd)) return /^-[a-zA-Z]*c[a-zA-Z]*$/.test(tok) && !/s/.test(tok) ? 'safe' : (/^-[a-zA-Z]*s/.test(tok) ? 'exec' : null);
  if (/^python/.test(cmd)) return /^-[a-zA-Z]*[cm]$/.test(tok) ? 'safe' : null;
  if (cmd === 'node') return /^(?:-e|--eval|-p|--print)$/.test(tok) ? 'safe' : null;
  if (cmd === 'perl') return /^-[a-zA-Z]*[eE][a-zA-Z]*$/.test(tok) ? 'safe' : null;
  if (cmd === 'ruby') return tok === '-e' ? 'safe' : null;
  if (cmd === 'php') return tok === '-r' ? 'safe' : null;
  return null;
}
function pipeToShell(stripped) {
  if (!/\b(?:curl|wget)\b/.test(stripped)) return false;
  for (const line of stripped.split(/\|\||&&|[;\n]/)) {
    const stages = line.split('|');
    const from = stages.findIndex(st => /\b(?:curl|wget)\b/.test(st));
    if (from < 0) continue;
    for (const st of stages.slice(from + 1)) {
      const toks = st.trim().split(/\s+/).filter(Boolean);
      while (toks.length && (toks[0] === 'sudo' || toks[0] === 'env' || /^[A-Za-z_][A-Za-z0-9_]*=/.test(toks[0]))) toks.shift();
      const cmd = (toks[0] || '').replace(/^.*\//, '');
      if (!INTERP.test(cmd)) continue;
      let verdict = 'exec';
      for (const tok of toks.slice(1)) {
        const f = inlineFlag(cmd, tok);
        if (f) { verdict = f; break; }
        if (tok === '-') { verdict = 'exec'; break; }
        if (tok.startsWith('-')) continue;
        verdict = 'safe'; // 내 컴퓨터의 스크립트 파일을 돌리고, 받은 내용은 그 입력(데이터)일 뿐
        break;
      }
      if (verdict === 'exec') return true;
    }
  }
  return false;
}

// SQL · 그래프 삭제 낱말을 볼 범위. DB 프로그램(sqlite3 · psql · cypher-shell · redis-cli …)을 부르면 전부,
// 아니면 here-doc 본문(코드 편집 스크립트)과 읽기 명령(grep · cat · git …) 토막은 빼고 본다.
const DB_CLIENT = /\b(?:sqlite3|psql|mysql|mariadb|cypher-shell|redis-cli|mongosh|mongo|clickhouse(?:-client)?|duckdb|sqlcmd|cqlsh)\b/;
const READ_ONLY = new Set(['grep', 'egrep', 'fgrep', 'rg', 'ag', 'ack', 'git', 'echo', 'printf', 'cat', 'head', 'tail', 'less', 'more',
  'sed', 'awk', 'wc', 'sort', 'uniq', 'diff', 'find', 'ls', 'jq', 'tee', 'cut', 'tr', 'nl', 'column']);
function sqlScope(full, stripped) {
  if (DB_CLIENT.test(stripped)) return full;
  return segments(stripHeredocs(full)).filter(seg => !READ_ONLY.has(firstCommand(seg))).join('\n');
}

const GIT = String.raw`\bgit\s+(?:-C\s+\S+\s+|-c\s+\S+\s+)*`;
// 각 규칙은 한 명령 토막 안에서만 본다([^\n;&|]*) — 「git commit -m … && grep -n x」의 -n 을 커밋 옵션으로 잘못 잡지 않게(11/27)
const RULES = [
  // ── 막기(deny)
  { id: 'no-verify', level: 'deny', on: 'stripped',
    re: new RegExp(GIT + String.raw`(?:commit|push|merge|rebase|cherry-pick|am)\b[^\n;&|]*\s--no-verify\b`),
    msg: 'git 검사 훅을 건너뛰는 --no-verify 는 막았어요. 검사가 실패한 원인을 고쳐 주세요.' },
  { id: 'no-verify', level: 'deny', on: 'stripped',
    re: new RegExp(GIT + String.raw`commit\b[^\n;&|]*\s-[a-zA-Z]*n[a-zA-Z]*(?=\s|$)`),
    msg: 'git commit -n(검사 건너뛰기)은 막았어요. 검사가 실패한 원인을 고쳐 주세요.' },
  { id: 'rm-root', level: 'deny', on: 'stripped', test: rmRoot,
    msg: '루트 · 홈 같은 시스템 폴더를 통째로 지우는 rm -rf 는 막았어요.' },
  { id: 'disk-wipe', level: 'deny', on: 'stripped',
    re: /\bmkfs(?:\.\w+)?\s|\bdd\b[^\n;&|]*\bof=\/dev\/(?:sd|nvme|hd|vd|xvd|disk|mmcblk)|>\s*\/dev\/(?:sd|nvme|hd|vd)[a-z0-9]/,
    msg: '디스크를 덮어쓰는 명령(mkfs · dd of=/dev/…)은 막았어요.' },
  { id: 'fork-bomb', level: 'deny', on: 'stripped', re: /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/,
    msg: '시스템을 멈추게 하는 명령은 막았어요.' },

  // ── 확인 받기(ask)
  { id: 'force-push', level: 'ask', on: 'stripped',
    re: new RegExp(GIT + String.raw`push\b[^\n;&|]*(?:\s--force(?:-with-lease|-if-includes)?\b|\s-[a-zA-Z]*f[a-zA-Z]*(?=\s|$)|\s\+[^\s]+)`),
    msg: '강제 push 는 원격 기록을 덮어써요.' },
  { id: 'reset-hard', level: 'ask', on: 'stripped', re: new RegExp(GIT + String.raw`reset\b[^\n;&|]*\s--hard\b`),
    msg: 'git reset --hard 는 커밋하지 않은 변경을 지워요.' },
  { id: 'git-clean', level: 'ask', on: 'stripped', re: new RegExp(GIT + String.raw`clean\b[^\n;&|]*\s-[a-zA-Z]*f`),
    msg: 'git clean -f 는 추적하지 않는 파일을 지워요.' },
  { id: 'branch-delete', level: 'ask', on: 'stripped', re: new RegExp(GIT + String.raw`branch\b[^\n;&|]*\s(?:-D\b|--delete\s+--force\b|-d\s+-f\b)`),
    msg: '합치지 않은 브랜치를 강제로 지워요.' },
  { id: 'discard-changes', level: 'ask', on: 'stripped',
    re: new RegExp(GIT + String.raw`(?:checkout\s+(?:--\s+)?\.(?=\s|$)|restore\s+(?:--worktree\s+)?\.(?=\s|$)|stash\s+(?:drop|clear)\b)`),
    msg: '작업 중인 변경을 버려요.' },
  { id: 'docker-prune', level: 'ask', on: 'stripped',
    re: /\bdocker\s+(?:system|volume|image|container|builder|network)\s+prune\b|\bdocker\s+volume\s+rm\b/,
    msg: 'docker 정리 · 볼륨 삭제는 데이터를 지울 수 있어요.' },
  { id: 'compose-down-volumes', level: 'ask', on: 'stripped',
    re: /\bdocker[\s-]compose\b[^\n;&|]*\bdown\b[^\n;&|]*\s(?:-v\b|--volumes\b)/,
    msg: 'docker compose down -v 는 볼륨(데이터)까지 지워요.' },
  { id: 'sql-drop', level: 'ask', on: 'sql',
    re: /\bDROP\s+(?:TABLE|DATABASE|SCHEMA|INDEX|VIEW|COLLECTION|KEYSPACE)\b|\bTRUNCATE\s+(?:TABLE\s+)?[A-Za-z_"`]|\bDELETE\s+FROM\s+[A-Za-z_."`]+\s*(?:;|$|["'])/i,
    msg: 'DB 테이블 · 데이터를 지우는 SQL 이에요.' },
  { id: 'graph-delete', level: 'ask', on: 'sql', re: /\bDETACH\s+DELETE\b|\bFLUSH(?:ALL|DB)\b|\bdropDatabase\s*\(/i,
    msg: '그래프 DB · Redis · MongoDB 데이터를 지우는 명령이에요.' },
  { id: 'k8s-delete', level: 'ask', on: 'stripped', re: /\bkubectl\s+delete\b|\bhelm\s+(?:uninstall|delete)\b/,
    msg: '쿠버네티스 자원을 지워요.' },
  { id: 'terraform-destroy', level: 'ask', on: 'stripped', re: /\bterraform\s+(?:destroy\b|apply\b[^\n;&|]*-destroy\b)/,
    msg: 'terraform 으로 인프라를 지워요.' },
  { id: 'pipe-to-shell', level: 'ask', on: 'stripped', test: pipeToShell,
    msg: '인터넷에서 받은 스크립트를 바로 실행해요.' },
  { id: 'chmod-777', level: 'ask', on: 'stripped', re: /\bchmod\s+(?:-[a-zA-Z]+\s+)*0?777\b/,
    msg: '누구나 쓰고 실행할 수 있게 권한을 열어요.' },
  { id: 'sudo-rm', level: 'ask', on: 'stripped', re: /\bsudo\s+rm\s+-[a-zA-Z]*r/,
    msg: '관리자 권한으로 폴더를 지워요.' },
];

// 쓰기로 보이는 낱말(낱말 단위로 찾는다 — 「postgres」 안의 post 는 아니다)
const DEFAULT_WRITE_RE = new RegExp([
  String.raw`\b(?:insert|update|delete|drop|create|alter|truncate|merge|remove|upsert|replace)\b`,
  String.raw`\b(?:flushall|flushdb|hset|hdel|lpush|rpush|sadd|zadd|expire|restore|load|write)\b`,
  String.raw`\bset\s`, String.raw`\bdel\s`, String.raw`-X\s*(?:PUT|POST|DELETE|PATCH)\b`,
  String.raw`--(?:clear|request\s+(?:PUT|POST|DELETE|PATCH))\b`,
].join('|'), 'i');

function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function checkProtect(full, cfg) {
  const p = cfg.protect;
  if (!p) return null;
  const lower = full.toLowerCase();
  const hits = [];
  for (const port of p.ports || []) {
    // 접속 모양일 때만 — 문서 · 검색어 안의 숫자(「Neo4j 7687 쓰기 금지」)는 보지 않는다
    if (new RegExp(String.raw`(?:[:@=]\s*|(?:^|\s)-p\s*|--port[=\s]\s*|port["']?\s*[=:]\s*)${String(port)}(?![0-9])`, 'i').test(full)) hits.push(`포트 ${port}`);
  }
  for (const h of p.hosts || []) if (h && lower.includes(String(h).toLowerCase())) hits.push(`주소 ${h}`);
  for (const d of p.paths || []) if (d && full.includes(String(d))) hits.push(`경로 ${d}`);
  if (!hits.length) return null;
  const always = p.mode === 'always';
  const writeRe = Array.isArray(p.writeWords) && p.writeWords.length
    ? new RegExp(p.writeWords.map(w => `\\b${escapeRe(w)}\\b`).join('|'), 'i')
    : DEFAULT_WRITE_RE;
  if (!always && !writeRe.test(full)) return null;
  const note = p.note ? ` — ${p.note}` : '';
  return `지켜야 할 대상(${hits.join(', ')})에 쓰는 명령일 수 있어요${note}.`;
}

function checkTrailers(full, cfg) {
  const list = (cfg.commit && cfg.commit.forbidTrailers) || [];
  if (!list.length) return null;
  if (!/\bgit\b[\s\S]*\bcommit\b/.test(full)) return null;
  const lower = full.toLowerCase();
  const hit = list.find(t => lower.includes(String(t).toLowerCase()));
  return hit ? `커밋 메시지에 금지된 줄(${hit})이 있어요. 그 줄을 빼고 다시 커밋해 주세요.` : null;
}

function evaluate(full, cfg) {
  const stripped = stripQuoted(full);
  let sql = null;
  const denies = []; const asks = [];
  for (const r of RULES) {
    if (ruleOff(cfg, r.id)) continue;
    const text = r.on === 'full' ? full : r.on === 'sql' ? (sql = sql === null ? sqlScope(full, stripped) : sql) : stripped;
    const hit = r.test ? r.test(text) : r.re.test(text);
    if (hit) r.level === 'deny' ? denies.push(r.msg) : asks.push({ id: r.id, msg: r.msg });
  }
  if (!ruleOff(cfg, 'commit-trailer')) { const m = checkTrailers(full, cfg); if (m) denies.push(m); }
  return { denies, asks };
}

function main() {
  const input = readInput();
  const cfg = loadConfig(input);
  if (hooksOff(cfg)) return;
  const full = String((input.tool_input && input.tool_input.command) || '');
  if (!full.trim()) return;

  const { denies, asks } = evaluate(full, cfg);
  if (!ruleOff(cfg, 'protect')) { const m = checkProtect(full, cfg); if (m) asks.push({ id: 'protect', msg: m }); }

  if (denies.length) return decide('deny', [...new Set(denies)].join(' '));
  // 자동 모드 · 권한 건너뛰기 모드: 보호 대상(protect) 말고는 묻지 않고 그 모드의 판단에 맡긴다
  const left = deferAsk(input, cfg) ? asks.filter(a => a.id === 'protect') : asks;
  if (left.length) return decide('ask', [...new Set(left.map(a => a.msg))].join(' ') + ' 실행할까요?');
}

if (require.main === module) main();
module.exports = { stripQuoted, stripHeredocs, rmRoot, pipeToShell, sqlScope, evaluate, RULES, checkProtect, checkTrailers };
