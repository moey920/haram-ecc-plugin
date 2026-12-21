'use strict';
// haram 훅 공통: 입력 읽기 · 설정 합치기 · 결과 내보내기.
//
// 설정 파일(둘 다 없어도 된다 — 없으면 기본값):
//   사용자: ~/.claude/haram/config.json         (CLAUDE_CONFIG_DIR 가 있으면 그 아래 haram/)
//   프로젝트: <프로젝트>/.claude/haram.json       (프로젝트 값이 사용자 값을 덮는다, 목록은 합친다)
// 모든 훅 끄기: 환경변수 HARAM_HOOKS=off

const fs = require('fs');
const os = require('os');
const path = require('path');

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function claudeDir() {
  const d = (process.env.CLAUDE_CONFIG_DIR || '').trim();
  if (!d) return path.join(os.homedir(), '.claude');
  return d.startsWith('~') ? path.join(os.homedir(), d.slice(1)) : d;
}

function projectDir(input) {
  return (process.env.CLAUDE_PROJECT_DIR || (input && input.cwd) || process.cwd()).trim();
}

function readJson(p) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
  } catch (_) {
    return null;
  }
}

function merge(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const out = { ...a };
    for (const k of Object.keys(b)) out[k] = k in a ? merge(a[k], b[k]) : b[k];
    return out;
  }
  return b === undefined ? a : b;
}

function userConfigPath() {
  return path.join(claudeDir(), 'haram', 'config.json');
}

function projectConfigPath(input) {
  return path.join(projectDir(input), '.claude', 'haram.json');
}

function loadConfig(input) {
  const user = readJson(userConfigPath()) || {};
  const proj = readJson(projectConfigPath(input)) || {};
  return merge(user, proj);
}

function hooksOff(cfg) {
  if (String(process.env.HARAM_HOOKS || '').toLowerCase() === 'off') return true;
  return cfg && cfg.hooks && cfg.hooks.enabled === false;
}

function ruleOff(cfg, id) {
  const list = (cfg && cfg.hooks && cfg.hooks.disable) || [];
  return list.map(String).includes(id);
}

// 사용자가 「묻지 말고 진행」을 고른 권한 모드. 이때는 Claude Code 가 스스로 판단한다
// (auto 는 자동 모드 판단기가 위험한 명령을 따로 막는다). 이 모드에서 훅이 'ask' 를 내면
// 판단기보다 먼저 사용자에게 묻게 되어, 사용자가 고른 모드를 훅이 뒤집는다.
const NO_ASK_MODES = new Set(['auto', 'bypassPermissions', 'dontAsk']);

// 'ask' 를 내지 않고 그 모드의 판단에 맡길지. 'deny' 규칙은 모드와 상관없이 그대로 막는다.
// 자동 모드에서도 계속 물으려면 설정 hooks.askInAutoMode = true.
function deferAsk(input, cfg) {
  if (cfg && cfg.hooks && cfg.hooks.askInAutoMode === true) return false;
  return NO_ASK_MODES.has(String((input && input.permission_mode) || ''));
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj));
}

// PreToolUse 결정: 'deny' 는 막고, 'ask' 는 사용자에게 확인을 받는다.
function decide(decision, reason) {
  emit({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: decision,
      permissionDecisionReason: `[haram] ${reason}`,
    },
  });
}

module.exports = {
  readInput, loadConfig, hooksOff, ruleOff, deferAsk, emit, decide,
  claudeDir, projectDir, userConfigPath, projectConfigPath, readJson,
};
