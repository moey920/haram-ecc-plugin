#!/usr/bin/env node
'use strict';
// SessionStart: 이 묶음의 에이전트를 언제 맡기는지(routing.md)를 대화 첫머리에 넣는다.
// 사용자가 에이전트 이름을 말하지 않아도 Claude 가 알아서 고르게 하려는 것이다.
// 끄기: hooks.disable 에 "routing".

const fs = require('fs');
const path = require('path');
const { readInput, loadConfig, hooksOff, ruleOff, emit } = require('./lib/common');

function main() {
  const input = readInput();
  const cfg = loadConfig(input);
  if (hooksOff(cfg) || ruleOff(cfg, 'routing')) return;
  let text = '';
  try { text = fs.readFileSync(path.join(__dirname, '..', 'routing.md'), 'utf8').trim(); } catch (_) { return; }
  if (!text) return;
  const m = cfg.models || {};
  const parts = [
    ...Object.entries(m.groups || {}).map(([k, v]) => `${k} 묶음 → ${v}`),
    ...Object.entries(m.agents || {}).map(([k, v]) => `${k} → ${v}`),
  ];
  if (parts.length && /^## haram 핵심/m.test(text)) text += `\n\n개인 모델 설정(부를 때 자동 적용): ${parts.join(', ')}`;
  emit({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } });
}

main();
