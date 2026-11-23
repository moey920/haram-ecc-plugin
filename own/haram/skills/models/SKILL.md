---
name: models
description: haram 에이전트가 쓰는 모델(fable · opus · sonnet · haiku)을 보여 주거나 바꾼다. 사용자가 에이전트 모델을 보거나 바꾸고 싶어 할 때(「검토 에이전트는 opus 로」, 「다 sonnet 으로 내려 줘」, 「지금 모델 표 보여 줘」) 쓴다.
---

# haram 에이전트 모델 보기 · 바꾸기

바꾼 값은 다시 만들 필요 없이 **다음에 에이전트를 부를 때부터** 적용된다(에이전트를 부르는 순간 훅이 모델을 바꿔 끼운다).

## 지금 표 보기

```bash
node "${CLAUDE_SKILL_DIR}/models.js" show
```

결과 표를 그대로 보여 주고, 굵게 표시된 것이 개인 · 프로젝트 설정으로 바뀐 것이라고 한 줄 붙인다.

## 바꾸기

```bash
node "${CLAUDE_SKILL_DIR}/models.js" set <묶음 또는 에이전트> <fable|opus|sonnet|haiku|default> [--project]
```

- 묶음 네 개: `design`(설계 · 계획) · `deep`(깊은 검토) · `build`(만들기 · 고치기 · 언어별 검토) · `lookup`(찾기 · 문서). 묶음을 바꾸면 그 묶음 에이전트가 모두 바뀐다.
- 에이전트 하나만: `python-reviewer` 처럼 이름을 쓴다.
- `default` 는 그 설정을 지우고 팀 기본값으로 돌린다. 전부 되돌리기는 `node "${CLAUDE_SKILL_DIR}/models.js" reset`.
- `--project` 를 붙이면 지금 프로젝트에만(`.claude/haram.json`), 없으면 사용자 전체(`~/.claude/haram/config.json`)에 적용된다.

사용자의 말을 묶음 · 에이전트와 모델로 옮겨 명령을 실행한 뒤, `show` 로 바뀐 표를 보여 준다. 무엇을 바꿀지 분명하지 않으면 묶음 단위로 바꾸는 쪽을 권한다.

## 고를 때 기준 (가격은 입력 · 출력 백만 토큰당)

| 모델 | 언제 | 가격 |
|---|---|---|
| fable | 되돌리기 어려운 설계 · 계획, 오래 막힌 어려운 문제 | $8 · $40 |
| opus | 보안 · 숨은 실패 · 코드 검토처럼 깊은 판단 | $4 · $20 |
| sonnet | 일상 작성 · 수정 · 테스트 · 언어별 검토 | $2 · $10 |
| haiku | 파일 찾기 · 문서 찾기 · 주석 확인처럼 가벼운 일 | 약 $0.1 · $0.5 |

구독으로 쓰는 경우에도 비싼 모델일수록 사용 한도가 빨리 줄어든다.
팀 기본값 자체를 바꾸려면 저장소의 `config/models.toml` 을 고치고 다시 만든다.
