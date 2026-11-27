---
name: setup
description: 지금 프로젝트에 haram 안전 설정(.claude/haram.json)을 만들거나 고친다 — 쓰면 안 되는 운영 DB 포트 · 주소 · 폴더, 커밋 메시지 금지 줄, 끌 훅 규칙. 사용자가 「이 프로젝트 운영 DB 는 건드리지 않게」, 「Co-Authored-By 는 넣지 않게」, 「이 경고 끄기」 처럼 프로젝트 규칙을 기계로 지키게 하고 싶어 할 때 쓴다.
---

# haram 프로젝트 안전 설정

설정 파일은 두 곳이다. 둘 다 없어도 된다.

- 프로젝트: `<프로젝트>/.claude/haram.json` — 그 프로젝트에만. 저장소에 올려 팀과 같이 쓴다.
- 사용자: `~/.claude/haram/config.json` — 내 모든 프로젝트에. 개인 규칙.

프로젝트 값이 사용자 값을 덮고, 목록(포트 · 금지 줄 등)은 합쳐진다.

## 만드는 순서

1. 이미 파일이 있으면 읽고, 사용자 말에서 바꿀 부분만 고친다(다른 키는 그대로 둔다).
2. 아래 형식 중 필요한 키만 넣는다. 값은 사용자에게 들은 것만 쓰고 지어내지 않는다.
3. 저장한 뒤 무엇이 막히거나 확인을 받게 되는지 한두 줄로 알려 준다.

```json
{
  "protect": {
    "ports": [5432],
    "hosts": ["prod-db.internal"],
    "paths": ["/srv/prod-data"],
    "note": "운영 DB — 쓰기 금지, 작업용은 5433",
    "mode": "write"
  },
  "commit": { "forbidTrailers": ["Co-Authored-By"] },
  "markdown": { "fullwidthTilde": true },
  "hooks": { "disable": [] }
}
```

- `protect`: 명령에 이 포트 · 주소 · 경로가 나오고 **쓰기로 보이는 낱말**(INSERT · DELETE · SET · POST 등)이 함께 있으면 실행 전에 사용자 확인을 받는다. `"mode": "always"` 면 쓰기 낱말이 없어도 매번 확인한다. 보조 장치라 완벽하지 않다.
- `commit.forbidTrailers`: 이 줄이 들어간 `git commit` 은 막는다.
- `markdown.fullwidthTilde`: 한국어 .md 에서 범위 물결표(~)를 전각 ～ 로 바꾸라고 알려 준다(기본 켜짐).
- `hooks.disable`: 끌 규칙 이름. `no-verify` · `rm-root` · `disk-wipe` · `force-push` · `reset-hard` · `git-clean` · `branch-delete` · `discard-changes` · `docker-prune` · `compose-down-volumes` · `sql-drop` · `graph-delete` · `k8s-delete` · `terraform-destroy` · `pipe-to-shell` · `chmod-777` · `sudo-rm` · `protect` · `commit-trailer` · `secret` · `lint-config` · `md-tilde` · `model-override` · `routing`.
- `hooks.askInAutoMode`: `true` 면 자동 모드(`auto`) · 권한 건너뛰기 모드에서도 물어보기 규칙이 묻는다. 기본은 `false` — 그 모드의 판단에 맡기고, 막기 규칙과 `protect` 만 그대로 둔다.
- 모든 haram 훅을 잠깐 끄려면 환경변수 `HARAM_HOOKS=off`.

모델 설정(`models`)은 `/haram:models` 로 바꾼다.
