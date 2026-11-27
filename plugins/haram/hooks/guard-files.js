#!/usr/bin/env node
'use strict';
// PreToolUse(Write · Edit · MultiEdit): 파일을 쓰기 전에 두 가지를 본다.
//   secret       — 비밀값(열쇠 · 토큰)이 git 에 올라갈 수 있는 파일에 들어가면 확인을 받는다.
//   lint-config  — 이미 있는 검사 설정(eslint · ruff · mypy 등)을 고치면 확인을 받는다.
//                  오류를 고치지 않고 검사를 느슨하게 만드는 것을 막으려는 것이다.
// 자동 모드 · 권한 건너뛰기 모드에서는 묻지 않고 그 모드의 판단에 맡긴다(lib/common deferAsk).

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { readInput, loadConfig, hooksOff, ruleOff, deferAsk, decide } = require('./lib/common');

const SECRET_PATTERNS = [
  [/-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY-----/, '개인 키'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS 접근 키'],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, 'GitHub 토큰'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}\b/, 'GitHub 토큰'],
  [/\bsk-ant-[A-Za-z0-9_-]{30,}/, 'Anthropic API 키'],
  [/\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/, 'API 키'],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, 'Slack 토큰'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'Google API 키'],
  [/https:\/\/[a-z0-9.-]+\.(?:webhook\.office|logic\.azure|powerplatform)\.com\/[^\s"']*sig=[^\s"']+/i, '웹훅 주소(서명 포함)'],
  [/https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/]+/, 'Slack 웹훅 주소'],
];

const LINT_CONFIG = [
  /^\.eslintrc(?:\.[a-z]+)?$/, /^eslint\.config\.[cm]?[jt]s$/, /^\.prettierrc(?:\.[a-z]+)?$/,
  /^prettier\.config\.[cm]?js$/, /^biome\.jsonc?$/, /^\.stylelintrc(?:\.[a-z]+)?$/,
  /^ruff\.toml$/, /^\.ruff\.toml$/, /^\.flake8$/, /^mypy\.ini$/, /^\.mypy\.ini$/, /^\.pylintrc$/,
  /^pyrightconfig\.json$/, /^\.golangci\.ya?ml$/, /^\.rubocop\.yml$/, /^phpstan\.neon$/,
  /^detekt\.ya?ml$/, /^\.swiftlint\.yml$/, /^analysis_options\.yaml$/, /^\.pre-commit-config\.yaml$/,
];

function newText(ti) {
  if (!ti) return '';
  if (typeof ti.content === 'string') return ti.content;
  if (typeof ti.new_string === 'string') return ti.new_string;
  if (Array.isArray(ti.edits)) return ti.edits.map(e => e.new_string || '').join('\n');
  if (typeof ti.new_source === 'string') return ti.new_source;
  return '';
}

function gitIgnored(file) {
  try {
    execFileSync('git', ['check-ignore', '-q', file], { cwd: path.dirname(file), stdio: 'ignore', timeout: 3000 });
    return true; // 종료 코드 0 = 무시되는 파일
  } catch (_) {
    return false;
  }
}

function main() {
  const input = readInput();
  const cfg = loadConfig(input);
  if (hooksOff(cfg) || deferAsk(input, cfg)) return;
  const ti = input.tool_input || {};
  const file = ti.file_path || ti.notebook_path || '';
  if (!file) return;
  const abs = path.isAbsolute(file) ? file : path.resolve(input.cwd || process.cwd(), file);
  const asks = [];

  if (!ruleOff(cfg, 'secret') && cfg.secretGuard !== false) {
    const text = newText(ti);
    const found = SECRET_PATTERNS.filter(([re]) => re.test(text)).map(([, name]) => name);
    if (found.length && !gitIgnored(abs)) {
      asks.push(`${path.basename(abs)} 에 비밀값(${[...new Set(found)].join(', ')})이 들어가요. 이 파일은 git 에서 무시되지 않아 저장소에 올라갈 수 있어요.`);
    }
  }
  if (!ruleOff(cfg, 'lint-config') && cfg.lintConfigGuard !== false) {
    const base = path.basename(abs);
    if (LINT_CONFIG.some(re => re.test(base)) && fs.existsSync(abs)) {
      asks.push(`검사 설정(${base})을 고쳐요. 오류를 고치는 대신 검사를 느슨하게 만드는 것이 아닌지 확인해 주세요.`);
    }
  }
  if (asks.length) decide('ask', asks.join(' ') + ' 계속할까요?');
}

if (require.main === module) main();
module.exports = { SECRET_PATTERNS, LINT_CONFIG, newText };
