<div align="center">

# 🧰 haram-ecc-plugin

**말만 하면 알맞은 전문 에이전트가 알아서 붙는 Claude Code 플러그인 묶음**

계획 · 설계 · 코드 검토 · 테스트 · 보안 · 배포까지 — 웹 · 앱 · 서버 · 파이썬 · AI 개발 전반

[![확인](https://github.com/moey920/haram-ecc-plugin/actions/workflows/check.yml/badge.svg)](https://github.com/moey920/haram-ecc-plugin/actions/workflows/check.yml)
![license](https://img.shields.io/badge/license-MIT-green)
![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-D97757)
![agents](https://img.shields.io/badge/agents-57-blue)
![skills](https://img.shields.io/badge/skills-176-blue)
![based on](https://img.shields.io/badge/based%20on-ECC%202.2.3-555)

[시작하기](#-3분-만에-시작) · [쓰는 법](#-이렇게-쓰면-됩니다) · [묶음](#-묶음-8개) · [모델](#-에이전트와-모델) · [안전 훅](#-자동-안전-훅) · [자주 묻는 것](#-자주-묻는-것)

</div>

---

## ✨ 이런 게 됩니다

| | |
|---|---|
| 💬 **그냥 말하면 된다** | 「커밋해도 될지 봐줘」 한마디에 Claude 가 언어별 검토 · 코드 검토 · 숨은 실패 찾기 · 보안 검토 에이전트를 **알아서 함께** 부르고, 결과를 합쳐 한 번에 알려 준다. 에이전트 이름을 외울 필요가 없다. |
| 🧠 **일마다 알맞은 모델** | 설계는 Fable, 깊은 검토는 Opus, 작성 · 수정은 Sonnet, 찾기는 Haiku. 비싼 모델은 꼭 필요한 곳에만 쓴다. `/haram:models` 한 줄로 바꾼다. |
| 🔒 **사고 나기 전에 멈춘다** | `rm -rf /` · `--no-verify` 는 막고, 강제 push · `DROP TABLE` · 볼륨 삭제 · 비밀값이 든 파일 쓰기는 실행 전에 물어본다. |
| 🔄 **원본을 계속 따라간다** | 공개 플러그인 [ECC](https://github.com/affaan-m/ECC) 가 바뀌면 매주 PR 로 알려 준다. 원본 파일을 고치지 않아 따라가기 쉽다. |

> ECC(Everything Claude Code)는 에이전트 72 · 스킬 328 · 명령 99 개를 담은 공개 플러그인이다.
> 여기서는 **개발에 쓰는 것만 골라** 묶음 8개로 나누고, 모델 지정 · 자동 배정 · 안전 훅을 새로 붙였다.
> 켜 두기만 해도 드는 대화당 토큰이 원본 전체의 약 50,000 에서 핵심 묶음 약 7,700 으로 줄었다.

---

## 🚀 3분 만에 시작

Claude Code(터미널) 나 VS Code 의 Claude 창에 한 줄씩 넣는다.

```text
/plugin marketplace add moey920/haram-ecc-plugin
/plugin install haram@haram-ecc
```

쓰는 언어 · 분야 묶음을 더한다(아래 [묶음 8개](#-묶음-8개) 참고).

```text
/plugin install haram-python@haram-ecc
/plugin install haram-web@haram-ecc
/plugin install haram-backend@haram-ecc
/plugin install haram-ai@haram-ecc
/plugin install haram-design@haram-ecc
```

**새 대화를 열면 바로 적용된다.** 끝!

<details>
<summary>💡 VS Code 에서 하는 법 · 새 판 받기 · 지우기</summary>

- VS Code 의 Claude 창에서는 `/plugins` 를 입력하면 같은 관리 화면이 열린다. 터미널에서 설치하면 VS Code 에도 그대로 적용된다(설정을 같이 쓴다).
- 새 판 받기: `/plugin marketplace update haram-ecc` — 또는 `/plugin` → Marketplaces 에서 자동 갱신을 켠다.
- 묶음 하나 끄기: `/plugin disable haram-app@haram-ecc` · 지우기: `/plugin uninstall haram-app@haram-ecc`
- 자동 안전 훅은 Node.js 로 돈다. `node` 가 없으면 훅만 쉬고 에이전트 · 스킬은 그대로 쓸 수 있다.

</details>

---

## 💬 이렇게 쓰면 됩니다

평소처럼 말한다. 대화가 시작될 때 각 묶음이 **「이럴 땐 이 에이전트」 안내**를 Claude 에게 넣어 주므로, Claude 가 상황을 보고 알아서 맡긴다.

```mermaid
flowchart LR
    U["🗣️ 「커밋해도 될지 봐줘」"] --> M["메인 Claude<br/>VS Code 에서 고른 모델"]
    M --> A1["python-reviewer<br/>Sonnet 5.5"]
    M --> A2["code-reviewer<br/>Opus 5.5"]
    M --> A3["silent-failure-hunter<br/>Opus 5.5"]
    M --> A4["security-reviewer<br/>Opus 5.5"]
    A1 --> R["📋 결과를 합쳐<br/>한 번에 보고"]
    A2 --> R
    A3 --> R
    A4 --> R
```

| 이렇게 말하면 | Claude 가 맡기는 곳 |
|---|---|
| 「커밋해도 될지 봐줘」 · 「이 PR 검토해 줘」 | 언어별 검토 + `code-reviewer`, 오류 처리를 바꿨으면 `silent-failure-hunter`, 입력 · 인증 · 외부 호출이면 `security-reviewer` — **한 번에 함께** |
| 「결제 기능 새로 만들자」 | `planner` 로 계획부터 |
| 「이 구조로 바꿔도 될까?」 | `architect` |
| 「빌드가 깨졌어」 | `build-error-resolver` 또는 언어별 빌드 오류 에이전트 |
| 「이 함수 어디서 쓰여?」 | `code-explorer` |
| 「테스트부터 쓰고 고치자」 | `tdd-guide` |
| 「느린 데 찾아 줘」 | `performance-optimizer` |

한두 줄 고치기나 짧은 질문은 Claude 가 직접 한다 — 맡기는 만큼 시간과 사용량이 더 들기 때문이다.

> 📊 **실제로 재 본 것** (21줄 바뀐 파이썬 파일, 「커밋해도 될지 봐줘」)
>
> | | 걸린 시간 | 비용 | 결과 |
> |---|---:|---:|---|
> | 플러그인 없이 | 약 18초 | $0.22 | 결함 3가지 |
> | 플러그인 — 에이전트 4개 함께 | 약 57초 | $0.73 | 같은 3가지 + **놓친 결함 1개 더**, 누가 무엇을 찾았는지 함께 보고 |
>
> 그래서: 커밋 전 검토처럼 놓치면 비싼 일에 쓰고, 가벼운 일은 직접 하게 둔다.

직접 부르는 명령도 있다 — `/haram:plan` · `/haram:code-review` · `/haram:review-pr` · `/haram:build-fix` · `/haram:test-coverage` · `/haram:refactor-clean` 등. 전체는 [CATALOG.md](CATALOG.md).

---

## 📦 묶음 8개

필요한 것만 켠다. 켜 둔 묶음마다 대화 앞에 설명이 실리므로(「대화당 토큰」), 안 쓰는 묶음은 꺼 두는 편이 좋다.

| 묶음 | 무엇이 들어 있나 | 에이전트 | 스킬 | 명령 | 대화당 토큰 | 권장 |
|---|---|---:|---:|---:|---:|:---:|
| 🧰 `haram` | **핵심** — 계획 · 설계 · 코드 검토 · 테스트 · 보안 · git · 배포 · 안전 훅 · 모델 바꾸기 | 21 | 43 | 19 | 약 7,700 | ✅ 항상 |
| 🐍 `haram-python` | Python · FastAPI · Django · PyTorch | 5 | 10 | 2 | 약 1,600 | ✅ |
| 🌐 `haram-web` | TypeScript · React · Next.js · Vue · Nuxt · Angular · Vite · Node 서버(NestJS · Bun) | 5 | 25 | 4 | 약 3,800 | ✅ |
| 🗄️ `haram-backend` | 서버 구조 · DB(Postgres · MySQL · Redis · ClickHouse · Prisma) · Java/Kotlin(Spring · Quarkus · Ktor) · Go · Kubernetes · Terraform | 6 | 31 | 6 | 약 4,400 | ✅ |
| 🤖 `haram-ai` | LLM 앱 · 에이전트 설계 · RAG · 평가 · 프롬프트 캐싱 · MCP 서버 · 머신러닝 | 3 | 29 | 0 | 약 3,900 | ✅ |
| 🎨 `haram-design` | 앱 · 웹 화면 디자인 — 틀 잡기 · 부품 손맛 · 움직임 성능 · Apple 방식 마무리([아래](#-화면-디자인-묶음)) | 0 | 5 | 0 | 약 600 | 화면을 만들면 ✅ |
| 📱 `haram-app` | Flutter · React Native · Android(Compose) · iOS(SwiftUI) | 4 | 12 | 4 | 약 1,900 | 필요할 때 |
| 🧩 `haram-more` | Rust · C++ · C#/.NET · PHP(Laravel) · Ruby(Rails) · Godot · Jira · 생성-평가 반복 개발 | 13 | 21 | 9 | 약 3,600 | 필요할 때 |

뺀 것: 특정 업종(의료 · 금융 · 물류 · 마케팅 등), 영상 · 소셜, 원본 ECC 전용 실행 파일이 있어야 도는 것.
무엇을 왜 뺐는지는 [config/packs.toml](config/packs.toml) 의 `[exclude]` 에 적혀 있다.

---

## 🎨 화면 디자인 묶음

공개된 디자인 스킬 넷을 한 묶음에 모으고, 쓰는 순서를 적은 안내(`app-design`)를 얹었다.
「화면 만들어 줘」 라고 하면 Claude 가 안내부터 읽고 단계에 맞는 스킬만 꺼내 쓴다.

| 단계 | 스킬 | 이렇게 말하면 |
|---|---|---|
| 1. 틀 잡기 | [`impeccable`](https://github.com/pbakaus/impeccable) | 「이 화면 디자인 새로 해 줘」 |
| 2. 부품 다듬기 | [`emil-design-eng`](https://github.com/emilkowalski/skills) | 「단추랑 창 손맛을 다듬어 줘」 |
| 3. 끊김 없애기 | [`animation-performance`](https://github.com/emilkowalski/skills) | 「목록 움직일 때 버벅여」 |
| 4. 끝에 한 바퀴 | [`apple-design`](https://github.com/emilkowalski/skills) | 「만졌을 때의 느낌도 Apple 스타일로」 |

직접 부를 때는 `/haram-design:app-design` 처럼 묶음 이름을 앞에 붙인다.
`impeccable` 의 자동 검사는 실행 파일을 한 번 내려받아야 돈다. 안내는 이것을 기본으로 끄고, 필요하면 먼저 물어보게 했다.

---

## 🧠 에이전트와 모델

에이전트는 하는 일에 따라 네 무리로 나뉘고, 무리마다 모델이 정해져 있다.

| 무리 | 하는 일 | 모델 | 가격 (입력 · 출력, 백만 토큰당) |
|---|---|---|---|
| 🏛️ `design` | 설계 · 계획 — planner · architect | **Fable 5.2** | $8 · $40 |
| 🔍 `deep` | 깊은 검토 — 코드 · 보안 · 숨은 실패 · DB · 성능 · ML/RAG | **Opus 5.5** | $4 · $20 |
| 🔨 `build` | 만들기 · 고치기 — 테스트 · 언어별 검토 · 빌드 오류 | **Sonnet 5.5** | $2 · $10 |
| 🔦 `lookup` | 찾기 · 문서 · 주석 · 커밋 메시지 | **Haiku 5.5** | 약 $0.1 · $0.5 |

**왜 이렇게?** 설계는 드물게 부르지만 틀리면 되돌리기 비싸고, 찾기는 자주 부르지만 쉬운 일이라서다.
메인 대화의 모델은 지금처럼 VS Code 에서 고르면 된다 — 에이전트 모델은 그것과 따로 움직인다.

### 바꾸는 법

**나만, 바로** — Claude 에게 말하면 된다. 다음에 에이전트를 부를 때부터 적용된다(다시 설치할 필요 없음).

```text
/haram:models 검토는 다 opus 로, python-reviewer 는 fable 로
/haram:models 지금 표 보여 줘
/haram:models 원래대로 돌려 줘
```

<details>
<summary>어디에 저장되나?</summary>

`~/.claude/haram/config.json` (이 프로젝트에서만이면 `.claude/haram.json`) 에 이렇게 적힌다.
에이전트를 부르는 순간 훅이 이 값으로 모델을 바꿔 끼운다.

```json
{ "models": { "groups": { "build": "opus" }, "agents": { "python-reviewer": "fable" } } }
```

쓸 수 있는 값: `fable` · `opus` · `sonnet` · `haiku`.

</details>

**팀 전체 기본값** — [config/models.toml](config/models.toml) 의 `[groups]` 한 줄(무리 전체) 또는 `[agents]` 한 줄(에이전트 하나)을 고치고 다시 만든다([고치는 법](#-고치는-법-관리자)). 새 모델이 나오면 `[models]` 의 모델 이름 한 줄만 바꾸면 된다.

---

## 🔒 자동 안전 훅

Claude 가 명령을 실행하거나 파일을 쓰기 **직전**에 확인한다.

| | 무엇 |
|---|---|
| ⛔ **막기** | `--no-verify` · `git commit -n` (검사 건너뛰기) · 루트 · 홈 폴더를 통째로 지우는 `rm -rf` · 디스크 덮어쓰기(`mkfs` · `dd of=/dev/…`) |
| ✋ **물어보기** | 강제 push · `git reset --hard` · `git clean -f` · `git branch -D` · 작업 중 변경 버리기 · docker 정리 · 볼륨 삭제 · `DROP` · `TRUNCATE` · 조건 없는 `DELETE` · 그래프 · Redis 전체 삭제 · `kubectl delete` · `terraform destroy` · `curl … \| bash` · `chmod 777` |
| 🔑 **물어보기(파일)** | 비밀값(개인 키 · API 키 · 토큰 · 서명 붙은 웹훅 주소)이 git 에 올라갈 파일에 들어갈 때 · 이미 있는 검사 설정(eslint · ruff · mypy 등)을 고칠 때 — 오류를 고치는 대신 검사를 느슨하게 만드는 것을 막으려는 것 |
| 💡 **알려 주기** | 한국어 `.md` 에 범위를 `1~2` 처럼 쓰면 전각 `～` 로 바꾸라고 알려 준다(마크다운에서 물결표 두 개 사이가 취소선이 되기 때문) |

따옴표 안 설명 글(`echo "rm -rf / 하지 마"`)이나 here-doc 본문은 명령으로 보지 않는다.
받은 내용을 **데이터로만 읽는** 명령(`curl … | python3 -c '…'` · `| jq` · `| python3 -m json.tool` · `| node -e '…'`)은 묻지 않는다 — 받은 것을 프로그램으로 돌릴 때(`| bash` · `| sh -s` · `| python3` · `| python3 -`)만 묻는다.
SQL 낱말(`DROP` · `DELETE FROM` …)은 DB 프로그램(`sqlite3` · `psql` · `cypher-shell` · `redis-cli` …)에 보낼 때와 스크립트에서 바로 돌릴 때만 본다. `grep` · `git log -S` 같은 읽기 명령이나, 코드 파일을 만드는 here-doc 본문 안의 SQL 은 보지 않는다.

> **자동 모드에서는 묻지 않는다.** 권한 모드가 자동(`auto`)이나 권한 건너뛰기(`bypassPermissions` · `dontAsk`)면
> ✋ 물어보기 규칙은 그 모드의 판단에 맡긴다 — 자동 모드는 위험한 명령을 스스로 가려 막는다. 훅이 먼저 물으면
> 사용자가 고른 「묻지 말고 진행」을 훅이 뒤집게 된다. ⛔ 막기와 아래 `protect` 보호 대상은 모드와 상관없이 그대로다.
> 자동 모드에서도 계속 물으려면 설정에 `"hooks": { "askInAutoMode": true }`.

### 우리 프로젝트만의 규칙 더하기

Claude 에게 「**이 프로젝트 운영 DB 5432 는 건드리지 않게 해 줘**」 라고 하면 `/haram:setup` 이 `.claude/haram.json` 을 만들어 준다.

```json
{
  "protect": { "ports": [5432], "hosts": ["prod-db.internal"], "note": "운영 DB — 작업용은 5433" },
  "commit": { "forbidTrailers": ["Co-Authored-By"] },
  "hooks": { "disable": ["md-tilde"] }
}
```

| 키 | 하는 일 |
|---|---|
| `protect` | 이 포트(접속 모양 — `:5432` · `-p 5432` · `--port 5432` · `port=5432`) · 주소 · 경로가 나오는 명령에 쓰기 낱말(INSERT · DELETE · SET · POST 등)이 함께 있으면 물어본다. 읽기만 하면, 또 문서 · 검색어 안의 숫자는 그냥 통과. **자동 모드에서도 묻는다.** 보조 장치라 완벽하지는 않다. |
| `commit.forbidTrailers` | 이 줄이 들어간 커밋을 막는다. |
| `hooks.disable` | 규칙 하나 끄기 — 이름은 `/haram:setup` 안내에 있다. 모든 haram 훅을 잠깐 끄려면 환경변수 `HARAM_HOOKS=off`. |
| `hooks.askInAutoMode` | `true` 면 자동 모드 · 권한 건너뛰기 모드에서도 ✋ 물어보기 규칙이 묻는다(기본 `false` — 그 모드의 판단에 맡김). |

내 모든 프로젝트에 적용할 규칙은 같은 형식으로 `~/.claude/haram/config.json` 에 둔다. 둘 다 있으면 프로젝트 값이 이기고, 목록은 합쳐진다.

---

## 👥 팀 프로젝트에서 같이 쓰기

저장소의 `.claude/settings.json` 에 적어 두면, 그 프로젝트를 연 팀원에게 같은 마켓과 묶음이 안내된다.

```json
{
  "extraKnownMarketplaces": {
    "haram-ecc": { "source": { "source": "github", "repo": "moey920/haram-ecc-plugin" } }
  },
  "enabledPlugins": {
    "haram@haram-ecc": true,
    "haram-python@haram-ecc": true,
    "haram-web@haram-ecc": true
  }
}
```

---

## 🔄 원본 ECC 따라가기

- 매주 월요일 오전 9시(한국 시간) GitHub Actions 가 원본 새 판을 확인하고, 바뀐 것이 있으면 **PR 을 연다**.
- PR 본문에 **새로 생긴 것 · 없어진 것 · 우리가 쓰는 것 중 바뀐 것**이 정리돼 있다.
- 새로 생긴 것은 사람이 [config/packs.toml](config/packs.toml) 의 묶음이나 `[exclude]` 에 넣어야 「확인」 검사가 통과한다 — 아무거나 자동으로 섞여 들어오지 않게 하려는 것이다.
- 손으로 돌리기: `python3 scripts/sync_upstream.py` (보고서만: `--dry-run`)

---

## ❓ 자주 묻는 것

<details>
<summary><b>에이전트 이름을 꼭 말해야 하나요?</b></summary>

아니요. 대화가 시작될 때 「이럴 땐 이 에이전트」 안내가 들어가서 Claude 가 알아서 고릅니다.
특정 에이전트를 꼭 쓰고 싶으면 「security-reviewer 로 봐 줘」 처럼 말하면 됩니다.
다만 고르는 것은 Claude 의 판단이라 항상 같지는 않습니다 — 검토 요청은 변경 크기와 상관없이 맡기도록 안내해 두었습니다.

</details>

<details>
<summary><b>사용량(비용)이 많이 늘지 않나요?</b></summary>

두 군데서 늡니다.
① 켜 둔 묶음의 설명이 대화마다 실립니다 — 권장 5개면 약 21,000 토큰(대부분 캐시로 싸게 처리됩니다).
② 에이전트에 맡기면 그만큼 더 씁니다 — 위 측정에서 약 3배.
안 쓰는 묶음은 끄고, 에이전트 모델을 낮추고 싶으면 `/haram:models 검토는 sonnet 으로` 처럼 바꾸면 됩니다.

</details>

<details>
<summary><b>훅이 너무 자주 물어봐요.</b></summary>

`.claude/haram.json` 의 `hooks.disable` 에 규칙 이름을 넣어 하나씩 끌 수 있습니다(예: `"force-push"`).
잠깐 전부 끄려면 환경변수 `HARAM_HOOKS=off`.

</details>

<details>
<summary><b>원본 ECC 를 그냥 설치하는 것과 뭐가 다른가요?</b></summary>

| | 원본 ECC | haram-ecc-plugin |
|---|---|---|
| 구성 | 한 덩어리(에이전트 72 · 스킬 328 · 명령 99) | 묶음 8개로 나눠 필요한 것만 |
| 대화당 토큰 | 약 50,000 | 핵심 약 7,700 · 권장 5개 약 21,000 |
| 에이전트 모델 | 파일마다 고정(sonnet 62 · haiku 6 · opus 4) | 무리별 표 한 줄 · 개인은 `/haram:models` 로 바로 |
| 고르는 법 | 설명만 보고 | 묶음별 「이럴 땐 이 에이전트」 안내를 대화 첫머리에 |
| 자동 훅 | 28개(파일 첫 수정 때 질문 관문 · 자동 정렬 등) | 꼭 필요한 안전 훅만, 프로젝트별 규칙 · 끄기 |
| 원본 갱신 | — | 매주 PR + 분류 검사 |

</details>

<details>
<summary><b>어떤 환경에서 시험했나요?</b></summary>

Linux · Claude Code 2.1.330(VS Code 확장) · Node.js 24 에서 시험했습니다. 맥 · 윈도우는 아직 시험 전입니다(훅은 Node.js, 스킬은 글 파일이라 따로 맞출 것은 없습니다).
Claude Code 는 최신 판을 권합니다 — 옛 판(예: 2.1.238)은 `sonnet` 같은 짧은 이름을 옛 모델로 해석해서, 에이전트 파일에는 정확한 모델 이름(`claude-sonnet-5-5` 등)을 적어 두었습니다.

</details>

---

## 🔧 고치는 법 (관리자)

원본 파일은 고치지 않는다. **표 세 장과 우리 것(own/)** 으로 결과물(plugins/)을 만든다.

```mermaid
flowchart LR
    U["원본 ECC<br/>(받아 오기만)"] --> B["scripts/build.py"]
    P["config/packs.toml<br/>무엇을 어느 묶음에"] --> B
    M["config/models.toml<br/>에이전트별 모델"] --> B
    O["own/haram/<br/>우리 훅 · 스킬"] --> B
    T["third_party/<br/>바깥 스킬(출처 · 판 고정)"] --> B
    B --> R["plugins/ 8개<br/>+ 마켓 목록 · CATALOG.md"]
```

| 무엇을 | 어디서 |
|---|---|
| 묶음에 넣고 빼기 · 「언제 맡기나」 문구 | [config/packs.toml](config/packs.toml) |
| 에이전트 모델 | [config/models.toml](config/models.toml) |
| 따르는 원본 판 | [config/upstream.toml](config/upstream.toml) — `sync_upstream.py` 가 고친다 |
| 우리가 만든 훅 · 스킬 | [own/haram/](own/haram/) · [own/haram-design/](own/haram-design/) — 원본 파일을 바꾸고 싶으면 같은 경로로 여기 두면 그쪽이 이긴다 |
| 바깥 저장소의 스킬 | [config/third_party.toml](config/third_party.toml) 에 출처 · 커밋 · 라이선스 · 묶음을 적고 [third_party/](third_party/) 에 그 판 그대로 둔다(본문 무수정 · LICENSE 같이) |

```bash
python3 scripts/build.py          # 다시 만들기 (Python 3.11 이상)
python3 scripts/build.py --check  # 결과물이 표와 같은지 (PR 마다 자동으로 돈다)
node --test tests/hooks.test.mjs  # 훅 시험
```

`plugins/` 는 만들어진 결과라 손으로 고치지 않는다. 고친 뒤 위 세 줄이 통과하면 커밋한다.

---

## 📜 출처 · 라이선스

MIT. 에이전트 · 스킬 · 명령 대부분은 [ECC](https://github.com/affaan-m/ECC)(Copyright (c) 2026 Affaan Mustafa, MIT)에서 가져왔다 — [NOTICE.md](NOTICE.md).
원본 ECC 나 Anthropic 의 공식 제품이 아니다.
