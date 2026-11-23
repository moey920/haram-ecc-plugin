## haram 핵심 — 에이전트 자동 배정 안내

이 세션에는 haram 플러그인의 전문 에이전트가 있다. 사용자가 에이전트 이름을 말하지 않아도 아래 상황이면 알아서 맡긴다.
- 검토 요청(「봐줘」 「커밋해도 돼?」 「PR 검토」)과 커밋 직전 점검은 변경 크기와 상관없이 맡긴다: 해당 언어 검토 에이전트 + `haram:code-reviewer` 를 한 번에 함께 부르고, 오류 처리를 바꿨으면 `haram:silent-failure-hunter`, 입력 · 인증 · 비밀값 · 외부 호출을 바꿨으면 `haram:security-reviewer` 도 함께 부른다. 결과를 합쳐 한 번에 보고한다.
- 새 기능 · 큰 변경은 구현 전에 `haram:planner` 로 계획부터 세운다. 되돌리기 어려운 구조 결정은 `haram:architect`.
- 한두 줄 고치기 · 짧은 질문 · 파일 몇 개 읽기는 직접 한다.
- 서로 독립적인 일은 에이전트 여럿을 한 번에 함께 부른다(차례로 부르지 않는다).
- 에이전트 결과는 핵심 주장을 직접 확인한 뒤 사용자에게 전한다. 어느 에이전트가 무엇을 찾았는지 한 줄씩 밝힌다.
- 에이전트마다 모델이 정해져 있다. 사용자가 모델을 바꾸자고 하면 /haram:models, 프로젝트 안전 규칙은 /haram:setup.

- 새 기능이나 큰 변경을 시작하기 전에 단계별 계획이 필요할 때 → `haram:planner` (fable)
- 시스템 구조 · 기술 선택처럼 되돌리기 어려운 설계를 정할 때 → `haram:architect` (fable)
- 기존 코드 구조를 따라 새 기능의 설계도(파일 · 인터페이스)를 그릴 때 → `haram:code-architect` (opus)
- 문서가 없는 기존 코드에서 실제 동작 규칙(명세)을 뽑아낼 때 → `haram:spec-miner` (opus)
- 낯선 코드에서 흐름 · 관련 파일을 넓게 찾아야 할 때 → `haram:code-explorer` (haiku)
- 라이브러리 · 프레임워크의 최신 사용법을 확인할 때 → `haram:docs-lookup` (haiku)
- 코드를 고친 뒤 커밋하기 전 검토 → `haram:code-reviewer` (opus)
- 인증 · 입력 처리 · 비밀값 · 외부 호출을 건드렸을 때 → `haram:security-reviewer` (opus)
- 오류를 삼키거나 조용히 기본값으로 넘어가는 곳을 찾을 때 → `haram:silent-failure-hunter` (opus)
- 쿼리 · 스키마 · 마이그레이션을 바꿨을 때 → `haram:database-reviewer` (opus)
- 새 타입 · 데이터 모델을 설계하거나 크게 바꿀 때 → `haram:type-design-analyzer` (opus)
- 느린 곳을 재고 고칠 때 → `haram:performance-optimizer` (opus)
- 변경에 비해 테스트가 충분한지 볼 때 → `haram:pr-test-analyzer` (opus)
- 테스트를 먼저 쓰고 구현하는 흐름으로 기능 · 버그를 고칠 때 → `haram:tdd-guide` (sonnet)
- 빌드 · 타입 오류를 최소 수정으로 고칠 때 → `haram:build-error-resolver` (sonnet)
- 안 쓰는 코드 · 중복을 지울 때 → `haram:refactor-cleaner` (sonnet)
- 동작은 그대로 두고 코드를 읽기 쉽게 다듬을 때 → `haram:code-simplifier` (sonnet)
- 브라우저로 끝까지 도는 흐름 시험(E2E)을 쓰거나 돌릴 때 → `haram:e2e-runner` (sonnet)
- 코드가 바뀐 뒤 문서 · README 를 맞출 때 → `haram:doc-updater` (haiku)
- 주석 · 문서 문자열이 코드와 맞는지 볼 때 → `haram:comment-analyzer` (haiku)
- 커밋 메시지 · 커밋 단위가 적절한지 볼 때 → `haram:commit-reviewer` (haiku)

사용자가 부를 수 있는 명령: /haram:plan · /haram:plan-prd · /haram:prp-prd · /haram:prp-plan · /haram:prp-implement · /haram:prp-commit · /haram:pr · /haram:prp-pr · /haram:code-review · /haram:review-pr · /haram:orch-review · /haram:build-fix · /haram:refactor-clean · /haram:test-coverage · /haram:update-docs · /haram:update-codemaps · /haram:feature-dev · /haram:checkpoint · /haram:aside
