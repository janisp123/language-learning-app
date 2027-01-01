"""Review current authored choices, optional historical comparisons and reading gaps.

Run from the repository root. No web access, playback or learner state.
"""
import argparse
import csv
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

from build_browser import load_sentences
from active_courses import ACTIVE_COURSES,project_active
from daily_sentences import project_daily
from content_loader import load_content, require, unique_object
from focused_loader import load_focused_content

ROOT = Path(__file__).resolve().parents[1]
GUIDED_DIRECTIONS = ("lv-ru", "ru-en", "en-ja")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_object)


def normalize(text):
    """Compare written forms up to spacing, punctuation, case and composition."""
    return " ".join(re.sub(r"[^\w]+", " ", unicodedata.normalize("NFC", text).casefold()).split())


def project(course, focused):
    bank = {p["id"]: p for p in course["phrases"] + focused["extensions"]}
    rows = []
    for direction in course["directions"]:
        source, target = direction.split("-")
        courses = {name: data["blocks"] for name, data in focused["courses"].items()}
        courses["full"] = course["lessons"]
        for preset, lessons in courses.items():
            for lesson in lessons:
                for q in lesson["prompts"]:
                    if preset == "full":
                        key, others = q["correctAnswerId"], q["distractorIds"]
                    else:
                        key = q.get("conceptId") or q["conceptByDirection"][direction]
                        others = q.get("distractorIds") or q["distractorIdsByDirection"][direction]
                    choices = [[i, bank[i][target]] for i in [key, *others]]
                    rows.append([direction, preset, lesson["id"], q["id"], bank[key][source], choices])
    return bank, rows


def indexes(rows):
    by_key, cues, usage = {}, defaultdict(lambda: defaultdict(set)), defaultdict(Counter)
    for direction, preset, lesson, question, prompt, choices in rows:
        key = direction, preset, question
        require(key not in by_key, f"duplicate row {key}")
        by_key[key] = (lesson, prompt, choices)
        for concept, _ in choices:
            usage[direction][concept] += 1
        cues[direction, normalize(prompt)][normalize(choices[0][1])].add(choices[0][0])
    competing = []
    for (direction, preset, question), (_, prompt, choices) in by_key.items():
        answers = cues[direction, normalize(prompt)]
        for other, label in choices[1:]:
            if normalize(label) in answers:
                competing.append([direction, preset, question, prompt, choices[0], [other, label]])
    repeated = [[direction, cue, sorted({x for ids in answers.values() for x in ids})]
                for (direction, cue), answers in sorted(cues.items()) if len(answers) > 1]
    return by_key, usage, repeated, competing


def check_audio(bank,required=None):
    manifests = [read(ROOT/"content/audio/manifest.json"), read(ROOT/"content/focused/audio.json")] if required is None else [read(ROOT/"content/basic100/audio.json"),read(ROOT/"content/basic100/extra-audio.json")]
    files = set()
    for lang in required if required is not None else ("lv", "ru", "en", "ja"):
        clips = {i: c for m in manifests for i, c in m["clips"][lang].items()}
        require(sum(len(m["clips"][lang]) for m in manifests) == len(clips), f"{lang}: duplicate audio ID")
        ids=required[lang] if required is not None else set(bank)
        require(ids<=set(clips), f"{lang}: audio coverage")
        if required is None:require(set(clips)==ids,f"{lang}: archive coverage")
        for key in ids:
            clip=clips[key]
            require(clip["text"] == bank[key][lang], f"{lang}/{key}: audio text mismatch")
            files.add(clip["file"])
    return {"textBindings": sum(map(len,required.values())) if required is not None else len(bank)*4, "distinctPaths": len(files)}


def compare_prior(prior, by_key, bank):
    """Compare every ID and spelling, expanding #43's shared rows for both presets."""
    changes, seen = [], set()
    for direction in sorted({key[0] for key in by_key}):
        with (prior/(direction+".csv")).open(encoding="utf-8", newline="") as src:
            for old in csv.DictReader(src):
                choices = [[old[k+"ID"], old[k]] for k in ("correct", "wrong1", "wrong2", "wrong3")]
                require(old["direction"] == direction and old["concept"] == choices[0][0], "invalid reference row")
                for preset in old["courses"].split():
                    key = direction, preset, old["question"]
                    require(key not in seen and key in by_key, f"unexpected prior row {key}")
                    seen.add(key)
                    lesson, prompt, current = by_key[key]
                    require(lesson == old["lesson"], f"moved question {key}")
                    if (old["prompt"], choices) != (prompt, current):
                        changes.append([*key, old["prompt"], prompt, choices, current])
    require(seen == set(by_key), "prior coverage differs")
    with (prior/"concepts.csv").open(encoding="utf-8", newline="") as src:
        old_bank = {entry["id"]: entry for entry in csv.DictReader(src)}
    require(set(old_bank) == set(bank), "prior catalog differs")
    forms = [[key, lang, old_bank[key][lang], current[lang]] for key, current in bank.items()
             for lang in ("lv", "ru", "en", "ja") if current[lang] != old_bank[key][lang]]
    return {"editedForms": forms, "changedPresentations": changes}


def compare_readings(readings, bank, usage):
    result = {}
    for direction in GUIDED_DIRECTIONS:
        guides = {}
        modules = 0
        for file in sorted((readings/direction).glob("*.json")):
            modules += 1
            module = read(file)
            require(module["direction"] == direction and module["blockId"] == file.stem, f"wrong module {file}")
            for key, entry in module["entries"].items():
                require(key not in guides and key in bank, f"unexpected guide {key}")
                require("".join(s["text"] for s in entry["segments"]) == entry["text"], f"bad segments {key}")
                guides[key] = entry["text"]
        require(guides, f"missing {direction} modules")
        target = direction.split("-")[1]
        stale, missing = {}, {}
        for key, occurrences in sorted(usage[direction].items()):
            current = bank[key][target]
            if key not in guides:
                missing[key] = [current, occurrences]
            elif guides[key] != current:
                stale[key] = [guides[key], current, occurrences]
        result[direction] = {"modules": modules, "existing": len(guides), "required": len(usage[direction]),
                             "stale": stale, "missing": missing}
    return result


def audit(prior=None, readings=None, *, include_rows=False, archive_review=False):
    course, _ = load_content(ROOT)
    focused = load_focused_content(ROOT, course)
    speaking = load_sentences(ROOT, focused)
    bank, rows = project(course, focused)
    required=None
    if not archive_review:
        require(prior is None and readings is None,'historical comparison requires explicit --archive-review')
        active,pack,required=project_active(course,focused)
        bank,rows=project(active,pack)
        rows=[row for row in rows if row[0] in ACTIVE_COURSES and row[1] in ("basic","extras")]
        speaking=project_daily(ROOT,speaking)
    by_key, usage, repeated, competing = indexes(rows)
    summary = {
        "catalog": len(bank), "questions": len({k[2] for k in by_key}),
        "directions": course["directions"] if archive_review else list(ACTIVE_COURSES), "presentations": len(rows),
        "optionBindings": sum(sum(counter.values()) for counter in usage.values()),
        "audio": check_audio(bank,required),
        "unused": sorted(set(bank).difference(*usage.values())),
        "multipleAnswersAcrossQuestions": repeated, "competingInSameQuestion": competing,
        "speaking": {pair: {"preset": p["audience"], "units": len(p["units"]),
                            "lines": sum(len(u["items"]) for u in p["units"]),
                            "readings": sum(len(i) >= 4 for u in p["units"] for i in u["items"])}
                     for pair, p in speaking.items()},
    }
    if prior:
        summary["prior"] = compare_prior(prior, by_key, bank)
    if readings:
        summary["guides"] = compare_readings(readings, bank, usage)
    if include_rows:
        summary["rows"] = rows
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prior", type=Path, help="directory with the earlier seven direction CSVs and concepts.csv")
    parser.add_argument("--readings", type=Path, help="content/readings directory from the earlier guide review")
    parser.add_argument("--rows", action="store_true", help="include all course, question and choice bindings")
    parser.add_argument('--archive-review',action='store_true',help='Explicit historical read-only regression; not ongoing maintenance')
    options = parser.parse_args()
    print(json.dumps(audit(options.prior, options.readings, include_rows=options.rows,archive_review=options.archive_review), ensure_ascii=False))
