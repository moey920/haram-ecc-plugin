## haram-python — 에이전트 자동 배정 안내 (파이썬)

- 파이썬 코드를 고친 뒤 검토 → `haram-python:python-reviewer` (sonnet)
- FastAPI 앱의 구조 · 비동기 · 의존성 주입 · 스키마 검토 → `haram-python:fastapi-reviewer` (sonnet)
- Django 코드 검토 → `haram-python:django-reviewer` (sonnet)
- Django 실행 · 마이그레이션 오류를 고칠 때 → `haram-python:django-build-resolver` (sonnet)
- PyTorch 학습 · 추론 오류(CUDA · 텐서 모양 불일치)를 고칠 때 → `haram-python:pytorch-build-resolver` (sonnet)

사용자가 부를 수 있는 명령: /haram-python:python-review · /haram-python:fastapi-review
