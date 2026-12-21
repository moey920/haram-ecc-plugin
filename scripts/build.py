#!/usr/bin/env python3
"""원본 ECC + 구성표(config/) + 우리 것(own/) + 바깥 스킬(third_party/) → plugins/<묶음>/ 과 마켓 목록을 만든다.

    python3 scripts/build.py            # 만들기
    python3 scripts/build.py --check    # 만든 결과가 저장소와 같은지만 확인(CI 용)
    python3 scripts/build.py --lenient  # 원본에서 없어진 항목은 건너뛰고 경고만(원본 갱신 때)

원본 파일은 고치지 않는다. 고칠 일이 있으면 같은 이름을 own/<묶음>/ 에 두면 그쪽이 이긴다.
실패는 조용히 넘기지 않는다 — 구성표가 원본과 어긋나면 멈추고 무엇이 어긋났는지 적는다.
"""
from __future__ import annotations

import argparse
import filecmp
import json
import re
import shutil
import subprocess
import sys
import tempfile
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CFG = ROOT / "config"
OWN = ROOT / "own"
OUT = ROOT / "plugins"
UPSTREAM_DIR = ROOT / ".upstream"
CORE = "haram"
MARKET = "haram-ecc"
OWNER = "moey920"
HOMEPAGE = "https://github.com/moey920/haram-ecc-plugin"
GROUP_LABEL = {"design": "설계 · 계획", "deep": "깊은 검토", "build": "만들기 · 고치기", "lookup": "찾기 · 문서"}


class BuildError(Exception):
    pass


def load(name: str) -> dict:
    return tomllib.loads((CFG / name).read_text(encoding="utf-8"))


def git(*args: str, cwd: Path | None = None) -> str:
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0:
        raise BuildError(f"git {' '.join(args)} 실패: {r.stderr.strip()}")
    return r.stdout.strip()


def ensure_upstream(repo: str, commit: str, src: str | None) -> Path:
    if src:
        p = Path(src).resolve()
        if not (p / "agents").is_dir():
            raise BuildError(f"원본 폴더가 아니에요: {p}")
        return p
    if not (UPSTREAM_DIR / ".git").exists():
        print(f"원본 받는 중: {repo}")
        git("clone", "--quiet", "--filter=blob:none", "--no-checkout", repo, str(UPSTREAM_DIR))
    head = ""
    try:
        head = git("rev-parse", "HEAD", cwd=UPSTREAM_DIR)
    except BuildError:
        pass
    if head != commit or not (UPSTREAM_DIR / "agents").is_dir():
        try:
            git("cat-file", "-e", f"{commit}^{{commit}}", cwd=UPSTREAM_DIR)
        except BuildError:
            git("fetch", "--quiet", "origin", cwd=UPSTREAM_DIR)
        git("checkout", "--quiet", "--detach", commit, cwd=UPSTREAM_DIR)
    return UPSTREAM_DIR


def inventory(up: Path) -> dict[str, set[str]]:
    return {
        "agents": {p.stem for p in (up / "agents").glob("*.md")},
        "skills": {p.parent.name for p in (up / "skills").glob("*/SKILL.md")},
        "commands": {p.stem for p in (up / "commands").glob("*.md")},
    }


def upstream_version(up: Path) -> str:
    try:
        return json.loads((up / ".claude-plugin" / "plugin.json").read_text())["version"]
    except Exception:
        return "?"


def load_third_party() -> list[dict]:
    """config/third_party.toml — 바깥 저장소에서 가져온 스킬(없으면 빈 목록)."""
    return load("third_party.toml").get("skills", []) if (CFG / "third_party.toml").exists() else []


def validate(packs: dict, exclude: dict, models: dict, inv: dict, lenient: bool, third: list[dict] | None = None) -> tuple[list[str], dict]:
    warnings: list[str] = []
    errors: list[str] = []
    seen: dict[tuple[str, str], str] = {}
    for t in third or []:  # 바깥 스킬 — 폴더 · 라이선스 · 출처가 다 있어야 하고, 원본 · 다른 묶음 스킬과 이름이 겹치면 안 된다
        name, pack = t.get("name", ""), t.get("pack", "")
        src = ROOT / t.get("dir", "") / name
        if pack not in packs:
            errors.append(f"third_party.toml {name}: 없는 묶음 {pack!r}")
        if not (src / "SKILL.md").is_file():
            errors.append(f"third_party.toml {name}: {src.relative_to(ROOT)}/SKILL.md 가 없어요")
        if not (ROOT / t.get("dir", "") / "LICENSE").is_file():
            errors.append(f"third_party.toml {name}: {t.get('dir')}/LICENSE 가 없어요")
        for k in ("repo", "commit", "license"):
            if not t.get(k):
                errors.append(f"third_party.toml {name}: {k} 가 비었어요")
        if name in inv["skills"]:
            errors.append(f"third_party.toml {name}: 원본 ECC 스킬과 이름이 같아요")
        if ("skills", name) in seen:
            errors.append(f"skills/{name} 가 바깥 스킬 목록에 두 번 있어요")
        seen[("skills", name)] = pack
    for pack, spec in packs.items():
        items = {"agents": list(spec.get("agents", {})), "skills": spec.get("skills", []), "commands": spec.get("commands", [])}
        for kind, names in items.items():
            for n in names:
                key = (kind, n)
                if key in seen:  # 바깥 스킬과 같은 이름도 여기서 걸린다
                    errors.append(f"{kind}/{n} 가 두 곳에 있어요: {seen[key]} · {pack}")
                seen[key] = pack
                if n not in inv[kind]:
                    (warnings if lenient else errors).append(f"원본에 없는 {kind}/{n} ({pack}) — 원본에서 없어졌거나 이름이 바뀌었어요")
    for kind in ("agents", "skills", "commands"):
        for n in exclude.get(kind, []):
            if (kind, n) in seen:
                errors.append(f"{kind}/{n} 가 묶음({seen[(kind, n)]})과 제외 목록에 함께 있어요")
            seen.setdefault((kind, n), "exclude")
    unclassified = {k: sorted(inv[k] - {n for (kk, n) in seen if kk == k}) for k in inv}
    for k, names in unclassified.items():
        for n in names:
            warnings.append(f"분류 안 된 원본 {k}/{n} — config/packs.toml 의 묶음이나 [exclude] 에 넣어 주세요")
    # 모델 표
    aliases = set(models.get("models", {})) | {"main"}
    for g, m in models.get("groups", {}).items():
        if m not in aliases:
            errors.append(f"models.toml [groups] {g} = {m!r} — 모델 이름은 {sorted(aliases)} 중 하나")
    agent_models = models.get("agents", {})
    for pack, spec in packs.items():
        for a in spec.get("agents", {}):
            v = agent_models.get(a)
            if v is None:
                errors.append(f"models.toml [agents] 에 {a} 가 없어요 ({pack}) — 묶음(design · deep · build · lookup)이나 모델 이름을 적어 주세요")
            elif v not in models.get("groups", {}) and v not in aliases:
                errors.append(f"models.toml [agents] {a} = {v!r} — 묶음이나 모델 이름이 아니에요")
    if errors:
        raise BuildError("구성표가 원본과 어긋나요:\n  - " + "\n  - ".join(errors))
    return warnings, unclassified


def resolve_model(agent: str, models: dict) -> tuple[str, str, str]:
    """(묶음, 모델 이름, 파일에 적을 값)"""
    v = models["agents"][agent]
    group = v if v in models.get("groups", {}) else "direct"
    alias = models["groups"][v] if group != "direct" else v
    value = "inherit" if alias == "main" else models["models"][alias]
    return group, alias, value


FRONT = re.compile(r"\A---\n(.*?)\n---\n", re.S)


def rewrite_agent(text: str, model_value: str) -> str:
    m = FRONT.match(text)
    if not m:
        raise BuildError("에이전트 파일 머리말(--- … ---)이 없어요")
    fm = m.group(1)
    if re.search(r"^model:.*$", fm, re.M):
        fm = re.sub(r"^model:.*$", f"model: {model_value}", fm, count=1, flags=re.M)
    else:
        fm += f"\nmodel: {model_value}"
    return f"---\n{fm}\n---\n" + text[m.end():]


def copytree(src: Path, dst: Path) -> None:
    shutil.copytree(src, dst, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__", ".DS_Store"))


def hooks_json(pack: str) -> dict:
    run = lambda name: {"type": "command", "command": f'node "${{CLAUDE_PLUGIN_ROOT}}/hooks/{name}"', "timeout": 10}
    hooks: dict = {"SessionStart": [{"hooks": [run("session-routing.js")]}]}
    if pack == CORE:
        hooks["PreToolUse"] = [
            {"matcher": "Bash", "hooks": [run("guard-bash.js")]},
            {"matcher": "Write|Edit|MultiEdit|NotebookEdit", "hooks": [run("guard-files.js")]},
            {"matcher": "Agent|Task", "hooks": [run("model-override.js")]},
        ]
        hooks["PostToolUse"] = [{"matcher": "Write|Edit|MultiEdit", "hooks": [run("md-tilde.js")]}]
    return {"description": f"{pack} 자동 훅 (haram-ecc-plugin)", "hooks": hooks}


def routing_md(pack: str, spec: dict, models: dict) -> str:
    lines: list[str] = []
    if pack == CORE:
        lines += [
            "## haram 핵심 — 에이전트 자동 배정 안내",
            "",
            "이 세션에는 haram 플러그인의 전문 에이전트가 있다. 사용자가 에이전트 이름을 말하지 않아도 아래 상황이면 알아서 맡긴다.",
            "- 검토 요청(「봐줘」 「커밋해도 돼?」 「PR 검토」)과 커밋 직전 점검은 변경 크기와 상관없이 맡긴다: 해당 언어 검토 에이전트 + `haram:code-reviewer` 를 한 번에 함께 부르고, 오류 처리를 바꿨으면 `haram:silent-failure-hunter`, 입력 · 인증 · 비밀값 · 외부 호출을 바꿨으면 `haram:security-reviewer` 도 함께 부른다. 결과를 합쳐 한 번에 보고한다.",
            "- 새 기능 · 큰 변경은 구현 전에 `haram:planner` 로 계획부터 세운다. 되돌리기 어려운 구조 결정은 `haram:architect`.",
            "- 한두 줄 고치기 · 짧은 질문 · 파일 몇 개 읽기는 직접 한다.",
            "- 서로 독립적인 일은 에이전트 여럿을 한 번에 함께 부른다(차례로 부르지 않는다).",
            "- 에이전트 결과는 핵심 주장을 직접 확인한 뒤 사용자에게 전한다. 어느 에이전트가 무엇을 찾았는지 한 줄씩 밝힌다.",
            "- 에이전트마다 모델이 정해져 있다. 사용자가 모델을 바꾸자고 하면 /haram:models, 프로젝트 안전 규칙은 /haram:setup.",
            "",
        ]
    else:
        lines += [f"## {pack} — {'에이전트 자동 배정 안내' if spec.get('agents') else '쓰는 때 안내'} ({spec.get('title', '')})", ""]
    lines += [f"- {g}" for g in spec.get("guide", [])]
    for agent, when in spec.get("agents", {}).items():
        _, alias, _ = resolve_model(agent, models)
        lines.append(f"- {when} → `{pack}:{agent}` ({alias})")
    cmds = spec.get("commands", [])
    if cmds:
        lines += ["", "사용자가 부를 수 있는 명령: " + " · ".join(f"/{pack}:{c}" for c in cmds)]
    return "\n".join(lines) + "\n"


def build(dest: Path, up: Path, packs: dict, models: dict, inv: dict, lenient: bool, third: list[dict] | None = None) -> dict:
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    agents_map: dict[str, dict] = {}
    counts: dict[str, dict] = {}
    for pack, spec in packs.items():
        out = dest / pack
        (out / ".claude-plugin").mkdir(parents=True)
        n = {"agents": 0, "skills": 0, "commands": 0}
        for agent in spec.get("agents", {}):
            if agent not in inv["agents"]:
                continue  # --lenient 에서만 여기 온다
            group, alias, value = resolve_model(agent, models)
            text = (up / "agents" / f"{agent}.md").read_text(encoding="utf-8")
            (out / "agents").mkdir(exist_ok=True)
            (out / "agents" / f"{agent}.md").write_text(rewrite_agent(text, value), encoding="utf-8")
            agents_map[f"{pack}:{agent}"] = {"pack": pack, "agent": agent, "group": group, "model": alias}
            n["agents"] += 1
        for s in spec.get("skills", []):
            if s in inv["skills"]:
                copytree(up / "skills" / s, out / "skills" / s)
                n["skills"] += 1
        for c in spec.get("commands", []):
            if c in inv["commands"]:
                (out / "commands").mkdir(exist_ok=True)
                shutil.copy2(up / "commands" / f"{c}.md", out / "commands" / f"{c}.md")
                n["commands"] += 1
        own = OWN / pack
        if own.is_dir():
            copytree(own, out)
            n["skills"] += len(list((own / "skills").glob("*/SKILL.md"))) if (own / "skills").is_dir() else 0
        for t in third or []:
            if t["pack"] == pack:
                dst = out / "skills" / t["name"]
                copytree(ROOT / t["dir"] / t["name"], dst)
                for f in ("LICENSE", "NOTICE.md"):
                    if (ROOT / t["dir"] / f).is_file():
                        shutil.copy2(ROOT / t["dir"] / f, dst / f)
                n["skills"] += 1
        if pack != CORE:  # 다른 묶음은 배정 안내 훅만 가져간다
            (out / "hooks" / "lib").mkdir(parents=True, exist_ok=True)
            shutil.copy2(OWN / CORE / "hooks" / "session-routing.js", out / "hooks" / "session-routing.js")
            shutil.copy2(OWN / CORE / "hooks" / "lib" / "common.js", out / "hooks" / "lib" / "common.js")
        (out / "hooks").mkdir(exist_ok=True)
        (out / "hooks" / "hooks.json").write_text(json.dumps(hooks_json(pack), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        (out / "routing.md").write_text(routing_md(pack, spec, models), encoding="utf-8")
        shutil.copy2(ROOT / "LICENSE", out / "LICENSE")
        shutil.copy2(ROOT / "NOTICE.md", out / "NOTICE.md")
        manifest = {
            "name": pack,
            "description": f"{spec.get('title', pack)} — {spec.get('description', '')}",
            "author": {"name": OWNER},
            "homepage": HOMEPAGE,
            "repository": HOMEPAGE,
            "license": "MIT",
            "keywords": ["haram", "ecc", "agents", "skills"],
        }
        (out / ".claude-plugin" / "plugin.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        counts[pack] = n
    (dest / CORE / "hooks" / "agents.json").write_text(json.dumps(agents_map, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return counts


def marketplace(packs: dict) -> dict:
    return {
        "name": MARKET,
        "owner": {"name": OWNER},
        "metadata": {"description": "ECC(Everything Claude Code, MIT)를 바탕으로 팀에서 쓰기 좋게 고르고 보강한 Claude Code 플러그인 묶음"},
        "plugins": [
            {
                "name": p,
                "source": f"./plugins/{p}",
                "description": f"{s.get('title', p)} — {s.get('description', '')}",
                "category": "development",
                "license": "MIT",
                "homepage": HOMEPAGE,
            }
            for p, s in packs.items()
        ],
    }


def catalog_md(packs: dict, models: dict, counts: dict, up_cfg: dict, version: str, warnings: list[str], third: list[dict] | None = None) -> str:
    L = [
        "# 묶음 목록 (자동 생성 — 손으로 고치지 않는다)",
        "",
        f"원본: ECC {version} · 커밋 `{up_cfg['commit'][:12]}` ({up_cfg.get('date', '')}) · `python3 scripts/build.py` 가 만든다.",
        "",
        "| 묶음 | 내용 | 에이전트 | 스킬 | 명령 | 기본 권장 |",
        "|---|---|---:|---:|---:|---|",
    ]
    for p, s in packs.items():
        c = counts[p]
        L.append(f"| `{p}` | {s.get('title', '')} | {c['agents']} | {c['skills']} | {c['commands']} | {'켬' if s.get('default') else '필요할 때'} |")
    L += ["", "## 에이전트와 모델(팀 기본값)", "", "| 에이전트 | 언제 맡기나 | 묶음 | 모델 |", "|---|---|---|---|"]
    for p, s in packs.items():
        for a, when in s.get("agents", {}).items():
            g, alias, _ = resolve_model(a, models)
            L.append(f"| `{p}:{a}` | {when} | {GROUP_LABEL.get(g, '직접 지정')} | {alias} |")
    for p, s in packs.items():
        L += ["", f"## `{p}` 스킬 · 명령", ""]
        if s.get("skills"):
            L.append("스킬: " + " · ".join(f"`{x}`" for x in sorted(s["skills"])))
        own = OWN / p / "skills"
        if own.is_dir():
            L.append("우리가 만든 스킬: " + " · ".join(f"`{d.name}`" for d in sorted(own.iterdir()) if d.is_dir()))
        mine = [t for t in third or [] if t["pack"] == p]
        if mine:
            L.append("가져온 스킬: " + " · ".join(f"`{t['name']}`([{t['repo'].removeprefix('https://github.com/')}]({t['repo']}) · {t['license'].split(' ·')[0]})" for t in mine))
        if s.get("commands"):
            L.append("명령: " + " · ".join(f"`/{p}:{x}`" for x in s["commands"]))
    if warnings:
        L += ["", "## 확인할 것", ""] + [f"- {w}" for w in warnings]
    return "\n".join(L) + "\n"


def trees_equal(a: Path, b: Path) -> list[str]:
    diffs: list[str] = []
    cmp = filecmp.dircmp(a, b)

    def walk(c: filecmp.dircmp, rel: str) -> None:
        diffs.extend(f"{rel}{x} (만든 결과에만 있음)" for x in c.left_only)
        diffs.extend(f"{rel}{x} (저장소에만 있음)" for x in c.right_only)
        for f in c.common_files:
            if not filecmp.cmp(Path(c.left) / f, Path(c.right) / f, shallow=False):
                diffs.append(f"{rel}{f} (내용 다름)")
        for d, sub in c.subdirs.items():
            walk(sub, f"{rel}{d}/")

    walk(cmp, "")
    return diffs


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="만든 결과가 저장소의 plugins/ 와 같은지만 본다")
    ap.add_argument("--lenient", action="store_true", help="원본에서 없어진 항목은 경고만 하고 건너뛴다")
    ap.add_argument("--upstream", help="원본 폴더를 직접 지정(받지 않음)")
    args = ap.parse_args()
    try:
        up_cfg = load("upstream.toml")
        packs = load("packs.toml")["packs"]
        exclude = load("packs.toml").get("exclude", {})
        models = load("models.toml")
        up = ensure_upstream(up_cfg["repo"], up_cfg["commit"], args.upstream)
        inv = inventory(up)
        third = load_third_party()
        warnings, _ = validate(packs, exclude, models, inv, args.lenient, third)
        target = Path(tempfile.mkdtemp(prefix="haram-build-")) / "plugins" if args.check else OUT
        counts = build(target, up, packs, models, inv, args.lenient, third)
        market = json.dumps(marketplace(packs), ensure_ascii=False, indent=2) + "\n"
        catalog = catalog_md(packs, models, counts, up_cfg, upstream_version(up), warnings, third)
        if args.check:
            diffs = trees_equal(target, OUT) if OUT.exists() else ["plugins/ 가 없어요"]
            if (ROOT / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8") != market:
                diffs.append(".claude-plugin/marketplace.json (내용 다름)")
            if (ROOT / "CATALOG.md").read_text(encoding="utf-8") != catalog:
                diffs.append("CATALOG.md (내용 다름)")
            shutil.rmtree(target.parent, ignore_errors=True)
            if diffs:
                print("저장소의 결과물이 구성표와 달라요 — `python3 scripts/build.py` 로 다시 만들어 커밋해 주세요:")
                for d in diffs[:40]:
                    print(f"  - {d}")
                return 1
            print("확인 끝: 결과물이 구성표와 같아요.")
        else:
            (ROOT / ".claude-plugin").mkdir(exist_ok=True)
            (ROOT / ".claude-plugin" / "marketplace.json").write_text(market, encoding="utf-8")
            (ROOT / "CATALOG.md").write_text(catalog, encoding="utf-8")
            total = {k: sum(c[k] for c in counts.values()) for k in ("agents", "skills", "commands")}
            print(f"만들기 끝: 묶음 {len(counts)}개 · 에이전트 {total['agents']} · 스킬 {total['skills']} · 명령 {total['commands']}")
            for p, c in counts.items():
                print(f"  {p:14} 에이전트 {c['agents']:2} · 스킬 {c['skills']:3} · 명령 {c['commands']:2}")
        for w in warnings:
            print(f"경고: {w}")
        return 0
    except BuildError as e:
        print(f"멈춤: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
