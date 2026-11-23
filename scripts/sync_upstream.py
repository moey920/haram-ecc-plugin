#!/usr/bin/env python3
"""원본 ECC 의 새 판을 받아 무엇이 바뀌었는지 보고서로 남기고, 결과물을 다시 만든다.

    python3 scripts/sync_upstream.py            # 원본 최신 판으로
    python3 scripts/sync_upstream.py --to <커밋>  # 특정 판으로
    python3 scripts/sync_upstream.py --dry-run  # 보고서만 쓰고 판은 그대로

보고서: reports/upstream-<날짜>-<커밋>.md
  - 새로 생긴 것: 묶음이나 [exclude] 중 어디에 넣을지 정해야 한다(config/packs.toml).
  - 없어진 것: 우리 묶음에 있던 것이면 구성표에서 빼야 한다.
  - 바뀐 것: 우리가 쓰는 것 중 내용이 바뀐 것.
분류가 끝나기 전에는 `build.py --check` 가 실패한다 — 사람이 보고 정하게 하려는 것이다.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import subprocess
import sys
import tomllib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402

ROOT = build.ROOT


def git(*args: str) -> str:
    return build.git(*args, cwd=build.UPSTREAM_DIR)


def ls(commit: str) -> dict[str, set[str]]:
    out = git("ls-tree", "-r", "--name-only", commit)
    inv: dict[str, set[str]] = {"agents": set(), "skills": set(), "commands": set()}
    for path in out.splitlines():
        if m := re.fullmatch(r"agents/([^/]+)\.md", path):
            inv["agents"].add(m.group(1))
        elif m := re.fullmatch(r"skills/([^/]+)/SKILL\.md", path):
            inv["skills"].add(m.group(1))
        elif m := re.fullmatch(r"commands/([^/]+)\.md", path):
            inv["commands"].add(m.group(1))
    return inv


def changed(old: str, new: str) -> set[tuple[str, str]]:
    out = git("diff", "--name-only", old, new, "--", "agents", "skills", "commands")
    res = set()
    for path in out.splitlines():
        parts = path.split("/")
        if parts[0] == "skills" and len(parts) > 2:
            res.add(("skills", parts[1]))
        elif parts[0] in ("agents", "commands") and len(parts) == 2:
            res.add((parts[0], Path(parts[1]).stem))
    return res


def version_at(commit: str) -> str:
    try:
        return json.loads(git("show", f"{commit}:.claude-plugin/plugin.json"))["version"]
    except Exception:
        return "?"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--to", default="latest", help="옮겨 갈 원본 커밋(기본: 원본 기본 브랜치 최신)")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    up_text = (build.CFG / "upstream.toml").read_text(encoding="utf-8")
    up_cfg = tomllib.loads(up_text)
    build.ensure_upstream(up_cfg["repo"], up_cfg["commit"], None)
    git("fetch", "--quiet", "origin")
    new = git("rev-parse", "origin/HEAD" if args.to == "latest" else args.to)
    old = up_cfg["commit"]
    if new == old:
        print(f"이미 최신이에요 ({old[:12]}).")
        return 0

    packs_cfg = tomllib.loads((build.CFG / "packs.toml").read_text(encoding="utf-8"))
    ours: dict[tuple[str, str], str] = {}
    for p, s in packs_cfg["packs"].items():
        for a in s.get("agents", {}):
            ours[("agents", a)] = p
        for k in ("skills", "commands"):
            for n in s.get(k, []):
                ours[(k, n)] = p
    excluded = {(k, n) for k, names in packs_cfg.get("exclude", {}).items() for n in names}

    a, b = ls(old), ls(new)
    added = {k: sorted(b[k] - a[k]) for k in a}
    removed = {k: sorted(a[k] - b[k]) for k in a}
    touched = sorted(changed(old, new) & set(ours))
    date = git("show", "-s", "--format=%cs", new)
    ver_old, ver_new = version_at(old), version_at(new)
    n_commits = git("rev-list", "--count", f"{old}..{new}")

    L = [
        f"# 원본 ECC 갱신 보고 — {old[:12]} → {new[:12]}",
        "",
        f"- 판: {ver_old} → {ver_new} · 원본 커밋 {n_commits}개 · 새 판 날짜 {date}",
        f"- 만든 날: {dt.date.today().isoformat()}",
        "",
        "## 1. 새로 생긴 것 — 분류해야 한다(config/packs.toml 의 묶음 또는 [exclude])",
        "",
    ]
    any_new = False
    for k, names in added.items():
        for n in names:
            if (k, n) in excluded or (k, n) in ours:
                continue
            any_new = True
            desc = ""
            path = {"agents": f"agents/{n}.md", "skills": f"skills/{n}/SKILL.md", "commands": f"commands/{n}.md"}[k]
            try:
                text = git("show", f"{new}:{path}")
                if m := re.search(r"^description:\s*(.+)$", text, re.M):
                    desc = m.group(1).strip().strip('"')[:140]
            except build.BuildError:
                pass
            L.append(f"- `{k}/{n}` — {desc}")
    if not any_new:
        L.append("- 없음")
    L += ["", "## 2. 없어진 것 — 우리 묶음에 있던 것은 구성표에서 빼야 한다", ""]
    gone = [(k, n) for k, names in removed.items() for n in names]
    L += [f"- `{k}/{n}`" + (f" (**{ours[(k, n)]} 묶음에 있음**)" if (k, n) in ours else "") for k, n in gone] or ["- 없음"]
    L += ["", "## 3. 우리가 쓰는 것 중 바뀐 것", ""]
    L += [f"- `{k}/{n}` ({ours[(k, n)]})" for k, n in touched] or ["- 없음"]
    L += ["", f"원본 변경 보기: https://github.com/affaan-m/ECC/compare/{old[:12]}...{new[:12]}", ""]
    report = "\n".join(L)

    (ROOT / "reports").mkdir(exist_ok=True)
    rp = ROOT / "reports" / f"upstream-{dt.date.today().strftime('%Y%m%d')}-{new[:8]}.md"
    rp.write_text(report, encoding="utf-8")
    print(report)
    print(f"보고서: {rp.relative_to(ROOT)}")
    if args.dry_run:
        return 0

    text = re.sub(r'^commit = ".*"$', f'commit = "{new}"', up_text, flags=re.M)
    text = re.sub(r'^date = ".*"$', f'date = "{date}"', text, flags=re.M)
    text = re.sub(r'^version = ".*"$', f'version = "{ver_new}"', text, flags=re.M)
    (build.CFG / "upstream.toml").write_text(text, encoding="utf-8")
    r = subprocess.run([sys.executable, str(ROOT / "scripts" / "build.py"), "--lenient"], cwd=ROOT)
    return r.returncode


if __name__ == "__main__":
    sys.exit(main())
