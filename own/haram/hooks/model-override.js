#!/usr/bin/env node
'use strict';
// PreToolUse(Agent): 에이전트를 부르는 순간 개인 · 프로젝트 설정의 모델로 바꿔 끼운다.
// 팀 기본값(에이전트 파일에 적힌 모델)은 그대로 두고, 설정에 적힌 것만 덮는다.
//
// 설정 예 (~/.claude/haram/config.json 또는 <프로젝트>/.claude/haram.json):
//   { "models": { "groups": { "build": "opus" }, "agents": { "python-reviewer": "fable" } } }
// 쓸 수 있는 값: fable · opus · sonnet · haiku (Claude Code 가 그 이름의 최신 모델로 바꾼다)

const fs = require('fs');
const path = require('path');
const { readInput, loadConfig, hooksOff, ruleOff, emit } = require('./lib/common');

const ALIASES = new Set(['fable', 'opus', 'sonnet', 'haiku']);

function agentsMap() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'agents.json'), 'utf8')); } catch (_) { return {}; }
}

function resolve(subagentType, cfg, map) {
  const m = (cfg && cfg.models) || {};
  const short = String(subagentType).split(':').pop();
  const info = map[subagentType] || null;
  const byAgent = (m.agents || {})[subagentType] || (m.agents || {})[short];
  if (byAgent) return String(byAgent).toLowerCase();
  if (info && info.group && (m.groups || {})[info.group]) return String(m.groups[info.group]).toLowerCase();
  return null;
}

function main() {
  const input = readInput();
  const cfg = loadConfig(input);
  if (hooksOff(cfg) || ruleOff(cfg, 'model-override')) return;
  const ti = input.tool_input || {};
  if (!ti.subagent_type) return;
  const target = resolve(ti.subagent_type, cfg, agentsMap());
  if (!target || !ALIASES.has(target) || ti.model === target) return;
  emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', updatedInput: { ...ti, model: target } } });
}

if (require.main === module) main();
module.exports = { resolve };
