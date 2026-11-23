#!/usr/bin/env node
'use strict';
// haram 에이전트 모델 보기 · 바꾸기 (다시 만들 필요 없이 바로 적용)
//
//   node models.js show                       지금 표
//   node models.js set <묶음|에이전트> <모델> [--project]
//   node models.js reset [--project]          개인 · 프로젝트 모델 설정 지우기
//
// 묶음: design(설계 · 계획) · deep(깊은 검토) · build(만들기 · 고치기) · lookup(찾기 · 문서)
// 모델: fable · opus · sonnet · haiku · default(설정 지우고 팀 기본값으로)
// --project 를 붙이면 <프로젝트>/.claude/haram.json 에, 없으면 ~/.claude/haram/config.json 에 적는다.

const fs = require('fs');
const path = require('path');
const common = require('../../hooks/lib/common');

const MODELS = ['fable', 'opus', 'sonnet', 'haiku'];
const GROUPS = { design: '설계 · 계획', deep: '깊은 검토', build: '만들기 · 고치기', lookup: '찾기 · 문서' };

function agentsMap() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'hooks', 'agents.json'), 'utf8'));
}

function load(p) { return common.readJson(p) || {}; }
function save(p, obj) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n');
}

function show() {
  const map = agentsMap();
  const cfg = common.loadConfig({ cwd: process.cwd() });
  const m = cfg.models || {};
  const rows = Object.entries(map).map(([id, a]) => {
    const short = a.agent;
    const over = (m.agents || {})[id] || (m.agents || {})[short] || ((m.groups || {})[a.group]);
    return { id, group: a.group, team: a.model, now: over || a.model, over: Boolean(over) };
  });
  const byGroup = {};
  for (const r of rows) (byGroup[r.group] = byGroup[r.group] || []).push(r);
  const lines = ['| 묶음 | 에이전트 | 팀 기본 | 지금 |', '|---|---|---|---|'];
  for (const g of Object.keys(GROUPS).concat(Object.keys(byGroup).filter(k => !GROUPS[k]))) {
    for (const r of byGroup[g] || []) {
      lines.push(`| ${g} (${GROUPS[g] || '직접 지정'}) | ${r.id} | ${r.team} | ${r.over ? '**' + r.now + '**' : r.now} |`);
    }
  }
  console.log(lines.join('\n'));
  console.log(`\n사용자 설정: ${common.userConfigPath()}`);
  console.log(`프로젝트 설정: ${common.projectConfigPath({ cwd: process.cwd() })}`);
  console.log('굵게 = 개인 · 프로젝트 설정으로 바뀐 것 (main = 메인 대화 모델을 따라감)');
}

function set(target, model, project) {
  const map = agentsMap();
  model = String(model || '').toLowerCase();
  if (![...MODELS, 'default'].includes(model)) throw new Error(`모델은 ${MODELS.join(' · ')} · default 중 하나예요: ${model}`);
  const isGroup = Object.prototype.hasOwnProperty.call(GROUPS, target);
  const ids = Object.keys(map);
  const agentId = ids.find(id => id === target || map[id].agent === target);
  if (!isGroup && !agentId) throw new Error(`없는 묶음 · 에이전트예요: ${target} (묶음: ${Object.keys(GROUPS).join(' · ')})`);
  const p = project ? common.projectConfigPath({ cwd: process.cwd() }) : common.userConfigPath();
  const cfg = load(p);
  cfg.models = cfg.models || {};
  const key = isGroup ? 'groups' : 'agents';
  const name = isGroup ? target : map[agentId].agent;
  cfg.models[key] = cfg.models[key] || {};
  if (model === 'default') delete cfg.models[key][name]; else cfg.models[key][name] = model;
  save(p, cfg);
  console.log(`${isGroup ? '묶음' : '에이전트'} ${name} → ${model === 'default' ? '팀 기본값' : model} (${p})`);
}

function reset(project) {
  const p = project ? common.projectConfigPath({ cwd: process.cwd() }) : common.userConfigPath();
  const cfg = load(p);
  delete cfg.models;
  save(p, cfg);
  console.log(`모델 설정을 지웠어요 (${p}) — 팀 기본값으로 돌아갑니다.`);
}

const [cmd, a, b] = process.argv.slice(2);
const project = process.argv.includes('--project');
try {
  if (cmd === 'set') set(a, b, project);
  else if (cmd === 'reset') reset(project);
  else show();
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
