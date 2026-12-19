"""Shared per-section glossary: one wording per section, applied where the term is shown."""

import asyncio
import json
from pathlib import Path

from curriculum import COURSE, SECTION_GLOSSARY, term_keys

SECTIONS = {"mechanics", "thermal", "electricity", "optics", "quantum", "nucleus"}


def section_text(section, slug, key):
    for block in COURSE[slug]["lesson"]["blocks"]:
        if key in (block.get("glossary") or {}):
            return block["glossary"][key]
    raise AssertionError(f"{slug}: нет блока со словарной статьёй {key}")


def test_every_section_file_is_shaped_like_a_dictionary():
    assert set(SECTION_GLOSSARY) <= SECTIONS
    assert {"mechanics", "electricity", "thermal"} <= set(SECTION_GLOSSARY)
    for section, entries in SECTION_GLOSSARY.items():
        assert entries, section
        for key, definition in entries.items():
            assert key == key.strip().lower(), (section, key)
            assert definition.strip(), (section, key)


def test_each_shared_key_is_used_by_a_lesson_of_its_section():
    for section, entries in SECTION_GLOSSARY.items():
        used = set()
        for row in COURSE.values():
            if row["lesson"]["section"] != section:
                continue
            for block in row["lesson"]["blocks"]:
                used |= term_keys(block)
        assert set(entries) <= used, (section, sorted(set(entries) - used))


def test_shared_wording_wins_inside_every_block_that_mentions_the_key():
    for slug, row in COURSE.items():
        shared = SECTION_GLOSSARY.get(row["lesson"]["section"]) or {}
        for index, block in enumerate(row["lesson"]["blocks"]):
            for key in term_keys(block) & set(shared):
                assert (block.get("glossary") or {}).get(key) == shared[key], (slug, index, key)


def test_same_key_keeps_a_meaning_per_section():
    mechanics = section_text("mechanics", "ravnovesie-i-prostye-mehanizmy", "кпд")
    thermal = section_text("thermal", "pervyj-zakon-i-teplovye-dvigateli", "кпд")
    assert mechanics != thermal
    assert mechanics == SECTION_GLOSSARY["mechanics"]["кпд"]
    assert thermal == SECTION_GLOSSARY["thermal"]["кпд"]


def test_shared_keys_stay_out_of_blocks_without_the_term():
    for slug, row in COURSE.items():
        shared = SECTION_GLOSSARY.get(row["lesson"]["section"]) or {}
        for block in row["lesson"]["blocks"]:
            for key in set(shared) - term_keys(block):
                assert key not in (block.get("glossary") or {}), (slug, key)


def test_lessons_keep_no_definitions_of_their_own():
    root = Path(__file__).resolve().parents[1] / "curriculum"
    for path in sorted(root.rglob("*.json")):
        lesson = json.loads(path.read_text(encoding="utf-8"))["lesson"]
        for index, block in enumerate(lesson["blocks"]):
            assert "glossary" not in block, f"{path.relative_to(root)}: lesson.blocks[{index}] has a glossary"


def test_every_marker_in_the_course_resolves_to_a_definition():
    missing = []
    for slug, row in COURSE.items():
        for index, block in enumerate(row["lesson"]["blocks"]):
            glossary = {key.strip().lower(): value for key, value in (block.get("glossary") or {}).items()}
            for key in term_keys(block):
                if key not in glossary:
                    missing.append(f"{slug}#{index}:{key}")
    assert not missing, missing

def test_quiz_and_tasks_use_the_section_wording():
    for slug, row in COURSE.items():
        shared = SECTION_GLOSSARY[row["lesson"]["section"]]
        for item in [*row["quiz"], *row["tasks"]]:
            for key in term_keys(item):
                assert (item.get("glossary") or {}).get(key) == shared[key], (slug, item["id"], key)


def test_lesson_and_trainer_payloads_ship_the_definitions():
    from server import get_lesson, get_trainer
    slug = next(slug for slug, row in COURSE.items()
                if any(item.get("glossary") for item in row["quiz"])
                and any(item.get("glossary") for item in row["tasks"]))
    lesson = asyncio.run(get_lesson(slug))
    trainer = asyncio.run(get_trainer(slug))
    for payload, source in ((lesson["quiz"], COURSE[slug]["quiz"]), (trainer["tasks"], COURSE[slug]["tasks"])):
        assert [item.get("glossary") for item in payload] == [item.get("glossary") for item in source]
    assert any(item.get("glossary") for item in lesson["quiz"])
    assert any(item.get("glossary") for item in trainer["tasks"])


def test_feedback_after_a_check_keeps_the_definitions():
    from server import CheckIn, TRAINER_ASSESSMENTS, check_task
    slug, task = next((slug, item) for slug, row in COURSE.items() for item in row["tasks"] if item.get("glossary"))
    result = asyncio.run(check_task(CheckIn(id=task["id"], answer=None,
                                            revision=TRAINER_ASSESSMENTS[slug].revision)))
    assert result["glossary"] == task["glossary"]
