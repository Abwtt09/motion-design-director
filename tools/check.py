"""Validate and optionally package the portable Motion Design Director skill."""
from __future__ import annotations

import argparse
import ast
from pathlib import Path
import re
import zipfile


ROOT = Path(__file__).resolve().parents[1]
NAME = "motion-design-director"
SKILL = ROOT / "skills" / NAME
SAMPLE = "brands/studio-parcel-nine.md"


def require(ok, note):
    if not ok:
        raise SystemExit(f"Check failed: {note}")


def check():
    files = {}
    for item in sorted(SKILL.rglob("*")):
        require(not item.is_symlink(), f"symlink {item}")
        if not item.is_file() or "__pycache__" in item.parts:
            continue
        name = item.relative_to(SKILL).as_posix()
        require(item.suffix in {".md", ".py", ".yaml"}, name)
        text = item.read_text(encoding="utf-8")
        require(text.strip() and "\ufffd" not in text and "\x1a" not in text, name)
        require(not re.search(r"(?:[A-Za-z]:\\|/Users/|/home/|\+\d[\d ()-]{8,}\d)", text), f"local path or phone in {name}")
        if name.endswith(".py"):
            ast.parse(text, filename=name)
        files[name] = text
    primary = files["SKILL.md"]
    header = re.match(r"^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n", primary)
    require(header and header[1] == NAME and 0 < len(header[2]) <= 500, "name / description")
    require("تصميم" in header[2] and "RTL" in header[2], "Arabic prompt coverage")
    metadata = files["agents/openai.yaml"]
    require("Motion Design Director" in metadata and ("$" + NAME) in metadata, "display or invocation")
    for path in [ROOT / "README.md", ROOT / "examples/briefs.md", *(SKILL / n for n in files if n.endswith(".md"))]:
        for link in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
            if link.startswith(("https://", "#")):
                continue
            target = (path.parent / link.split("#")[0]).resolve()
            boundary = SKILL if path.is_relative_to(SKILL) else ROOT
            require(target.is_relative_to(boundary) and target.exists(), f"{path.name} -> {link}")
    for name in files:
        if name not in ("agents/openai.yaml", "SKILL.md"):
            require(f"({name})" in primary, f"unlinked file {name}")
    require({n for n in files if n.startswith("brands/")} == {SAMPLE}, "only the fictional profile may ship")
    for token in re.findall(r"#[0-9A-Fa-f]{6}\b", files[SAMPLE]):
        require(all(token.lower() not in t.lower() for n, t in files.items() if n != SAMPLE), "sample palette leaked")
    component_count = len(re.findall(r"^\| \d+\.", files["references/real-estate-components.md"], re.M))
    require(component_count == 10, "property components")
    require("24/28" in files["references/quality-gate.md"], "release threshold")
    require("contact_sheet.py" in primary and "scripts/contact_sheet.py" in files, "sampler")
    require(len(re.findall(r"https://www\.instagram\.com/reel/", files["references/craft-studies.md"])) == 4, "studies")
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
        require(archive.testzip() is None, "archive integrity")
        require({n: archive.read(n) for n in archive.namelist()} == payload, "archive contents")
    print("Verified", target.relative_to(ROOT))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package", action="store_true", help="also write a skill-only ZIP in dist")
    args = parser.parse_args()
    checked = check()
    if args.package:
        package(checked)
