# 출처

이 플러그인의 에이전트 · 스킬 · 명령 대부분은 **ECC (Everything Claude Code)** 에서 가져왔다.

- 원본: https://github.com/affaan-m/ECC (MIT License, Copyright (c) 2026 Affaan Mustafa)
- 가져온 판: `config/upstream.toml` 의 커밋
- 바꾼 것: 묶음 나누기 · 에이전트 모델 지정(`model:` 줄) · 자동 훅과 일부 스킬(`own/`)은 새로 만들었다.
  원본 파일의 본문은 고치지 않는다.

## 바깥 저장소에서 가져온 스킬(`third_party/` · `config/third_party.toml`)

- `apple-design` · `animation-performance` — https://github.com/emilkowalski/skills (MIT License, Copyright (c) 2026 Emil Kowalski) ·
  커밋 82d613b2 · `haram-app` 묶음. 스킬 폴더마다 원본 LICENSE 를 함께 넣는다. 본문은 고치지 않는다.

원본 ECC 의 공식 제품이 아니며, Anthropic 의 공식 제품도 아니다.
