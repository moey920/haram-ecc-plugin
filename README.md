# haram-ecc-plugin

Claude Code 에 **전문 에이전트 · 스킬 · 자동 안전 훅**을 더하는 플러그인 묶음이다.
공개 플러그인 [ECC(Everything Claude Code)](https://github.com/affaan-m/ECC)(MIT)에서 개발에 쓰는 것만 골라
묶음 7개로 나누고, 에이전트 모델 지정 · 자동 배정 안내 · 안전 훅을 새로 붙였다.

- **그냥 말하면 된다.** 「커밋해도 될지 봐줘」 라고만 해도 Claude 가 언어별 검토 · 코드 검토 · 숨은 실패 찾기 ·
  보안 검토 에이전트를 알아서 함께 부르고 결과를 합쳐 보고한다. 에이전트 이름을 외울 필요가 없다.
- **에이전트마다 알맞은 모델을 쓴다.** 설계는 Fable, 깊은 검토는 Opus, 작성 · 수정은 Sonnet, 찾기는 Haiku.
  표 한 줄로 바꾸고, 개인은 `/haram:models` 로 바로 바꾼다.
- **되돌리기 어려운 명령은 막거나 확인을 받는다.** `--no-verify`, `rm -rf /`, 강제 push, `DROP TABLE` 등.
- **원본 ECC 가 바뀌면 매주 PR 로 알려 준다.** 원본 파일은 고치지 않으므로 따라가기 쉽다.

## 묶음

| 묶음 | 내용 | 에이전트 | 스킬 | 명령 | 매 대화 토큰 | 권장 |
|---|---|---:|---:|---:|---:|---|
| `haram` | 핵심 — 계획 · 설계 · 검토 · 테스트 · 보안 · git · 배포 · 안전 훅 · 모델 바꾸기 | 21 | 43 | 19 | 약 7,700 | 항상 |
| `haram-python` | Python · FastAPI · Django · PyTorch | 5 | 10 | 2 | 약 1,600 | 켬 |
| `haram-web` | TypeScript · React · Next.js · Vue · Nuxt · Angular · Vite · Node 서버 | 5 | 25 | 4 | 약 3,800 | 켬 |
| `haram-backend` | 서버 구조 · DB · Java/Kotlin(Spring) · Go · Kubernetes · Terraform | 6 | 31 | 6 | 약 4,400 | 켬 |
| `haram-ai` | LLM 앱 · 에이전트 · RAG · 평가 · MCP · 머신러닝 | 3 | 29 | 0 | 약 3,900 | 켬 |
| `haram-app` | Flutter · React Native · Android · iOS | 4 | 12 | 4 | 약 1,900 | 필요할 때 |
| `haram-more` | Rust · C++ · C# · PHP · Ruby · Godot · Jira 등 | 13 | 21 | 9 | 약 3,600 | 필요할 때 |

「매 대화 토큰」은 켜 두기만 해도 대화마다 앞에 실리는 양(Claude Code `plugin details` 계산)이다.
원본 ECC 전체는 약 50,000 토큰이다. 쓰지 않는 묶음은 끄거나 그 프로젝트에서만 켠다.
전체 목록 · 에이전트별 모델은 [CATALOG.md](CATALOG.md).

## 설치

Claude Code(터미널이나 VS Code 의 Claude 창)에서:

```
/plugin marketplace add moey920/haram-ecc-plugin
/plugin install haram@haram-ecc
/plugin install haram-python@haram-ecc
/plugin install haram-web@haram-ecc
/plugin install haram-backend@haram-ecc
/plugin install haram-ai@haram-ecc
```

VS Code 에서는 `/plugins` 로 같은 화면이 열린다. 터미널에서 설치하면 VS Code 에도 그대로 적용된다(설정을 같이 쓴다).
비공개 저장소라면 그 컴퓨터의 git 이 GitHub 에 로그인돼 있어야 한다(`gh auth login` 뒤 `gh auth setup-git`, 또는 SSH 키).

**프로젝트마다 묶음 켜기** — 저장소의 `.claude/settings.json` 에 적어 두면 그 프로젝트를 여는 사람 모두에게 같은 묶음이 켜진다.

```json
{
  "enabledPlugins": {
    "haram@haram-ecc": true,
    "haram-python@haram-ecc": true,
    "haram-app@haram-ecc": false
  }
}
```

**새 판 받기**: `/plugin marketplace update haram-ecc` (또는 `/plugin` → Marketplaces 에서 자동 갱신 켜기).
**지우기**: `/plugin uninstall haram@haram-ecc`.

## 쓰는 법

평소처럼 말하면 된다. 세션이 시작될 때 각 묶음이 「어떤 상황에 어느 에이전트를 맡기는지」 안내를 Claude 에게 넣어 준다.

| 이렇게 말하면 | Claude 가 맡기는 곳 |
|---|---|
| 「커밋해도 될지 봐줘」 · 「이 PR 검토해 줘」 | 언어별 검토 + `haram:code-reviewer` (+ 오류 처리면 `silent-failure-hunter`, 입력 · 인증이면 `security-reviewer`) — 한 번에 함께 |
| 「결제 기능 새로 만들자」 | `haram:planner` 로 계획부터 |
| 「이 구조 이렇게 바꿔도 될까」 | `haram:architect` |
| 「빌드가 깨졌어」 | `haram:build-error-resolver` (또는 언어별 빌드 오류 에이전트) |
| 「이 코드 어디서 쓰이는지 찾아 줘」 | `haram:code-explorer` |

한두 줄 고치기나 짧은 질문은 Claude 가 직접 한다. 맡기면 그만큼 시간과 사용량이 더 든다
(시험: 21줄 변경 검토를 직접 하면 약 20초 · $0.2～0.3, 에이전트 4개에 맡기면 약 57초 · $0.7 — 대신 놓친 결함을 하나 더 찾았다).

직접 부르는 명령도 있다: `/haram:plan` · `/haram:code-review` · `/haram:build-fix` · `/haram:test-coverage` · `/haram:review-pr` 등([CATALOG.md](CATALOG.md)).

## 모델 바꾸기

에이전트는 네 묶음 중 하나에 속하고, 묶음마다 모델이 정해져 있다.

| 묶음 | 하는 일 | 팀 기본 모델 | 가격(입력 · 출력, 백만 토큰당) |
|---|---|---|---|
| `design` | 설계 · 계획 (planner · architect 등) | Fable 5.2 | $8 · $40 |
| `deep` | 깊은 검토 (코드 · 보안 · 숨은 실패 · DB · 성능 · ML/RAG) | Opus 5.5 | $4 · $20 |
| `build` | 만들기 · 고치기 · 테스트 · 언어별 검토 · 빌드 오류 | Sonnet 5.5 | $2 · $10 |
| `lookup` | 찾기 · 문서 · 주석 · 커밋 메시지 | Haiku 5.5 | 약 $0.1 · $0.5 |

메인 대화의 모델은 지금처럼 VS Code 에서 고르면 된다. 에이전트 모델은 그것과 따로 움직인다
(`main` 으로 정하면 메인 모델을 따라간다).

**나만 바꾸기 (바로 적용, 다시 만들 필요 없음)** — Claude 에게 말하거나 `/haram:models`:

```
/haram:models 검토는 다 opus 로, python-reviewer 는 fable 로
```

내부적으로는 `~/.claude/haram/config.json`(프로젝트만이면 `.claude/haram.json`)에 이렇게 적힌다.
에이전트를 부르는 순간 훅이 이 값으로 모델을 바꿔 끼운다.

```json
{ "models": { "groups": { "build": "opus" }, "agents": { "python-reviewer": "fable" } } }
```

**팀 기본값 바꾸기** — [config/models.toml](config/models.toml) 에서 `[groups]` 한 줄(묶음 전체) 또는 `[agents]` 한 줄(에이전트 하나)을
고치고 `python3 scripts/build.py` 로 다시 만들어 커밋한다. 새 모델이 나오면 `[models]` 의 정확한 모델 이름 한 줄만 바꾼다.

## 자동 안전 훅

| 종류 | 무엇 |
|---|---|
| **막기** | `--no-verify` · `git commit -n` · 루트 · 홈을 지우는 `rm -rf` · 디스크 덮어쓰기(`mkfs` · `dd of=/dev/…`) |
| **확인 받기** | 강제 push · `git reset --hard` · `git clean -f` · `git branch -D` · 변경 버리기 · docker 정리 · 볼륨 삭제 · `DROP` · `TRUNCATE` · 조건 없는 `DELETE` · 그래프 · Redis 전체 삭제 · `kubectl delete` · `terraform destroy` · `curl … \| bash` · `chmod 777` |
| **확인 받기(파일)** | 비밀값(개인 키 · API 키 · 토큰 · 서명 붙은 웹훅 주소)이 git 에 올라갈 파일에 들어갈 때 · 이미 있는 검사 설정(eslint · ruff · mypy 등)을 고칠 때 |
| **알려 주기** | 한국어 .md 에 범위 물결표(`1~2`)를 쓰면 전각 `～` 로 바꾸라고 알려 준다(마크다운에서 취소선이 되므로) |

**프로젝트 규칙** — `/haram:setup` 또는 `.claude/haram.json`:

```json
{
  "protect": { "ports": [5432], "hosts": ["prod-db.internal"], "note": "운영 DB — 작업용은 5433" },
  "commit": { "forbidTrailers": ["Co-Authored-By"] },
  "hooks": { "disable": ["md-tilde"] }
}
```

- `protect`: 이 포트 · 주소 · 경로가 나오는 명령에 쓰기 낱말(INSERT · DELETE · SET · POST 등)이 함께 있으면 확인을 받는다. 보조 장치라 완벽하지 않다.
- `commit.forbidTrailers`: 이 줄이 들어간 커밋을 막는다.
- `hooks.disable`: 규칙 하나 끄기(이름은 `/haram:setup` 안내 참조). 모든 haram 훅 끄기: 환경변수 `HARAM_HOOKS=off`.
- 훅은 Node.js 로 돈다. `node` 가 없으면 훅만 동작하지 않고 에이전트 · 스킬은 그대로 쓸 수 있다.

## 원본 ECC 따라가기

- 매주 월요일 GitHub Actions 가 원본 새 판을 확인하고, 바뀐 것이 있으면 **PR 을 연다**.
  PR 본문에 새로 생긴 것 · 없어진 것 · 우리가 쓰는 것 중 바뀐 것이 적힌다.
- 새로 생긴 것은 [config/packs.toml](config/packs.toml) 의 묶음이나 `[exclude]` 에 넣어야 「확인」 검사가 통과한다
  (사람이 보고 정하게 하려는 것).
- 손으로: `python3 scripts/sync_upstream.py` (보고서만: `--dry-run`).

## 고치는 법 (관리자)

| 무엇을 | 어디서 |
|---|---|
| 묶음에 넣고 빼기 · 「언제 맡기나」 문구 | [config/packs.toml](config/packs.toml) |
| 에이전트 모델 | [config/models.toml](config/models.toml) |
| 따르는 원본 판 | [config/upstream.toml](config/upstream.toml) (`sync_upstream.py` 가 고친다) |
| 우리가 만든 훅 · 스킬 | [own/haram/](own/haram/) |

```bash
python3 scripts/build.py          # plugins/ · 마켓 목록 · CATALOG.md 다시 만들기 (Python 3.11 이상)
python3 scripts/build.py --check  # 결과물이 구성표와 같은지
node --test tests/hooks.test.mjs  # 훅 시험
```

`plugins/` 는 만들어진 결과라 손으로 고치지 않는다. 원본 파일을 고치고 싶으면 같은 경로로 `own/<묶음>/` 에 두면 그쪽이 이긴다.

## 출처 · 라이선스

MIT. 에이전트 · 스킬 · 명령 대부분은 ECC(Copyright (c) 2026 Affaan Mustafa)에서 가져왔다 — [NOTICE.md](NOTICE.md).
원본 ECC 나 Anthropic 의 공식 제품이 아니다.
