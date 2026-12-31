"""Validate and optionally package the portable Motion Design Director skill."""
from __future__ import annotations

import argparse
import ast
from pathlib import Path
import re
import zipfile
from urllib.parse import unquote
import stat


ROOT = Path(__file__).resolve().parents[1]
NAME = "motion-design-director"
SKILL = ROOT / "skills" / NAME
SAMPLE = "brands/studio-parcel-nine.md"


def require(ok, note):
    if not ok:
        raise SystemExit(f"Check failed: {note}")


TEMPLATES = {"studio/" + n for n in (
    "editorial.html", "spatial.js", "editorial.js", "index.html", "planner.css", "planner.js", "engine.js", "gallery.html",
    "gallery.js", "gallery.css", "atlas.js", "remotion.jsx", "hyperframes.html"
)} | {"scripts/frames.cjs", "scripts/editorial.cjs"}
CODE = {"scripts/"+n+".py" for n in ("director", "contact_sheet", "foley", "study", "render", "adapters", "render_audit", "chatcut_handoff", "reference_compare")}
HIDDEN = re.compile(r"(?:^|/)(?:\.|private|clients?|secrets?|credentials?|tokens?|node_modules|build|dist|renders|cache|backup)(?:/|\.|$)", re.I)


def studies(content):
    expected = {"DhlPonLRXjc", "Dhj6Dp2pzj1", "DhVxvp0xsNi", "DgaG7PDI8bm", "DhDdFmAIh5X", "DgKneS2s-pc", "DhbFubuB-aX"}
    reels = re.findall(r"https://www\.instagram\.com/reel/([A-Za-z0-9_-]{11})/(?=\))", content)
    videos = re.findall(r"https://www\.youtube\.com/watch\?v=([A-Za-z0-9_-]{11})(?=\))", content)
    require(expected <= set(reels) and "7g9Qm1e00zU" in videos, "missing study id")
    urls = re.findall(r"\]\((https?://[^)]*(?:instagram|youtube|youtu\.be)[^)]*)\)", content)
    require(len(urls) == len(reels)+len(videos) == len(set(reels+videos)), "duplicate or invalid study")
    require(not any(re.search("example|placeholder|fake|dummy|^(.)(?:\\1)+$", v, re.I) for v in reels+videos),
            "placeholder study")


def check():
    files = {}
    for item in sorted(SKILL.rglob("*")):
        require(not item.is_symlink() and not (getattr(item.lstat(), "st_file_attributes", 0)
                & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0x400)), f"symlink {item}")
        require(item.resolve().is_relative_to(SKILL.resolve()), f"escaped path {item}")
        if not item.is_file() or "__pycache__" in item.parts:
            continue
        name = item.relative_to(SKILL).as_posix()
        require(not HIDDEN.search(name) and not any(part.startswith(".") for part in item.relative_to(SKILL).parts), name)
        require(name in CODE or name in TEMPLATES or name == "agents/openai.yaml" or
                re.fullmatch(r"(?:(?:references|templates|brands)/[a-z0-9-]+|SKILL)\.md", name), name)
        text = item.read_text(encoding="utf-8")
        require(text.strip() and "\ufffd" not in text and "\x1a" not in text, name)
        require(not re.search(r"(?:[A-Za-z]:\\|/Users/|/home/|\+\d[\d ()-]{8,}\d)", text), f"local path or phone in {name}")
        require(not re.search(r"(?:BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{24,}|sk-[a-zA-Z0-9_-]{24,}|"
                              r"(?<![#\d])\d{8,14}(?!\d)|[A-Za-z]:/Users/)", text), "sensitive data "+name)
        if name in TEMPLATES:
            require(not re.search(r"\beval\s*\(|new\s+Function\s*\(|\.innerHTML\s*=|"
                                  r"(?:href|src)\s*=\s*['\"](?:https?:|//|javascript:|file:)|"
                                  r"\bfetch\s*\(|\bXMLHttpRequest\b|@import\s|url\(\s*['\"]?(?:https?:|//)", text, re.I),
                    f"external or executable template content {name}")
        if name.endswith(".py"):
            ast.parse(text, filename=name)
        files[name] = text
    require((TEMPLATES | CODE) <= files.keys(), "missing runtime")
    primary = files["SKILL.md"]
    header = re.match(r"^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n", primary)
    require(header and header[1] == NAME and 0 < len(header[2]) <= 500, "name / description")
    require("تصميم" in header[2] and "RTL" in header[2], "Arabic prompt coverage")
    metadata = files["agents/openai.yaml"]
    require("Motion Design Director" in metadata and ("$" + NAME) in metadata, "display or invocation")
    edges = {key: set() for key in files}
    for path in [ROOT / "README.md", ROOT / "examples/briefs.md", *(SKILL / n for n in files if n.endswith(".md"))]:
        for link in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
            if link.startswith(("https://", "#")):
                continue
            target = (path.parent / unquote(link.split("#")[0])).resolve()
            boundary = SKILL if path.is_relative_to(SKILL) else ROOT
            require(target.is_relative_to(boundary) and target.exists(), f"{path.name} -> {link}")
            if boundary == SKILL:
                require(target.is_file(), f"expected file {link}")
                edges[path.relative_to(SKILL).as_posix()].add(target.relative_to(SKILL).as_posix())
    for name in TEMPLATES:
        if name.endswith(".html"):
            for link in re.findall(r"""(?:href|src)=["']([^"']+)["']""", files[name]):
                if link.startswith("#") or link == "project.js":
                    continue
                require("studio/"+link in TEMPLATES, f"{name} -> {link}")
                edges[name].add("studio/"+link)
    for name in ("studio/index.html", "studio/hyperframes.html"):
        require('src="project.js"' in files[name] and "studio/engine.js" in edges[name], name+" plan link")
    require({"studio/atlas.js", "studio/gallery.js", "studio/gallery.css"} <= edges["studio/gallery.html"], "gallery links")
    require({"studio/planner.js", "studio/planner.css"} <= edges["studio/index.html"], "planner links")
    reached = {"agents/openai.yaml"}
    queue = ["SKILL.md"]
    while queue:
        name = queue.pop()
        if name not in reached:
            require(name in edges, "unknown resource "+name)
            reached.add(name)
            queue.extend(edges[name])
    require(files.keys() == reached, f"orphaned resources {sorted(files.keys()-reached)}")
    require({n for n in files if n.startswith("brands/")} == {SAMPLE}, "only the fictional profile may ship")
    for token in re.findall(r"#[0-9A-Fa-f]{6}\b", files[SAMPLE]):
        require(all(token.lower() not in t.lower() for n, t in files.items() if n != SAMPLE), "sample palette leaked")
    component_count = len(re.findall(r"^\| \d+\.", files["references/real-estate-components.md"], re.M))
    require(component_count == 10, "property components")
    rubric = files["references/quality-gate.md"]
    maxima = [int(v) for v in re.findall(r"^\| [^|]+ \| (\d+) \|", rubric, re.M)]
    require("90/100" in rubric and "90/100" in files["templates/review.md"] and
            len(maxima) == 10 and sum(maxima) == 100, "review rubric and threshold")
    for name in ("SKILL.md", "references/sound.md", "references/quality-gate.md"):
        require("no music" in files[name].lower(), f"missing music exclusion in {name}")
    for name, body in files.items():
        if name.endswith(".md"):
            require(not re.search(r"optional music|duck licensed/background music|suitable licensed music|24/28", body, re.I),
                    "obsolete audio or quality instruction in " + name)
    require("contact_sheet.py" in primary and "scripts/contact_sheet.py" in files, "sampler")
    studies(files["references/craft-studies.md"])
    require("references/arabic-editorial.md" in edges["SKILL.md"] and
            "studio/editorial.js" in edges["studio/editorial.html"] and
            "Dhj6Dp2pzj1" in files["references/arabic-editorial.md"], "Arabic reel study and player")
    flyover = "references/villa-flight.md"
    require(all(flyover in edges[page] for page in
                ("SKILL.md", "references/craft-studies.md", "references/property-storyboards.md")) and
            "studio/spatial.js" in edges[flyover] and "DhlPonLRXjc" in files[flyover],
            "architectural flyover study and camera projection")
    sound = files["references/sound.md"]
    for host in ("kenney.nl", "sheetwise.itch.io", "untamedpixels.itch.io", "mixkit.co", "pixabay.com", "freesound.org"):
        require("https://" + host + "/" in sound, f"missing sound source {host}")
    require("CC0" in sound and "CC BY" in sound and "handoff permission" in sound, "sound usage and handoff")
    print(f"Verified {len(files)} skill files, metadata, internal links, sample isolation and core resources.")
    return files


def package(files):
    folder = ROOT / "dist"
    folder.mkdir(exist_ok=True)
    target = folder / (NAME + ".zip")
    payload = {NAME + "/" + n: text.encode("utf-8") for n, text in files.items()}
    with zipfile.ZipFile(target, "w") as archive:
        for path, content in sorted(payload.items()):
            info = zipfile.ZipInfo(path, date_time=(2020, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(target) as archive:
        require(archive.testzip() is None and len(archive.namelist()) == len(payload), "archive integrity")
        require({n: archive.read(n) for n in archive.namelist()} == payload, "archive contents")
    print("Verified", target.relative_to(ROOT))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package", action="store_true", help="also write a skill-only ZIP in dist")
    args = parser.parse_args()
    checked = check()
    if args.package:
        package(checked)
