## haram-backend — 에이전트 자동 배정 안내 (서버 · 데이터 · 인프라)

- Java 코드 검토 → `haram-backend:java-reviewer` (sonnet)
- Java 빌드(Maven · Gradle) 오류를 고칠 때 → `haram-backend:java-build-resolver` (sonnet)
- Kotlin 코드 검토 → `haram-backend:kotlin-reviewer` (sonnet)
- Kotlin · Gradle 빌드 오류를 고칠 때 → `haram-backend:kotlin-build-resolver` (sonnet)
- Go 코드 검토 → `haram-backend:go-reviewer` (sonnet)
- Go 빌드 · vet 오류를 고칠 때 → `haram-backend:go-build-resolver` (sonnet)

사용자가 부를 수 있는 명령: /haram-backend:go-review · /haram-backend:go-build · /haram-backend:go-test · /haram-backend:kotlin-review · /haram-backend:kotlin-build · /haram-backend:kotlin-test
