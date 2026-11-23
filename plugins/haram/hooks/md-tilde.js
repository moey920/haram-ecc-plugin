#!/usr/bin/env node
'use strict';
// PostToolUse(Write · Edit · MultiEdit): 한국어 마크다운에서 범위를 ASCII 물결표(~)로 적으면
// 렌더러에 따라 취소선이 된다(「1~2주」 두 개면 사이 글자에 줄이 그어진다).
// 고친 .md 에 그런 곳이 있으면 Claude 에게 전각 ～ 로 바꾸라고 알려 준다(막지는 않는다).
// 끄기: 설정 markdown.fullwidthTilde = false 또는 hooks.disable 에 "md-tilde".

const fs = require('fs');
const path = require('path');
const { readInput, loadConfig, hooksOff, ruleOff, emit } = require('./lib/common');

const RANGE = /[0-9A-Za-z가-힣)\]%]\s?~(?![~\/])\s?[0-9A-Za-z가-힣(\[]/;

function findLines(text) {
  const out = [];
  let fence = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; return; }
    if (fence) return;
    const plain = line.replace(/`[^`]*`/g, '').replace(/\]\([^)]*\)/g, ']');
    if (RANGE.test(plain)) out.push(i + 1);
  });
  return out;
}

function main() {
  const input = readInput();
  const cfg = loadConfig(input);
  if (hooksOff(cfg) || ruleOff(cfg, 'md-tilde')) return;
  if (cfg.markdown && cfg.markdown.fullwidthTilde === false) return;
  const file = (input.tool_input && input.tool_input.file_path) || '';
  if (!/\.(md|mdx|markdown)$/i.test(file)) return;
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return; }
  if (!/[가-힣]/.test(text)) return;
  const lines = findLines(text);
  if (!lines.length) return;
  const shown = lines.slice(0, 8).join(', ') + (lines.length > 8 ? ` 외 ${lines.length - 8}줄` : '');
  emit({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: `[haram] ${path.basename(file)} ${shown}번째 줄에 범위를 뜻하는 ASCII 물결표(~)가 있어요. 마크다운에서 취소선으로 보일 수 있으니 전각 물결표(～)로 바꿔 주세요. 코드 · 경로(~/) 안의 ~ 는 그대로 둡니다.`,
    },
  });
}

if (require.main === module) main();
module.exports = { findLines };
