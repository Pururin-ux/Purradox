"""Content markup lint: every rule on plain strings, the baseline ratchet, and the repository itself."""

import importlib.util
import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[3]
SCRIPT = ROOT / "scripts" / "full-site" / "lint_content.py"
BASELINE = ROOT / "scripts" / "full-site" / "content-lint-baseline.json"

# The linter lives outside the backend package, so it is loaded by path.
_spec = importlib.util.spec_from_file_location("lint_content", SCRIPT)
lint = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = lint
_spec.loader.exec_module(lint)


def found(text, role=lint.RICH):
    return [(hit.rule, text[hit.start:hit.end]) for hit in lint.lint_field(text, role)]


def errors(text, role=lint.RICH):
    return [pair for pair in found(text, role) if lint.RULE_BY_ID[pair[0]].severity == lint.ERROR]


def test_rules_have_unique_ids_russian_titles_and_a_severity():
    assert len(lint.RULE_BY_ID) == len(lint.RULES)
    for rule in lint.RULES:
        assert rule.severity in (lint.ERROR, lint.WARNING)
        assert rule.title and "\n" not in rule.title
    assert set(lint.ERROR_RULES) == {
        "ratio-slash", "num-fraction", "unicode-index", "greek", "math-sign",
        "plain-equation", "sci-notation", "bare-root", "raw-markup"}


@pytest.mark.parametrize(("text", "expected"), [
    # a ratio of quantities written with a slash
    ("Найди b, затем |b|/a.", ("ratio-slash", "|b|/a")),
    ("Средняя скорость равна (v₁+v₂)/2?", ("ratio-slash", "(v₁+v₂)/2")),
    ("Отношение витков N₁/N₂=10.", ("ratio-slash", "N₁/N₂")),
    ("Дальность L=v₀²sin(2α)/g.", ("ratio-slash", "v₀²sin(2α)/g")),
    ("Отношение $U$/$I$ постоянно.", ("ratio-slash", "$U$/$I$")),
    ("Скорость 5 м/c.", ("ratio-slash", "м/c")),                 # a Latin c in place of the Cyrillic unit
    # a numeric fraction written with a slash
    ("Модуль увеличения равен 36/18 = 2.", ("num-fraction", "36/18")),
    ("Цена деления равна (5 − 2)/6 = 0,5 Н.", ("num-fraction", "(5 − 2)/6")),
    ("Он равнялся 12 В / 12 Ом = 1 А.", ("num-fraction", "12 В / 12 Ом")),
    ("Тело прошло 1/3 пути.", ("num-fraction", "1/3")),
    # a quantity or a number with a Unicode index or power
    ("Знак vₓ задаёт направление.", ("unicode-index", "vₓ")),
    ("Энергия покоя E₀ не зависит от скорости.", ("unicode-index", "E₀")),
    ("После Δmc² раздели джоули.", ("unicode-index", "c²")),
    ("Число периодов — три: 8 = 2³.", ("unicode-index", "2³")),
    # a Greek letter
    ("Брусок на плоскости с углом α к горизонту.", ("greek", "α")),
    ("Скорость волны v=λν.", ("greek", "λν")),
    # a root, a sum or a delta in front of a quantity
    ("Значения различаются в √2 раза.", ("math-sign", "√2")),
    ("У идеального газа ΔU = 0.", ("math-sign", "ΔU")),
    # an equality between symbols
    ("При постоянной скорости x=x₀+vₓt.", ("plain-equation", "x=x₀+vₓt")),
    ("При скольжении Fтр=μN; направление задано.", ("plain-equation", "Fтр=μN")),
    ("Сопротивления нет, g=10 м/с².", ("plain-equation", "g=10")),
    ("Полное отражение при α>αкр.", ("plain-equation", "α>αкр")),
    ("Известно sin α=0,6.", ("plain-equation", "sin α=0,6")),
    ("Тогда $v$ = 5 м/с.", ("plain-equation", "$v$ = 5")),
    # a product with · or ×, a power of ten
    ("Прими c=3·10⁸ м/с.", ("sci-notation", "3·10⁸")),
    ("Заряд электрона 1,6 · 10⁻¹⁹ Кл.", ("sci-notation", "1,6 · 10⁻¹⁹")),
    ("Приставка «милли» означает 10⁻³.", ("sci-notation", "10⁻³")),
    ("Получаем 0,25 × 10 × 0,8 = 2.", ("sci-notation", "0,25 × 10 × 0,8")),
    ("Поток равен 0,02 м² · 0,3 Тл.", ("sci-notation", "0,02 м² · 0,3")),
    # a root over several symbols
    ("Период равен 2π√LC.", ("bare-root", "√LC")),
    ("Скорость равна √2gh.", ("bare-root", "√2gh")),
    # markup typed where it cannot work
    ("Координата x_0 и число 10^5.", ("raw-markup", "x_0")),
])
def test_mathematics_outside_formulas_is_an_error(text, expected):
    assert expected in errors(text)


@pytest.mark.parametrize("text", [
    # units keep the ordinary slash
    "Скорость 10 м/с, ускорение 10 м/с², плотность 1000 кг/м³, жёсткость 40 Н/м, поле 5 В/м.",
    "Теплоёмкость 4200 Дж/(кг·К), частота 1/с, 300 об/мин, 72 км/ч, масса 1875,613 МэВ/c².",
    "Импульс 5 кг·м/с, постоянная 9 Н·м²/Кл², сопротивление 0,5 Ом·мм²/м, нагрев до 70 °C.",
    # not a fraction
    "Выбери и/или отметь; режим вкл/выкл; 12/05/2026; 2026/27 учебный год; работаем 24/7.",
    "Смотри https://adu.by/images/2026/prog.pdf и файл /art/lesson-hooks/a.webp.",
    "Удельная энергия связи 8 МэВ/нуклон, счётчик показывает 50 имп/мин.",
    # unit powers stay with the Cyrillic unit
    "Площадь 2 м², объём 5 см³, частота 3 с⁻¹, постоянная Авогадро в моль⁻¹, квадраты в (мТл)².",
    # the same mathematics inside a formula
    r"Скорость $\frac{s}{t}$, закон $x=x_0+v_xt$, энергия $E_0=mc^2$, угол $\alpha$, корень $\sqrt{LC}$.",
    r"Заряд $1{,}6\cdot10^{-19}\,\text{Кл}$ и скорость $3\cdot10^8\,\text{м/с}$.",
    # glossary links
    "Термин [[сила|силы]] и [[ускорение]] в тексте.",
    # notation that is not a quantity
    "Изотопы ²³⁵U и ¹²C, уран U-235, вода H₂O и углекислый газ CO₂, ион Na⁺, электрон e⁻.",
    "pV-диаграмма, LC-контур, p–n-переход, полупроводник n-типа, X-лучи, ток AC/DC.",
    "Задание А1 и задание B12; вариант 03; пункт 2).",
    # prose with numbers and Cyrillic abbreviations
    "Температура 20 °C = 293 К, КПД = 40 %, ЭДС = 12 В, всего 3 + 4 = 7 км.",
    "Числа 800 → 400 → 200 → 100; интервал 5–10 с; отношение 1 : 2; погрешность ±0,1 см.",
    "«A — работа газа»",
])
def test_ordinary_text_is_not_flagged(text):
    assert found(text) == []


@pytest.mark.parametrize(("rule", "text"), [
    ("ratio-slash", "Скорость 5 м/с, теплоёмкость 4200 Дж/(кг·К), масса 2,2 МэВ/c²."),
    ("ratio-slash", "Выбери и/или отметь, режим AC/DC."),
    ("num-fraction", "Частота 1/с, учебник 10/11 класса, рис. 3/4, № 5/2, 12/05/2026."),
    ("unicode-index", "Ускорение 10 м/с², объём 5 см³, постоянная в моль⁻¹, вода H₂O, масса в кэВ/c²."),
    ("greek", r"Угол $\alpha$ равен 30°, а слово «атом» идёт от греческого ατομος."),
    ("greek", "Нашли ΔU, Δρ и φ₀."),                             # counted by math-sign and unicode-index
    ("math-sign", r"Корень $\sqrt{2}$, приращение $\Delta U$ и знак √ на калькуляторе."),
    ("plain-equation", r"Закон $x=x_0+v_xt$; температура 20 °C = 293 К; всего 3 + 4 = 7 км; ЭДС = 12 В."),
    ("plain-equation", "Переход A → B, задание А1, pV-диаграмма."),
    ("sci-notation", r"Импульс 5 кг·м/с, постоянная 9 Н·м²/Кл², скорость $3\cdot10^8$ м/с, глава 2 · Механика."),
    ("bare-root", r"Различаются в √2 раза; период $2\pi\sqrt{LC}$; модуль √(81 + 144); корень √x₀."),
    ("raw-markup", r"Формула $x_0=10^5$ в тексте урока и ссылка [[сила|силы]]."),
])
def test_near_misses_do_not_trigger_the_rule(rule, text):
    assert rule not in [name for name, _ in found(text)]


def test_particle_names_are_a_warning_not_an_error():
    text = "α-частица, β⁻-распад и γ-излучение."
    assert errors(text) == []
    assert found(text) == [("particle-greek", "α"), ("particle-greek", "β⁻"), ("particle-greek", "γ")]
    assert found("γ", lint.PLAIN) == [("particle-greek", "γ")]
    assert ("greek", "γ") in errors("Коэффициент γ растёт.")


def test_one_expression_is_reported_once_per_symptom():
    assert found("T=2π√LC=2·3,14·10⁻⁴ с") == [
        ("plain-equation", "T=2π√LC=2·3,14·10⁻⁴"), ("greek", "π"), ("bare-root", "√LC"),
        ("math-sign", "√LC"), ("sci-notation", "2·3,14·10⁻⁴")]
    # an index, a delta and a power of ten are not counted again as Greek letters or indices
    assert found("ΔE₀, φ₀ и 10⁻⁶·(3·10⁸)²") == [
        ("math-sign", "ΔE₀"), ("unicode-index", "φ₀"), ("sci-notation", "10⁻⁶·(3·10⁸)²")]


@pytest.mark.parametrize(("tex", "flagged"), [
    (r"T=2\pi\sqrt LC", True),
    ("2π√LC", True),
    (r"T=2\pi\sqrt{LC}", False),
    (r"I=\frac{I_m}{\sqrt2}", False),
    (r"U_m=\sqrt2U", False),
])
def test_bare_root_is_found_in_formulas_too(tex, flagged):
    assert (("bare-root" in [rule for rule, _ in found(tex, lint.TEX)]) is flagged)
    assert (("bare-root" in [rule for rule, _ in found(f"Период ${tex}$.")]) is flagged)


def test_plain_fields_must_not_carry_markup():
    text = r"Из $\frac{1}{b}=\frac{1}{20}$ получается [[фокус]] и \alpha."
    assert found(text, lint.PLAIN) == [
        ("raw-markup", r"$\frac{1}{b}=\frac{1}{20}$"), ("raw-markup", "[["), ("raw-markup", "]]"),
        ("raw-markup", r"\alpha")]
    # the same string is fine where the interface renders markup
    assert errors(text[:text.index(" и ")]) == []
    assert errors("Период равен 0,2π с.", lint.PLAIN) == [("greek", "π")]


def test_answer_units_follow_the_format_the_interface_prints():
    for unit in ("м/с", "10^-27 кг·м/с", "10^14 Гц", "10⁻²² Дж", "кэВ/c²", "дм/с²", "°C"):
        assert found(unit, lint.LABEL) == []
    assert found("м^2", lint.LABEL) == [("raw-markup", "м^2")]
    assert found(r"$\text{м}$", lint.LABEL) == [("raw-markup", r"$\text{м}$")]


@pytest.mark.parametrize(("text", "role", "expected"), [
    ("Прими $g=10$ м/с².", lint.RICH, [("unit-outside", "$g=10$ м/с²")]),
    (r"Получаем $2\cdot10^{15}$ Гц.", lint.RICH, [("unit-outside", r"$2\cdot10^{15}$ Гц")]),
    ("Силы $F_1$ и $F_2$ равны, $Q>0$ при нагреве, $x^2$ В.", lint.RICH, []),
    (r"\dfrac{a}{b}", lint.TEX, [("dfrac", r"\dfrac")]),
    (r"\frac{a}{b}", lint.TEX, []),
    ("I=U/R", lint.TEX, [("math-slash", "U/R")]),
    (r"\omega=2\pi/T,\quad n=\lambda_2/\lambda_1", lint.TEX, [("math-slash", r"2\pi/T"), ("math-slash", r"\lambda_2/\lambda_1")]),
    (r"v=5\,\text{м/с},\quad g=10\,\text{м}/\text{с}^2,\quad v_{A/B},\quad T_{1/2}", lint.TEX, []),
    (r"s=5\ \text{м}", lint.TEX, [("unit-space", r"5\ \text{м}")]),
    (r"s=5\text{м}", lint.TEX, [("unit-space", r"5\text{м}")]),
    (r"M=6\,\text{Н}{\cdot}\text{м}", lint.TEX, []),
    (r"M=6\text{Н}{\cdot}\text{м}", lint.TEX, [("unit-space", r"6\text{Н}")]),
    (r"F=10^{3}\text{Н}", lint.TEX, [("unit-space", r"}\text{Н}")]),
    (r"s=5\,\text{м},\quad a\ \text{и}\ b", lint.TEX, []),
    (r"l=0,5\,\text{м}", lint.TEX, [("decimal-comma", "0,5")]),
    (r"l=0{,}5\,\text{м},\quad m=1,2,\ldots,\quad (3,4)", lint.TEX, []),
    ("x₀+α", lint.TEX, [("unicode-in-math", "₀"), ("unicode-in-math", "α")]),
    (r"x=Acos\omega t", lint.TEX, [("func-name", "cos")]),
    (r"x=A\cos\omega t,\quad F_{tg},\quad \text{const}", lint.TEX, []),
])
def test_conventions_are_warnings(text, role, expected):
    assert found(text, role) == expected
    assert errors(text, role) == []


def test_speed_symbols_are_counted_not_banned():
    assert lint.speed_symbols(r"\upsilon_x=\upsilon_{0x}+a_xt") == (2, 0)
    assert lint.speed_symbols(r"\vec v=\frac{\Delta\vec r}{\Delta t},\quad v_{\text{ср}}") == (0, 2)
    assert found(r"\upsilon=v_0+at", lint.TEX) == []

    def lesson(slug, order, tex):
        return lint.Field(f"curriculum/{slug}.json", slug, order, "formulas", "items[0].tex", lint.TEX, tex)

    mixed = lint.lint_fields([lesson("a", 1, r"\upsilon=at"), lesson("a", 1, "v=at"), lesson("b", 2, "v=at")])
    assert [(finding.rule, finding.file) for finding in mixed] == [
        ("speed-symbol", "curriculum/a.json"), ("speed-symbol", "*")]
    assert lint.lint_fields([lesson("a", 1, "v=at"), lesson("b", 2, "v=at")]) == []


def record(paragraph="Скорость 5 м/с.", **task):
    return {
        "lesson": {"slug": "proba", "order": 1, "title": "Проба", "section": "mechanics",
                   "description": "Короткое описание.", "summary": ["Итог: x=x₀."],
                   "blocks": [{"id": "idea", "kind": "text", "title": "Идея", "paragraphs": [paragraph],
                               "formula": r"v=\frac{s}{t}", "figure": {"kind": "train", "caption": "Угол α."},
                               "audit": {"expression": "1/2", "unit": "10^-3 м"}}]},
        "quiz": [],
        "tasks": [{"id": "proba:t1", "kind": "number", "code": "А1", "part": "A", "lessonBlock": "idea",
                   "text": "Найди путь.", "unit": "м", "answer": 5, "hint": "Подсказка.",
                   "solution": [{"text": "Умножаем.", "tex": r"s=vt=5\,\text{м}"}], **task}],
    }


def places(fields):
    return {(field.item, field.path): field.role for field in fields}


def test_fields_get_the_role_the_interface_gives_them():
    fields = lint.lesson_fields("curriculum/proba.json", record(
        presentation={"text": r"Найди путь $\frac{s}{2}$."}, options=["1/2", "2"],
        review={"choiceNotes": {"1/2": "Половина — это E/2."}},
        solutionFigure={"kind": "plate", "tone": "lilac", "caption": "Подпись.", "study": {"rows": [["$p$", "100 кПа"]]}},
        graph={"alt": "Прямая от 0 до 8 м/с.", "xLabel": "t, с"}, lessonConsultationLabel="Открыть опыт"))
    roles = places(fields)
    assert roles[("lesson", "title")] == lint.PLAIN
    assert roles[("lesson", "description")] == lint.PLAIN        # the catalogue prints it without markup
    assert roles[("lesson", "summary[0]")] == lint.RICH
    assert roles[("idea", "paragraphs[0]")] == lint.RICH
    assert roles[("idea", "formula")] == lint.TEX
    assert roles[("idea", "figure.caption")] == lint.RICH
    assert roles[("proba:t1", "unit")] == lint.LABEL
    assert roles[("proba:t1", "solution[0].tex")] == lint.TEX
    assert roles[("proba:t1", "review.choiceNotes[0]")] == lint.RICH
    assert roles[("proba:t1", "solutionFigure.caption")] == lint.PLAIN
    assert roles[("proba:t1", "solutionFigure.study.rows[0][0]")] == lint.RICH
    assert roles[("proba:t1", "graph.alt")] == lint.LABEL
    assert roles[("proba:t1", "lessonConsultationLabel")] == lint.PLAIN
    # the learner sees presentation.text, never the text it replaces; options have no replacement here
    assert roles[("proba:t1", "presentation.text")] == lint.RICH
    assert ("proba:t1", "text") not in roles
    assert roles[("proba:t1", "options[0]")] == lint.RICH
    # identifiers, audit data and figure settings are not text
    shown = {path.split(".")[-1].split("[")[0] for _, path in roles}
    assert not shown & {"id", "kind", "code", "part", "lessonBlock", "audit", "expression", "tone", "slug", "section"}


def test_exam_feedback_rows_are_read_by_position():
    fields = lint.lesson_fields("curriculum/proba.json", record(
        review=["Ток через 6 Ом", "Раздели U/I.", "piston", {"0,5 А": "Число 1/2 даёт деление.", 72: "Иначе."}, "Подпись"]))
    roles = places(fields)
    assert roles[("proba:t1", "review.title")] == lint.PLAIN
    assert roles[("proba:t1", "review.prompt")] == lint.RICH
    assert roles[("proba:t1", "review.notes[0]")] == lint.RICH
    assert roles[("proba:t1", "review.caption")] == lint.PLAIN
    assert not any("piston" == field.text or field.text == "0,5 А" for field in fields)


def test_glossary_definitions_are_plain_text():
    fields = lint.glossary_fields("source/backend/glossary/mechanics.json",
                                  {"период": "Время одного оборота. При 3 рад/с оно равно 2π/3 секунды."})
    assert [(field.item, field.path, field.role) for field in fields] == [("период", "definition", lint.PLAIN)]
    assert [(finding.rule, finding.fragment) for finding in lint.lint_fields(fields)] == [
        ("ratio-slash", "2π/3"), ("greek", "π")]


def course(tmp_path, paragraph):
    folder = tmp_path / "source" / "backend" / "curriculum" / "mechanics"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "proba.json").write_text(json.dumps(record(paragraph), ensure_ascii=False), encoding="utf-8")
    return ["--root", str(tmp_path), "--baseline", str(tmp_path / "baseline.json")]


def test_baseline_lets_known_findings_pass_and_blocks_new_ones(tmp_path, capsys):
    known = "Известно g=10 м/с² и угол α."
    arguments = course(tmp_path, known)
    assert lint.main(arguments[:2]) == 1                         # without a baseline every ERROR blocks
    assert lint.main(arguments) == 1                             # a missing baseline is not a pass
    assert lint.main(arguments + ["--update-baseline"]) == 0
    baseline = tmp_path / "baseline.json"
    first = baseline.read_bytes()
    assert first.endswith(b"\n") and "α".encode() in first and b"\\u" not in first
    entries = json.loads(first)["entries"]
    assert entries == sorted(entries, key=lambda entry: (entry["file"], entry["item"], entry["path"], entry["rule"], entry["fragment"]))
    assert {"count": 1, "file": "source/backend/curriculum/mechanics/proba.json", "fragment": "g=10",
            "item": "idea", "path": "paragraphs[]", "rule": "plain-equation"} in entries
    assert lint.main(arguments + ["--update-baseline"]) == 0
    assert baseline.read_bytes() == first                        # rewriting is deterministic
    capsys.readouterr()

    assert lint.main(arguments) == 0                             # known findings pass
    assert "новых 0, исправленных 0" in capsys.readouterr().out

    course(tmp_path, "Теперь известно, что g=10 м/с², а ещё задан угол α к горизонту.")
    assert lint.main(arguments) == 0                             # edits around the fragments keep the keys

    course(tmp_path, known + " Тогда v₀=5 м/с.")
    assert lint.main(arguments) == 1                             # a new finding blocks
    output = capsys.readouterr().out
    assert "Новые ERROR" in output and ">>>v₀=5<<<" in output and ">>>g=10<<<" not in output

    course(tmp_path, known + " И ещё один угол α.")
    assert lint.main(arguments) == 1                             # a repeat of a known fragment is new as well

    course(tmp_path, "Известно g=10 м/с².")
    assert lint.main(arguments) == 0                             # a fixed finding does not block
    output = capsys.readouterr().out
    assert "исправленных 1" in output and "--update-baseline" in output


def test_baseline_key_ignores_the_position_of_a_paragraph(tmp_path):
    arguments = course(tmp_path, "Угол α.")
    assert lint.main(arguments + ["--update-baseline"]) == 0
    path = tmp_path / "source" / "backend" / "curriculum" / "mechanics" / "proba.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    data["lesson"]["blocks"][0]["paragraphs"].insert(0, "Новый вводный абзац.")
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    assert lint.main(arguments) == 0


def test_report_lists_every_finding_with_its_place(tmp_path):
    arguments = course(tmp_path, "Угол α.")
    report = tmp_path / "report.txt"
    assert lint.main(arguments[:2] + ["--report", str(report)]) == 1
    text = report.read_text(encoding="utf-8")
    assert "source/backend/curriculum/mechanics/proba.json :: idea :: paragraphs[0] (rich) :: Угол >>>α<<<." in text
    assert "source/backend/curriculum/mechanics/proba.json :: lesson :: summary[0] (rich) :: Итог: >>>x=x₀<<<." in text


def test_repository_passes_with_the_committed_baseline(capsys):
    assert lint.main(["--baseline", str(BASELINE)]) == 0
    output = capsys.readouterr().out
    assert "новых 0" in output
    # the curriculum, the follow-up form and the exam content are all read
    fields = lint.collect_fields()
    files = {field.file for field in fields}
    assert len([file for file in files if "/curriculum/" in file]) == len(list((ROOT / "source/backend/curriculum").rglob("*.json")))
    assert {"source/backend/content.py", "source/backend/ct_diagnostic_2026.py",
            "source/backend/ct_diagnostic_followup.json", "source/backend/ct_feedback.py",
            "source/backend/glossary/mechanics.json"} <= files
