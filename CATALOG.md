# 묶음 목록 (자동 생성 — 손으로 고치지 않는다)

원본: ECC 2.2.3 · 커밋 `88e768f59660` (2026-12-23) · `python3 scripts/build.py` 가 만든다.

| 묶음 | 내용 | 에이전트 | 스킬 | 명령 | 기본 권장 |
|---|---|---:|---:|---:|---|
| `haram` | 핵심 | 21 | 43 | 19 | 켬 |
| `haram-python` | 파이썬 | 5 | 10 | 2 | 켬 |
| `haram-web` | 웹 화면 · JS/TS | 5 | 25 | 4 | 켬 |
| `haram-backend` | 서버 · 데이터 · 인프라 | 6 | 31 | 6 | 켬 |
| `haram-app` | 모바일 앱 | 4 | 12 | 4 | 필요할 때 |
| `haram-design` | 화면 디자인 | 0 | 5 | 0 | 필요할 때 |
| `haram-ai` | AI · 에이전트 | 3 | 29 | 0 | 켬 |
| `haram-more` | 그 밖의 언어 · 도구 | 13 | 21 | 9 | 필요할 때 |

## 에이전트와 모델(팀 기본값)

| 에이전트 | 언제 맡기나 | 묶음 | 모델 |
|---|---|---|---|
| `haram:planner` | 새 기능이나 큰 변경을 시작하기 전에 단계별 계획이 필요할 때 | 설계 · 계획 | fable |
| `haram:architect` | 시스템 구조 · 기술 선택처럼 되돌리기 어려운 설계를 정할 때 | 설계 · 계획 | fable |
| `haram:code-architect` | 기존 코드 구조를 따라 새 기능의 설계도(파일 · 인터페이스)를 그릴 때 | 깊은 검토 | opus |
| `haram:spec-miner` | 문서가 없는 기존 코드에서 실제 동작 규칙(명세)을 뽑아낼 때 | 깊은 검토 | opus |
| `haram:code-explorer` | 낯선 코드에서 흐름 · 관련 파일을 넓게 찾아야 할 때 | 찾기 · 문서 | haiku |
| `haram:docs-lookup` | 라이브러리 · 프레임워크의 최신 사용법을 확인할 때 | 찾기 · 문서 | haiku |
| `haram:code-reviewer` | 코드를 고친 뒤 커밋하기 전 검토 | 깊은 검토 | opus |
| `haram:security-reviewer` | 인증 · 입력 처리 · 비밀값 · 외부 호출을 건드렸을 때 | 깊은 검토 | opus |
| `haram:silent-failure-hunter` | 오류를 삼키거나 조용히 기본값으로 넘어가는 곳을 찾을 때 | 깊은 검토 | opus |
| `haram:database-reviewer` | 쿼리 · 스키마 · 마이그레이션을 바꿨을 때 | 깊은 검토 | opus |
| `haram:type-design-analyzer` | 새 타입 · 데이터 모델을 설계하거나 크게 바꿀 때 | 깊은 검토 | opus |
| `haram:performance-optimizer` | 느린 곳을 재고 고칠 때 | 깊은 검토 | opus |
| `haram:pr-test-analyzer` | 변경에 비해 테스트가 충분한지 볼 때 | 깊은 검토 | opus |
| `haram:tdd-guide` | 테스트를 먼저 쓰고 구현하는 흐름으로 기능 · 버그를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram:build-error-resolver` | 빌드 · 타입 오류를 최소 수정으로 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram:refactor-cleaner` | 안 쓰는 코드 · 중복을 지울 때 | 만들기 · 고치기 | sonnet |
| `haram:code-simplifier` | 동작은 그대로 두고 코드를 읽기 쉽게 다듬을 때 | 만들기 · 고치기 | sonnet |
| `haram:e2e-runner` | 브라우저로 끝까지 도는 흐름 시험(E2E)을 쓰거나 돌릴 때 | 만들기 · 고치기 | sonnet |
| `haram:doc-updater` | 코드가 바뀐 뒤 문서 · README 를 맞출 때 | 찾기 · 문서 | haiku |
| `haram:comment-analyzer` | 주석 · 문서 문자열이 코드와 맞는지 볼 때 | 찾기 · 문서 | haiku |
| `haram:commit-reviewer` | 커밋 메시지 · 커밋 단위가 적절한지 볼 때 | 찾기 · 문서 | haiku |
| `haram-python:python-reviewer` | 파이썬 코드를 고친 뒤 검토 | 만들기 · 고치기 | sonnet |
| `haram-python:fastapi-reviewer` | FastAPI 앱의 구조 · 비동기 · 의존성 주입 · 스키마 검토 | 만들기 · 고치기 | sonnet |
| `haram-python:django-reviewer` | Django 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-python:django-build-resolver` | Django 실행 · 마이그레이션 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-python:pytorch-build-resolver` | PyTorch 학습 · 추론 오류(CUDA · 텐서 모양 불일치)를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-web:typescript-reviewer` | TypeScript · JavaScript 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-web:react-reviewer` | React 컴포넌트 · 훅 검토 | 만들기 · 고치기 | sonnet |
| `haram-web:react-build-resolver` | React 빌드(Vite · webpack · Next.js) 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-web:vue-reviewer` | Vue 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-web:a11y-architect` | 화면 접근성(WCAG) 설계 · 점검 | 만들기 · 고치기 | sonnet |
| `haram-backend:java-reviewer` | Java 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-backend:java-build-resolver` | Java 빌드(Maven · Gradle) 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-backend:kotlin-reviewer` | Kotlin 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-backend:kotlin-build-resolver` | Kotlin · Gradle 빌드 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-backend:go-reviewer` | Go 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-backend:go-build-resolver` | Go 빌드 · vet 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-app:flutter-reviewer` | Flutter · Dart 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-app:dart-build-resolver` | Dart 분석 · Flutter 빌드 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-app:swift-reviewer` | Swift · SwiftUI 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-app:swift-build-resolver` | Xcode · Swift 빌드 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-ai:mle-reviewer` | 학습 · 평가 · 서빙 같은 머신러닝 코드 검토 | 깊은 검토 | opus |
| `haram-ai:rag-pipeline-reviewer` | 검색 증강 생성(RAG) 파이프라인 검토 | 깊은 검토 | opus |
| `haram-ai:agent-evaluator` | 에이전트 · 프롬프트 결과를 기준표로 평가할 때 | 깊은 검토 | opus |
| `haram-more:rust-reviewer` | Rust 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:rust-build-resolver` | Rust 빌드 · 빌림 검사 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-more:cpp-reviewer` | C++ 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:cpp-build-resolver` | C++ · CMake · 링커 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-more:csharp-reviewer` | C# 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:fsharp-reviewer` | F# 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:php-reviewer` | PHP 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:ruby-reviewer` | Ruby 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:gdscript-reviewer` | Godot GDScript 코드 검토 | 만들기 · 고치기 | sonnet |
| `haram-more:harmonyos-app-resolver` | HarmonyOS 앱 빌드 오류를 고칠 때 | 만들기 · 고치기 | sonnet |
| `haram-more:gan-planner` | 생성-평가 반복 개발에서 계획을 세울 때 | 설계 · 계획 | fable |
| `haram-more:gan-generator` | 생성-평가 반복 개발에서 구현을 맡길 때 | 만들기 · 고치기 | sonnet |
| `haram-more:gan-evaluator` | 생성-평가 반복 개발에서 결과를 채점할 때 | 깊은 검토 | opus |

## `haram` 스킬 · 명령

스킬: `api-design` · `architecture-decision-records` · `blueprint` · `canary-watch` · `change-impact` · `code-tour` · `codebase-onboarding` · `coding-standards` · `content-hash-cache-pattern` · `contract-first` · `conventional-commit-review` · `council` · `database-migrations` · `deployment-patterns` · `docker-patterns` · `documentation-lookup` · `e2e-testing` · `error-handling` · `git-workflow` · `github-ops` · `hexagonal-architecture` · `inherit-legacy-style` · `intent-driven-development` · `issue-review` · `living-docs-governance` · `orch-add-feature` · `orch-build-mvp` · `orch-change-feature` · `orch-fix-defect` · `orch-pipeline` · `orch-refine-code` · `parallel-execution-optimizer` · `product-capability` · `production-audit` · `santa-method` · `search-first` · `security-review` · `tdd-workflow` · `test-collaboration` · `verification-loop` · `web-perimeter-owasp-2025-audit`
우리가 만든 스킬: `models` · `setup`
명령: `/haram:plan` · `/haram:plan-prd` · `/haram:prp-prd` · `/haram:prp-plan` · `/haram:prp-implement` · `/haram:prp-commit` · `/haram:pr` · `/haram:prp-pr` · `/haram:code-review` · `/haram:review-pr` · `/haram:orch-review` · `/haram:build-fix` · `/haram:refactor-clean` · `/haram:test-coverage` · `/haram:update-docs` · `/haram:update-codemaps` · `/haram:feature-dev` · `/haram:checkpoint` · `/haram:aside`

## `haram-python` 스킬 · 명령

스킬: `django-celery` · `django-patterns` · `django-security` · `django-tdd` · `django-verification` · `fastapi-patterns` · `generating-python-installer` · `python-patterns` · `python-testing` · `pytorch-patterns`
명령: `/haram-python:python-review` · `/haram-python:fastapi-review`

## `haram-web` 스킬 · 명령

스킬: `accessibility` · `angular-developer` · `benchmark` · `browser-qa` · `bun-runtime` · `click-path-audit` · `design-system` · `frontend-a11y` · `frontend-patterns` · `i18n-sync` · `make-interfaces-feel-better` · `motion-advanced` · `motion-foundations` · `motion-patterns` · `nestjs-patterns` · `nextjs-turbopack` · `nuxt4-patterns` · `react-patterns` · `react-performance` · `react-testing` · `typescript-patterns` · `ui-demo` · `ui-to-vue` · `vite-patterns` · `vue-patterns`
명령: `/haram-web:react-review` · `/haram-web:react-build` · `/haram-web:react-test` · `/haram-web:vue-review`

## `haram-backend` 스킬 · 명령

스킬: `api-connector-builder` · `backend-patterns` · `clickhouse-io` · `dashboard-builder` · `data-throughput-accelerator` · `golang-patterns` · `golang-testing` · `java-coding-standards` · `jpa-patterns` · `kotlin-coroutines-flows` · `kotlin-exposed-patterns` · `kotlin-ktor-patterns` · `kotlin-patterns` · `kotlin-testing` · `kubernetes-patterns` · `latency-critical-systems` · `mybatis-patterns` · `mysql-patterns` · `platform-factory` · `postgres-patterns` · `prisma-patterns` · `quarkus-patterns` · `quarkus-security` · `quarkus-tdd` · `quarkus-verification` · `redis-patterns` · `springboot-patterns` · `springboot-security` · `springboot-tdd` · `springboot-verification` · `terraform-patterns`
명령: `/haram-backend:go-review` · `/haram-backend:go-build` · `/haram-backend:go-test` · `/haram-backend:kotlin-review` · `/haram-backend:kotlin-build` · `/haram-backend:kotlin-test`

## `haram-app` 스킬 · 명령

스킬: `android-clean-architecture` · `compose-multiplatform-patterns` · `dart-flutter-patterns` · `flutter-dart-code-review` · `foundation-models-on-device` · `ios-icon-gen` · `liquid-glass-design` · `react-native-patterns` · `swift-actor-persistence` · `swift-concurrency-6-2` · `swift-protocol-di-testing` · `swiftui-patterns`
명령: `/haram-app:flutter-build` · `/haram-app:flutter-review` · `/haram-app:flutter-test` · `/haram-app:gradle-build`

## `haram-design` 스킬 · 명령

우리가 만든 스킬: `app-design`
가져온 스킬: `apple-design`([emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT) · `animation-performance`([emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT) · `emil-design-eng`([emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT) · `impeccable`([pbakaus/impeccable](https://github.com/pbakaus/impeccable) · Apache-2.0)

## `haram-ai` 스킬 · 명령

스킬: `agent-architecture-audit` · `agent-eval` · `agent-harness-construction` · `agent-introspection-debugging` · `agent-security-hardening` · `agent-self-evaluation` · `agentic-engineering` · `agentic-os` · `ai-first-engineering` · `ai-regression-testing` · `autonomous-loops` · `benchmark-optimization-loop` · `continuous-agent-loop` · `cost-aware-llm-pipeline` · `data-scraper-agent` · `dynamic-workflow-mode` · `enterprise-agent-ops` · `eval-harness` · `iterative-retrieval` · `knowledge-ops` · `loop-design-check` · `mcp-dependency-review` · `mcp-server-patterns` · `ml-adoption-playbook` · `mle-workflow` · `prompt-caching-strategy` · `recsys-pipeline-architect` · `recursive-decision-ledger` · `regex-vs-llm-structured-text`

## `haram-more` 스킬 · 명령

스킬: `cpp-coding-standards` · `cpp-testing` · `csharp-testing` · `dotnet-patterns` · `fsharp-testing` · `gan-style-harness` · `godot-patterns` · `godot-testing` · `jira-integration` · `laravel-patterns` · `laravel-plugin-discovery` · `laravel-security` · `laravel-tdd` · `laravel-verification` · `project-flow-ops` · `rails-patterns` · `rails-security` · `rust-patterns` · `rust-testing` · `story-lifecycle` · `windows-desktop-e2e`
명령: `/haram-more:rust-build` · `/haram-more:rust-review` · `/haram-more:rust-test` · `/haram-more:cpp-build` · `/haram-more:cpp-review` · `/haram-more:cpp-test` · `/haram-more:gan-build` · `/haram-more:gan-design` · `/haram-more:jira`

## 확인할 것

- 분류 안 된 원본 skills/metric-reconciliation — config/packs.toml 의 묶음이나 [exclude] 에 넣어 주세요
