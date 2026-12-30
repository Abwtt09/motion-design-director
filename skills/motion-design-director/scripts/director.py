"""Create, validate and revise local motion plans. Python 3.10+, standard library."""
import argparse
import csv
import json
import re
import shutil
import sys
from copy import deepcopy
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAYOUTS = {"mail", "question", "route", "desk", "ledger", "orbit", "receipt", "seal",
           "puck", "section", "focus", "pair", "steps", "pin", "price", "detail", "action"}


# A sparse set of noise-only one-shots. No clocks, loops or uploaded audio.
EFFECTS = {
    "synth:contact": ("settle", .24, "damped impact"),
    "synth:click": ("settle", .05, "short dry switch"),
    "synth:paper": ("settle", .16, "paper friction"),
    "synth:air": ("start", .28, "single air pass"),
}


def event_frame(scene, event):
    return scene["motion"][{"settle": "settleFrame", "start": "startFrame"}[event]]


def check_audio(row):
    require(not any(k.lower() in {"music", "bgm", "soundtrack", "musictracks"}
                    for k in row), "Remove music tracks, including muted tracks")


def require(test, message):
    if not test:
        raise ValueError(message)


def integer(x):
    return type(x) is int


def nearest(seconds, rate):
    v = Fraction(str(seconds)) * Fraction(rate)
    require(v >= 0, "negative time")
    return int(v + Fraction(1, 2))


def rate(plan):
    f = plan["fps"]
    require(all(integer(f[k]) and f[k] > 0 for k in ("num", "den")), "fps")
    return Fraction(f["num"], f["den"])


def assemble(lengths, overlaps):
    require(len(lengths) == len(overlaps) + 1 and all(integer(n) and n > 0 for n in lengths), "clips")
    require(all(integer(n) and 0 <= n < min(lengths[i:i+2]) for i, n in enumerate(overlaps)), "overlap")
    return sum(lengths) - sum(overlaps)


def cue_samples(frame, fps, transient, trim, sr=48000):
    target = nearest(Fraction(frame) / fps, sr)
    attack, cut = nearest(transient, sr), nearest(trim, sr)
    require(cut <= attack, "trim cuts attack")
    return max(0, target - attack + cut), max(cut, attack - target)


def option(key, layout, label, reason):
    return dict(id=key, layout=layout, label=label, reason=reason, assetIds=["vector"], factIds=[])


def scene(n, a, b, stress, script, keyword, intent, proof, options, recipe, *, anchor="hero", source="estimated"):
    options[0]["recommended"] = True
    return dict(beatId=f"b-{n:02}", shotId=f"s-{n:02}", range=dict(inFrame=a, outFrameExclusive=b),
                timing=dict(source=source, stressFrame=stress), script=script, keyword=keyword, intent=intent,
                proof=proof, anchor=anchor, selectedOptionId=options[0]["id"], options=options,
                locked=dict(visual=False, timing=False, copy=False), notes="", assetIds=["vector"],
                factIds=[], cueIds=[], motion=dict(recipeId=recipe, startFrame=max(a, stress-18),
                                                   settleFrame=stress, holdUntilExclusive=b, zoom=0))


def base(key, title, kind, length, owner=""):
    return dict(schemaVersion=1, projectId=key, title=title, revision=1, width=1080, height=1920,
                fps=dict(num=30, den=1), durationFrames=length, language="ar", kind=kind,
                brand=dict(projectId=key, owner=owner, colors=[], logo="", contact="", cta="", font=""),
                design=dict(font="Arial", status="provisional", ink="#102D38", paper="#ECF6F4", accent="#2056DE"),
                assets=[dict(id="vector", label="رسم محلي · Local drawing", status="generated")],
                facts=[], timingSources=["estimated", "authored", "recorded"], scenes=[], cues=[])


def fact(key, value, source="synthetic example"):
    return dict(id=key, value=value, status="illustrative", source=source)


def demo(which="ui"):
    if which == "product":
        p = base("latch", "نقطة التماس", "product", 240)
        p["design"].update(paper="#F4E9D9", ink="#302720", accent="#CD4B24")
        s = scene(1, 0, 240, 126, "لحظة التلامس", "التماس", "contact",
                  "تلتقي الحافتان قبل أن تضيء الإشارة", [
                      option("lid-front", "puck", "الواجهة", "تظهر كتلة الغطاء وموضع التلامس معًا"),
                      option("lid-detail", "section", "تفصيل الحافة", "تكبير الحافة يجعل المسافة أوضح")],
                  "product.contact", source="authored")
        s["motion"].update(startFrame=40)
        s["cueIds"] = ["impact"]
        p["scenes"] = [s]
        p["cues"] = [dict(cueId="impact", beatId=s["beatId"], eventId="settle", source="synth:contact",
                           license="original test synthesis", attribution="self", handoff="recipe included",
                           bus="fx", gain=-12, envelope="instant attack, exponential decay", eventFrame=126,
                           transientOffset=0.08, trim=0, tail=0.24, ducking="no voice", review="pending")]
        return p
    p = base("masar", "مَسار التجريبي", "ui", 270)
    p["facts"] = [fact("ticket", "AX-204"), fact("result", "أُسند للموظف")]
    p["brand"]["cta"] = "شوف التجربة"
    p["scenes"] = [
        scene(1, 0, 60, 18, "وصل طلب", "وصل", "arrival", "يخرج الطلب برقمه من الوارد", [
            option("in-mail", "mail", "كشف الوارد", "يظهر الرقم مبكرًا ويبقى مرجعًا للحركة"),
            option("in-question", "question", "وين يروح؟", "يبدأ السؤال قبل ظهور الوجهة")], "ui.overlap"),
        scene(2, 60, 180, 102, "يتحوّل للموظف", "للموظف", "assignment", "رقم الطلب ثابت بينما يتغيّر المسؤول", [
            option("assign-route", "route", "مسار التسليم", "نتتبّع الطلب من الوارد إلى الموظف"),
            option("assign-desk", "desk", "مكتب الموظف", "يدخل الطلب في جيب الموظف ويثبت رقمه"),
            option("assign-ledger", "ledger", "سجلّ الحالة", "يبقى الطلب ثابتًا ويُختم السجل عند الإسناد"),
            option("assign-orbit", "orbit", "حلقة العهدة", "تربط الحلقة صاحب الطلب الجديد برقم الطلب")], "ui.transfer"),
        scene(3, 180, 270, 195, "شوف التجربة", "التجربة", "result", "نرى إثبات الإسناد ثم إجراءً واحدًا", [
            option("out-receipt", "receipt", "إيصال الإسناد", "تظل النتيجة ظاهرة أثناء قراءة الدعوة"),
            option("out-seal", "seal", "ختم التأكيد", "يختصر الختم نتيجة العملية")], "type.reveal")]
    for s in p["scenes"]:
        s.update(anchor="ticket", factIds=["ticket", "result"])
    return p


def outline(text, key="story", seconds=9, owner=""):
    """A rough cut from user-delimited beats. No claim or footage inference."""
    lines = [x.strip() for x in re.split(r"[\n|]+|[،,]?\s+ثم\s+", text.strip()) if x.strip()]
    require(lines and seconds >= len(lines), "Allow at least one second per clause.")
    p = base(key, key, "story", nearest(seconds, 30), owner)
    a = 0
    for i, line in enumerate(lines, 1):
        b = nearest(Fraction(i * seconds, len(lines)), 30)
        intent, layout, proof = "focus", "focus", "ثبّت الدليل وأبرز عبارة واحدة"
        if re.search("قارن|مقارنة|compare|versus", line, re.I):
            intent, layout, proof = "comparison", "pair", "نفس المقياس لطرفي المقارنة"
        elif re.search("تحو|إسناد|يتحول|transfer|assigned", line, re.I):
            intent, layout, proof = "assignment", "route", "حافظ على معرّف العنصر عند تبدّل وجهته"
        elif re.search("وصل|arriv", line, re.I):
            intent, layout, proof = "arrival", "mail", "حدّد العنصر عند وصوله"
        elif re.search("موقع|location", line, re.I):
            intent, layout, proof = "location", "pin", "تُحجب الخريطة حتى توثيق الموقع وحقوقه"
        elif re.search("خطوة|step", line, re.I):
            intent, layout, proof = "step", "steps", "ثبّت ترقيم الفصل عند تبدّل الخطوة"
        elif re.search("السعر|price|مساحة", line, re.I):
            intent, layout, proof = "value", "price", "أظهر القيمة ووحدتها بعد التوثيق"
        opts = [option(f"idea-{i}", layout, intent, proof)]
        if layout == "route":
            opts.append(option(f"desk-{i}", "desk", "التسليم", "غيّر موضع العهدة"))
        s = scene(i, a, b, a + min(18, (b-a)//2), line, line.split()[-1], intent, proof, opts, "rough."+layout)
        if intent in {"arrival", "assignment"}:
            s.update(anchor="ticket", factIds=["ticket"])
            if not p["facts"]:
                p["facts"].append(fact("ticket", "AX-204"))
        p["scenes"].append(s)
        a = b
    return p


def exercise(key):
    if key == "software":
        p = demo()
        p["planningOnly"] = True
        return p
    if key == "land":
        p = outline("Approximate location|600 m² · residential land|90,000|Request details", key, 15, "Ridge Demo")
        p["facts"] = [fact("area", "600 m²", "brief A"), fact("asking", "90,000", "brief A"),
                      fact("unit", "150", "asking / area, same currency")]
        p["scenes"][1]["factIds"] = ["area"]
        p["scenes"][2]["factIds"] = ["asking", "unit"]
        p["brand"]["cta"] = "Request details"
        p["constraint"] = "Licensed approximate pin pending relink. No survey or entitlement."
    else:
        require(key in ("object", "new-owner"), "Unknown example")
        same = key == "object"
        profile = (ROOT / "brands/studio-parcel-nine.md").read_text(encoding="utf8") if same else ""
        owner = profile.split(" ·")[0][2:] if same else "Other owner"
        p = outline("Lid detail|Match on recorded contact|"+("Discover the collection" if same else "Wide hold"),
                    key, 12, owner)
        p["constraint"] = "Contact time unknown until real footage. Match edge on contact, practical sound, no VO."
        p["contactFrame"] = None
        if same:
            p["brand"].update(colors=re.findall(r"#[a-fA-F0-9]{6}", profile), cta="Discover the collection",
                              light="high camera left")
            p["design"].update(zip(("ink", "paper", "accent"), p["brand"]["colors"]))
        p["scenes"][0]["options"][0]["layout"] = "detail"
    p.update(language="en", planningOnly=True)
    return p


def selected(scene):
    return next((o for o in scene["options"] if o["id"] == scene["selectedOptionId"]), None)


def indexed(rows, key):
    require(isinstance(rows, list), key)
    out = {}
    for item in rows:
        value = item[key]
        require(isinstance(value, str) and re.fullmatch(r"[a-zA-Z0-9._-]{1,96}", value)
                and value not in out, f"Duplicate or invalid {key} {value}")
        out[value] = item
    return out


def validate(p, directory=None):
    check_audio(p)
    require(type(p["schemaVersion"]) is int and p["schemaVersion"] == 1, "Update schemaVersion")
    require(p["projectId"] == p["brand"]["projectId"] and p["projectId"], "Foreign brand or project")
    require(isinstance(p["scenes"], list) and p["scenes"], "Add scenes")
    require(all(k in p["brand"] for k in ("owner","colors","logo","font","contact","cta")), "Incomplete brand record")
    require(isinstance(p["projectId"], str) and isinstance(p["title"], str), "title or ID")
    require(integer(p["revision"]) and p["revision"] > 0, "revision")
    require(p["language"] in ("ar", "en") and p["kind"] in ("story", "ui", "product"), "language or kind")
    require(all(integer(p[k]) and 0 < p[k] <= 8192 for k in ("width", "height")), "frame size")
    require(integer(p["durationFrames"]) and 1 <= rate(p) <= 240, "clock")
    require(p["design"]["font"] in ("Arial", "Dubai", "Tahoma", "Segoe UI"), "Use an Arabic-capable supported font")
    require(all(re.fullmatch("#[0-9a-fA-F]{6}", p["design"][k]) for k in ("paper", "ink", "accent")), "palette")
    assets, facts = indexed(p["assets"], "id"), indexed(p["facts"], "id")
    for asset in assets.values():
        check_audio(asset)
        require(all(str(asset.get(k, "")).lower() not in {"music", "bgm", "soundtrack"}
                    for k in ("type", "kind", "bus")), "Remove music assets")
        st = asset["status"]
        require(st in ("generated", "missing", "linked"), asset["id"])
        if st == "linked":
            path = Path(asset["path"])
            require(directory and not path.is_absolute() and not path.drive and ".." not in path.parts
                    and "\\" not in asset["path"] and ":" not in asset["path"]
                    and (directory/path).resolve().is_relative_to(directory.resolve())
                    and (directory/path).is_file(), f"Relink {asset['id']} inside project")
    for item in facts.values():
        require(isinstance(item["value"], (str, int, float)) and item["source"] and item["status"] in ("illustrative", "verified", "unresolved"), item["id"])
    scenes = indexed(p["scenes"], "beatId")
    cues = indexed(p["cues"], "cueId")
    indexed([o for s in scenes.values() for o in s["options"]], "id")
    end = 0
    linked = []
    for bid, s in scenes.items():
        check_audio(s)
        a, b = s["range"]["inFrame"], s["range"]["outFrameExclusive"]
        require(integer(a) and integer(b) and end == a < b, bid+" repair timeline boundary")
        end = b
        require(all(isinstance(s[k], str) for k in ("notes", "script", "keyword", "proof", "anchor", "shotId", "intent"))
                and s["shotId"] and s["script"].strip(), bid+" copy")
        require(all(type(s["locked"][k]) is bool for k in ("visual", "copy", "timing")), bid+" invalid lock")
        m = s["motion"]
        x, y, z = (m[k] for k in ("startFrame", "settleFrame", "holdUntilExclusive"))
        t = s["timing"]
        require(all(integer(v) for v in (x, y, z, t["stressFrame"])) and a <= x <= y < z <= b
                and a <= t["stressFrame"] < b and t["source"] in ("recorded", "estimated", "authored") and t["source"] in p["timingSources"]
                and 0 <= m["zoom"] <= .08, bid+" retime motion")
        require(1 <= len(s["options"]) <= 4 and selected(s), bid+" select a valid option")
        for o in s["options"]:
            require(isinstance(o["reason"], str) and isinstance(o["label"], str) and o["layout"] in LAYOUTS and all(k in assets for k in o["assetIds"])
                    and all(k in facts for k in o["factIds"]), bid+" invalid layout or link")
        for obj in (s, selected(s)):
            require(all(k in assets and assets[k]["status"] != "missing" for k in obj["assetIds"]), bid+" relink asset")
            require(all(k in facts and facts[k]["status"] != "unresolved" for k in obj["factIds"]), bid+" verify fact")
        for key in s["cueIds"]:
            c = cues[key]
            check_audio(c)
            require(isinstance(c["source"], str) and c["source"] in EFFECTS and c["bus"] == "fx",
                    bid+" use an approved FX cue")
            event = EFFECTS[c["source"]][0]
            require(all(c[k] for k in ("license","attribution","handoff","envelope","ducking","review"))
                    and all(type(c[k]) in (int, float) for k in ("tail","gain","transientOffset","trim"))
                    and 0 <= c["trim"] <= c["transientOffset"] and 0 < c["tail"] <= 10
                    and c["beatId"] == bid and c["eventId"] == event and integer(c["eventFrame"])
                    and c["eventFrame"] == event_frame(s, event)
                    and -60 <= c["gain"] <= 0, bid+" resync cue")
            available = nearest(Fraction(p["durationFrames"])/rate(p),48000) - nearest(Fraction(c["eventFrame"])/rate(p),48000)
            require(0 < nearest(c["tail"],48000) <= available, bid+" cue tail exceeds timeline")
            cue_samples(y, rate(p), c["transientOffset"], c["trim"])
            linked.append(key)
    require(sorted(linked) == sorted(cues) and scenes and end == p["durationFrames"], "cue links or duration")
    return p


def revise(plan, bid, *, length=None, entry=None, zoom=None, choice=None, copy=None,
           hold=False, sfx=None, gain=None):
    p = deepcopy(plan)
    edits = []
    scenes = indexed(p["scenes"], "beatId")
    s = scenes[bid]

    def change(row, k, value, label):
        if row[k] != value:
            edits.append(dict(beatId=bid, property=label+"."+k, before=row[k], after=value))
            row[k] = value

    a, b = (s["range"]["inFrame"], s["range"]["outFrameExclusive"])
    if length is not None and length != b-a:
        require(integer(length) and length > 0, bid+" expected positive length")
        delta = length - (b-a)
        for r in scenes.values():
            if r["range"]["inFrame"] < a:
                continue
            bid = r["beatId"]
            require(not r["locked"]["timing"] and r["timing"]["source"] != "recorded",
                    bid+" locked or recorded. Keep duration or conform manually.")
            def move(v):
                return a+nearest(Fraction(v-a, b-a), length) if r is s else v+delta
            for label, keys in [("range", ["inFrame", "outFrameExclusive"]), ("timing", ["stressFrame"]),
                                ("motion", ["startFrame", "settleFrame", "holdUntilExclusive"])]:
                for k in keys:
                    change(r[label], k, move(r[label][k]), label)
            for c in p["cues"]:
                if c["beatId"] == bid:
                    change(c, "eventFrame", event_frame(r,c["eventId"]), c["cueId"])
        change(p, "durationFrames", p["durationFrames"]+delta, "timeline")
    bid = s["beatId"]
    locks = s["locked"]
    if choice is not None or zoom is not None or entry is not None or hold:
        require(not locks["visual"], bid+" unlock visual first")
    if copy is not None:
        require(not locks["copy"], bid+" unlock copy first")
        change(s, "script", copy, "text")
    if entry is not None:
        require(not locks["timing"] and s["timing"]["source"] != "recorded" and integer(entry) and entry >= 0,
                bid+" check entry duration and timing lock")
        change(s["motion"], "startFrame", s["motion"]["settleFrame"]-entry, "motion")
        for c in p["cues"]:
            if c["beatId"] == bid and c["eventId"] == "start":
                change(c, "eventFrame", s["motion"]["startFrame"], c["cueId"])
    if zoom is not None:
        change(s["motion"], "zoom", zoom, "camera")
    if hold:
        s["motion"].setdefault("holdTitle", False)
        change(s["motion"], "holdTitle", True, "title")
    if choice is not None:
        change(s, "selectedOptionId", choice, "design")
    if sfx is not None or gain is not None:
        require(not locks["timing"] and s["timing"]["source"] != "recorded", bid+" locked or recorded cue")
        current = [c for c in p["cues"] if c["beatId"] == bid]
        require(len(current) <= 1, "Preserve layered cues. Edit individual entries in JSON.")
        prev = current[0] if current else None
        source = ("synth:"+sfx if sfx else prev["source"] if prev else None)
        require(source in EFFECTS or sfx == "none", "Choose a sound effect first")
        require(gain is None or (sfx != "none" and -60 <= gain <= 0), "FX gain must be -60 to 0 dB")
        if sfx == "none":
            nxt = []
        elif prev and prev["source"] == source:
            nxt = [dict(prev, gain=prev["gain"] if gain is None else gain)]
        else:
            event, tail, envelope = EFFECTS[source]
            cid = prev["cueId"] if prev else "fx-"+bid[:80]
            if not prev:
                used = {c["cueId"] for c in p["cues"]}
                for n in range(1, len(used)+2):
                    if cid not in used:
                        break
                    cid = "fx-"+bid[:80]+"-"+str(n)
            nxt = [dict(cueId=cid, beatId=bid, eventId=event, source=source,
                        license="original noise synthesis", attribution="self", handoff="recipe included",
                        bus="fx", gain=gain if gain is not None else prev["gain"] if prev else -12,
                        envelope=envelope, eventFrame=event_frame(s,event), transientOffset=0,
                        trim=0, tail=tail, ducking="check against speech", review="pending")]
        if current != nxt:
            if nxt:
                nxt[0]["review"]="pending"
            edits.append(dict(beatId=bid, property="fx", before=current, after=nxt))
            p["cues"] = [c for c in p["cues"] if c["beatId"] != bid]+nxt
            s["cueIds"] = [c["cueId"] for c in nxt]
    if edits:
        p["revision"] += 1
        p.setdefault("history", []).append(dict(revision=p["revision"], changes=edits))
    return p


def encode(data):
    return json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False)


def save(directory, p):
    directory = directory.resolve()
    require(not directory.is_relative_to(ROOT), "Choose a project folder outside the skill")
    validate(p, directory)
    directory.mkdir(exist_ok=False, parents=True)
    (directory/"plan.json").write_text(encode(p)+"\n", encoding="utf8")
    for item in (ROOT/"studio").iterdir():
        if item.is_file() and item.suffix in {".js", ".css", ".html"} and item.name != "hyperframes.html":
            shutil.copyfile(item, directory/item.name)
    (directory/"project.js").write_text("window.INITIAL_PLAN = JSON.parse("+json.dumps(encode(p)).replace("<", "\\u003c")+");\n", encoding="utf8")
    with (directory/"cues.csv").open("w", newline="", encoding="utf-8-sig") as f:
        keys = "cueId beatId eventId source license attribution handoff bus gain envelope eventFrame transientOffset trim tail ducking review startSample trimSamples".split()
        writer = csv.DictWriter(f, fieldnames=keys, extrasaction="ignore")
        writer.writeheader()
        for c in p["cues"]:
            start, cut = cue_samples(c["eventFrame"], rate(p), c["transientOffset"], c["trim"])
            row = {k: ("'"+v if isinstance(v, str) and v.lstrip().startswith(("=", "+", "-", "@")) else v)
                   for k, v in c.items()}
            writer.writerow(dict(row, startSample=start, trimSamples=cut))
    print(directory/"index.html")


def load(path):
    def invalid(token):
        raise ValueError(f"Non-finite input {token}")
    return validate(json.loads(path.read_text(encoding="utf-8-sig"), parse_constant=invalid), path.resolve().parent)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="cmd", required=True)
    for name in ("new", "validate", "edit"):
        cmd = sub.add_parser(name)
        if name != "new":
            cmd.add_argument("plan", type=Path)
        if name != "validate":
            cmd.add_argument("out", type=Path)
        if name == "new":
            group = cmd.add_mutually_exclusive_group()
            group.add_argument("--demo", choices=["ui", "product"], default="ui")
            group.add_argument("--script", type=Path, help="UTF-8 clauses separated by newlines")
            group.add_argument("--from-plan", type=Path)
            group.add_argument("--exercise", choices=["land", "software", "object", "new-owner"])
            cmd.add_argument("--seconds", type=int, default=9)
            cmd.add_argument("--id", default="story")
        if name == "edit":
            cmd.add_argument("--beat", required=True)
            cmd.add_argument("--choice")
            cmd.add_argument("--entry", type=int)
            cmd.add_argument("--length", type=int)
            cmd.add_argument("--zoom", type=float)
            cmd.add_argument("--hold-title", action="store_true")
            cmd.add_argument("--copy")
            cmd.add_argument("--sfx", choices=["none", *(k.split(":")[1] for k in EFFECTS)])
            cmd.add_argument("--gain", type=float, help="One-shot gain, -60 to 0 dB")
    args = parser.parse_args()
    if args.cmd == "validate":
        p = load(args.plan)
        print("Valid", p["projectId"], p["revision"], p["durationFrames"], "frames")
        return
    if args.cmd == "edit":
        p = revise(load(args.plan), args.beat, choice=args.choice, length=args.length, entry=args.entry,
                   zoom=args.zoom, copy=args.copy, hold=args.hold_title, sfx=args.sfx, gain=args.gain)
        print(encode(p.get("history", [])[-1:]))
    elif args.from_plan:
        p = load(args.from_plan)
    elif args.script:
        p = outline(args.script.read_text(encoding="utf-8-sig"), args.id, args.seconds)
    elif args.exercise:
        p = exercise(args.exercise)
        p["planningOnly"] = True
    else:
        p = demo(args.demo)
    save(args.out, p)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, ArithmeticError, AttributeError) as e:
        sys.exit(f"Plan rejected. Check file, ID, fields and locks. {e}")
