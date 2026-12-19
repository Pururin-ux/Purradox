#!/usr/bin/env python3
"""Lint learner-visible course text for mathematics typed outside ``$…$``.

KaTeX itself is checked by ``validate_math.cjs`` and the answers by
``validate_course.py``.  This script looks at what those two cannot see: formulas
written as plain text or Unicode ("v₀²", "U/I", "3·10⁸", "Fтр=μN"), raw markup in
fields the interface prints as is, and a few typesetting conventions.

Usage:
    python scripts/full-site/lint_content.py
    python scripts/full-site/lint_content.py --report lint-report.txt
    python scripts/full-site/lint_content.py --baseline scripts/full-site/content-lint-baseline.json
    python scripts/full-site/lint_content.py --baseline scripts/full-site/content-lint-baseline.json --update-baseline

Exit code is 1 when an ERROR finding exists (with ``--baseline``: an ERROR
finding that the baseline does not list), otherwise 0.  Warnings never block.

The module is importable: ``lint_field(text, role)`` works on a plain string.
"""
import argparse
import json
import re
import sys
from collections import Counter
from dataclasses import dataclass
from itertools import groupby
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASELINE_NAME = "content-lint-baseline.json"

ERROR = "ERROR"
WARNING = "WARNING"

# How the interface renders a field (see source/frontend/src/components/shared/Tex.jsx).
RICH = "rich"    # <Rich>: $…$ is KaTeX, [[term]] is a glossary link
TEX = "tex"      # <Equation>: the whole string is TeX
PLAIN = "plain"  # printed as is; could be typeset if the component used <Rich>
LABEL = "label"  # printed as is where KaTeX cannot be used (answer unit, SVG axis, alt text)


@dataclass(frozen=True)
class Rule:
    id: str
    severity: str
    title: str


RULES = (
    Rule("ratio-slash", ERROR, "Отношение величин записано через косую черту вне формулы"),
    Rule("num-fraction", ERROR, "Числовая дробь записана через косую черту вне формулы"),
    Rule("unicode-index", ERROR, "Величина или число с юникодным индексом или степенью вне формулы"),
    Rule("greek", ERROR, "Греческая буква вне формулы"),
    Rule("math-sign", ERROR, "Знак √, ∑ или Δ перед величиной вне формулы"),
    Rule("plain-equation", ERROR, "Равенство или неравенство с буквенными обозначениями вне формулы"),
    Rule("sci-notation", ERROR, "Умножение знаком · или × либо степень десяти вне формулы"),
    Rule("bare-root", ERROR, "Корень применён к нескольким символам без скобок или черты"),
    Rule("raw-markup", ERROR, "Сырая разметка там, где интерфейс выводит текст как есть"),
    Rule("unit-outside", WARNING, "Число стоит в формуле, а его единица вынесена за неё"),
    Rule("dfrac", WARNING, r"В формуле \dfrac, в проекте принят \frac"),
    Rule("speed-symbol", WARNING, r"Скорость обозначена и \upsilon, и v"),
    Rule("math-slash", WARNING, r"Отношение через косую черту внутри формулы (принята дробь \frac)"),
    Rule("unit-space", WARNING, r"Между числом и единицей в формуле стоит не тонкий пробел \,"),
    Rule("decimal-comma", WARNING, "Десятичная запятая в формуле без {,}: KaTeX добавит после неё пробел"),
    Rule("unicode-in-math", WARNING, "Юникодный индекс, корень или греческая буква внутри формулы"),
    Rule("func-name", WARNING, r"Имя функции в формуле без обратной косой черты (sin вместо \sin)"),
    Rule("particle-greek", WARNING, "α, β, γ в названии частицы или излучения набраны обычным текстом"),
)
RULE_BY_ID = {rule.id: rule for rule in RULES}
ERROR_RULES = tuple(rule.id for rule in RULES if rule.severity == ERROR)

# ---------------------------------------------------------------------------
# Character classes
# ---------------------------------------------------------------------------

CYR = "А-Яа-яЁё"
LAT = "A-Za-z"
GREEK = "\u0391-\u03a9\u03b1-\u03c9\u03d1\u03d5\u03f0\u03f1\u03f5"
SUB = "₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥ"
SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱ"
LETTER = LAT + CYR + GREEK
SPACE = " \u00a0\u202f"
# Stands for a character of a $…$ span after masking: a formula is one opaque operand.
MATH = "\ue000"

INLINE_MATH = re.compile(r"\$([^$]+)\$")        # the same split the interface uses
TERM = re.compile(r"\[\[([^\]]+)\]\]")          # [[shown]] or [[shown|glossary key]]

# ---------------------------------------------------------------------------
# Units that may keep the ordinary slash: м/с, Дж/(кг·К), 1/с, МэВ/c²
# ---------------------------------------------------------------------------

# (unit symbol, decimal prefixes it is used with).  Extend the table, not the regexes.
UNIT_TABLE = (
    ("м", ("", "к", "д", "с", "м", "мк", "н", "п")),
    ("г", ("", "к", "м", "мк")),
    ("т", ("",)),
    ("с", ("", "м", "мк", "н", "п")),
    ("мин", ("",)),
    ("ч", ("",)),
    ("сут", ("",)),
    ("А", ("", "к", "м", "мк")),
    ("К", ("",)),
    ("°C", ("",)),
    ("°С", ("",)),
    ("моль", ("", "к", "м")),
    ("кд", ("",)),
    ("рад", ("",)),
    ("об", ("",)),
    ("Гц", ("", "к", "М", "Г", "Т")),
    ("Н", ("", "к", "М", "м", "мк")),
    ("Па", ("", "г", "к", "М", "Г", "м")),
    ("Дж", ("", "к", "М", "Г", "м", "мк", "н")),
    ("Вт", ("", "к", "М", "Г", "м", "мк")),
    ("Кл", ("", "м", "мк", "н", "п")),
    ("В", ("", "к", "М", "м", "мк")),
    ("Ом", ("", "к", "М", "м")),
    ("Ф", ("", "м", "мк", "н", "п")),
    ("Тл", ("", "м", "мк")),
    ("Вб", ("", "м", "мк")),
    ("Гн", ("", "м", "мк")),
    ("эВ", ("", "к", "М", "Г")),
    ("л", ("", "м")),
    ("дптр", ("",)),
    ("Бк", ("", "к", "М")),
    ("Гр", ("", "м")),
    ("Зв", ("", "м", "мк")),
    ("кал", ("", "к")),
    ("атм", ("",)),
)
UNITS = tuple(sorted({prefix + unit for unit, prefixes in UNIT_TABLE for prefix in prefixes},
                     key=lambda unit: (-len(unit), unit)))
# Energy over c² is the one accepted unit with a Latin letter.
MASS_ENERGY_UNIT = "[кМГ]?эВ/c²"

_UNIT = "(?:" + "|".join(re.escape(unit) for unit in UNITS) + ")"
_UNIT_POWER = "(?:[²³⁴]|⁻[¹²³⁴])"
_UNIT_ATOM = f"{_UNIT}{_UNIT_POWER}?"
_UNIT_PRODUCT = f"{_UNIT_ATOM}(?:[·⋅]{_UNIT_ATOM})*"
_UNIT_DENOMINATOR = f"(?:{_UNIT_PRODUCT}|\\({_UNIT_PRODUCT}\\))"
_UNIT_END = f"(?![{LETTER}\\d{SUP}·⋅/(°])"
# A unit expression with or without a slash: кг, Н·м², м/с², Дж/(кг·К).
UNIT_TOKEN = f"{_UNIT_PRODUCT}(?:/{_UNIT_DENOMINATOR})*"
UNIT_SLASH = re.compile(
    f"(?<![{LETTER}·⋅/°])"
    f"(?:(?:{_UNIT_PRODUCT}|(?<![\\d.,])1)(?:/{_UNIT_DENOMINATOR})+|{MASS_ENERGY_UNIT})"
    f"{_UNIT_END}")
UNIT_ONLY = re.compile(f"\\s*(?:{UNIT_TOKEN}|{MASS_ENERGY_UNIT})\\s*")

# ---------------------------------------------------------------------------
# Notation that looks like an index but is not a quantity
# ---------------------------------------------------------------------------

# N₂, I₂ and F₂ are left out on purpose: in this course they are turns, currents and forces.
MOLECULES = ("H₂O", "D₂O", "CO₂", "CH₄", "NH₃", "SiO₂", "UF₆", "SF₆", "H₂SO₄", "HNO₃", "Al₂O₃", "C₂H₅OH",
             "H₂", "O₂", "O₃")
ION_SYMBOLS = ("H", "He", "Li", "Na", "K", "Mg", "Ca", "Al", "Fe", "Cu", "Zn", "Ag", "Cl", "F", "O", "e", "p")
NOT_A_QUANTITY = re.compile(
    f"(?<![{LAT}])(?:" + "|".join(re.escape(name) for name in MOLECULES) + f")(?![{LAT}{SUB}])"
    f"|(?<![{LAT}])(?:" + "|".join(ION_SYMBOLS) + ")[²³]?[⁺⁻]")
# α-частица, β⁻-распад, γ-излучение, a table label "γ": the name of a particle or of a
# radiation, which the course sets as ordinary text.  Reported as a warning only.
PARTICLE = re.compile(
    f"(?<![{LETTER}])(?:[αβγμπν][⁺⁻]?(?=[-‑](?:[{CYR},{SPACE}]|$))|β[⁺⁻])|^\\s*[αβγ]\\s*$")
# Latin abbreviations written with a slash.
SLASH_WORDS = ("AC/DC", "I/O", "TCP/IP")

# ---------------------------------------------------------------------------
# Prose rules (text outside $…$)
# ---------------------------------------------------------------------------

_NUMBER = r"\d+(?:[.,]\d+)?"
_TRIG = "(?:sin|cos|tg|ctg|tan)"
_FACTOR = (
    f"(?:\\([^()]{{1,30}}\\)[{SUP}]*"
    f"|{_TRIG}[{SPACE}]?(?:\\d+°?|[{LAT}{GREEK}]{{1,2}})"
    f"|{_NUMBER}[{SUP}]*"
    f"|[{LAT}{GREEK}]{{1,3}}[{SUB}{SUP}]*(?![{LAT}{GREEK}]))")
_UNIT_AFTER_NUMBER = f"(?:[{SPACE}]?{UNIT_TOKEN}(?![{LETTER}]))?"
_TIMES = f"[{SPACE}]?[·⋅×][{SPACE}]?"
PRODUCT = re.compile(
    f"(?<![{LETTER}\\d.,{SUB}{SUP}]){_FACTOR}(?:{_UNIT_AFTER_NUMBER}{_TIMES}{_FACTOR})+")
POWER_OF_TEN = re.compile(f"(?<![\\d.,{LAT}])10[{SUP}]+")

# The sign together with what it applies to; a lone "√" in a sentence is not a formula.
MATH_SIGN = re.compile(
    f"[√∛∑](?:\\([^()]{{1,40}}\\)|(?:[{LAT}{GREEK}\\d{SUB}{SUP}]|,(?=\\d))+)"
    f"|[∆Δ][{LAT}{GREEK}][{SUB}{SUP}]*")
BARE_ROOT = re.compile(
    f"√(?:[{LAT}{GREEK}][{SUB}{SUP}]*|{_NUMBER})[{LAT}{GREEK}][{LAT}{GREEK}{SUB}{SUP}\\d]*")

VARIABLE_INDEX = re.compile(f"[{LAT}{GREEK}](?:[{SUB}]+[{SUP}]*|[{SUP}]+)")
NUMBER_POWER = re.compile(f"(?<![\\d.,])\\d+[{SUP}]+")
GROUP_POWER = re.compile(f"\\((?=[^()]*[\\d{LAT}{GREEK}])[^()]{{1,30}}\\)[{SUP}]+")
GREEK_RUN = re.compile(f"[{GREEK}]+")
GREEK_WORD = 4                                         # letters; a longer run is a quoted Greek word

_VARIABLE = f"[∆Δ]?[{LAT}{GREEK}]{{1,3}}[{SUB}{SUP}]*"
_RELATION = "(?:[<>]=|[=≈≠<>≤≥])"
# Fтр, λкр: an index typed as ordinary Cyrillic letters right after the symbol.
_WORD_INDEX = "(?:[а-яё]{1,4}(?![а-яё]))?"
_EQUATION_LEFT = (
    f"(?<![{LETTER}°\\d.,])"
    f"(?:(?:{_TRIG}|ln|lg)[{SPACE}]?(?:{_VARIABLE}|\\d+°?)"
    f"|(?:{_NUMBER})?{_VARIABLE}{_WORD_INDEX}(?:\\([^()\\s]{{1,6}}\\))?"
    f"|{MATH}+)")
_EQUATION_RIGHT = (
    f"[-−+]?(?:{_TRIG}[{SPACE}]?)?[\\d{LAT}{GREEK}(√|∆{MATH}]"
    f"(?:[\\d{LAT}{GREEK}{SUB}{SUP}{MATH}√∆()|·⋅×/+−\\-=≈≠<>≤≥°%]|[.,](?=\\d)|(?<=\\d)[{SPACE}](?=\\d{{3}}(?!\\d)))*"
    f"(?:(?<=[{LAT}{GREEK}])[а-яё]{{1,4}}(?![а-яё]))?")
PLAIN_EQUATION = re.compile(f"{_EQUATION_LEFT}[{SPACE}]?{_RELATION}[{SPACE}]?{_EQUATION_RIGHT}")

_QUANTITY = f"{_NUMBER}[{SPACE}]?{UNIT_TOKEN}"
QUANTITY_RATIO = re.compile(
    f"(?<![\\d.,]){_QUANTITY}[{SPACE}](?P<slash>/)[{SPACE}]{_NUMBER}(?:[{SPACE}]?{UNIT_TOKEN})?{_UNIT_END}")
_SYMBOLIC = re.compile(f"[{LAT}{GREEK}{MATH}√]")
_NUMERIC = re.compile(f"\\(?[\\d{SPACE}.,+−–\\-·⋅×]*\\d[\\d{SPACE}.,+−–\\-·⋅×]*\\)?[{SUP}]*")
_OPERAND_CHAR = re.compile(f"[{LAT}{GREEK}\\d{SUB}{SUP}{MATH}√°%·⋅×]")
_ADDRESS = re.compile(r"://|^www\.|\.(?:html?|png|jpe?g|webp|svg|json|pdf|js|css)\b", re.IGNORECASE)
# 10/11 класс, рис. 3/4, № 5/2: numbering, not division.
_NUMBERING_BEFORE = re.compile(f"(?:№|§|рис\\.|стр\\.|табл\\.|п\\.)[{SPACE}]?$", re.IGNORECASE)
_NUMBERING_AFTER = re.compile(f"[{SPACE}]?(?:класс|кл\\.|уч\\.|гг?\\.)")

# x_0 or 10^5 typed where nothing will render it.
RAW_SCRIPT = re.compile(f"(?<=[{LETTER}\\d)}}])[\\^_](?=[-+−{{(\\d{LAT}])")
RAW_MARKUP = re.compile(r"\$[^$]*\$|\$|\\[A-Za-z]+|\[\[|\]\]")
# The answer field turns a leading 10^-19 into 10⁻¹⁹ itself (lib/format.js).
PRINTED_POWER = re.compile(r"^10\^[+−-]?\d+(?=\s|$)")

# ---------------------------------------------------------------------------
# TeX rules (inside $…$ and in formula fields)
# ---------------------------------------------------------------------------

DFRAC = re.compile(r"\\dfrac(?![A-Za-z])")
UPSILON = re.compile(r"\\upsilon(?![A-Za-z])")
LATIN_V = re.compile(r"(?<![A-Za-z\\])v(?![A-Za-z])")
TEX_UNIT_GAP = re.compile(r"[\d}]((?:\\[ ,;:!]|~|\\q?quad(?![A-Za-z])|\s)*)\\text\{([^{}]*)\}")
TEX_DECIMAL_COMMA = re.compile(r"(?<![\d,{])\d+,\d+(?!\d*[,}])")
TEX_UNICODE = re.compile(f"[{SUB}{SUP}√∛∑∆{GREEK}]+")
TEX_FUNCTION = re.compile(r"(?<![a-z])(?:arcsin|arccos|arcc?tg|sin|cos|log)(?![a-z])|(?<![A-Za-z])c?tg(?![A-Za-z])")
TEX_BARE_ROOT = re.compile(r"\\sqrt\s+[A-Za-z]\s*[A-Za-z]")
TEX_TEXT_GROUP = re.compile(r"\\(?:text|mathrm|textit|textbf|operatorname)\s*\{")
TEX_SCRIPT_GROUP = re.compile(r"[_^]\{")
TEX_COMMAND = re.compile(r"\\[A-Za-z]+")
_TEX_OPERAND = re.compile(r"[A-Za-z0-9\\_^{}()|.]*")
_TEX_UNIT_BEFORE_SLASH = re.compile(r"\\text\{[^{}]*\}(?:\^\{?-?\d\}?)?$")
_TEX_TRAILING_POWER = re.compile(r"\^\{?[-−]?\d+\}?$")
_TEX_TRAILING_NUMBER = re.compile(r"(?:\d|\{,\}|[.,](?=\d))+$")
UNIT_AFTER_MATH = re.compile(f"[{SPACE}]?(?:{UNIT_TOKEN}){_UNIT_END}")


@dataclass(frozen=True)
class Hit:
    """One rule match inside a single string; ``text[start:end]`` is the fragment."""
    rule: str
    start: int
    end: int


def mask(text):
    """Blank out markup, keeping every character at its position.

    ``$…$`` becomes a run of MATH, ``[[shown|key]]`` keeps only ``shown``.
    Returns the masked text and the (start, end, tex) spans of inline formulas.
    """
    spans = [(found.start(), found.end(), found.group(1)) for found in INLINE_MATH.finditer(text)]
    masked = INLINE_MATH.sub(lambda found: MATH * len(found.group(0)), text)

    def shown_form(found):
        inner = found.group(1)
        shown = inner.partition("|")[0]
        return "  " + shown + " " * (len(inner) - len(shown)) + "  "

    return TERM.sub(shown_form, masked), spans


def _inside(spans, start, end=None):
    end = start + 1 if end is None else end
    return any(left <= start and end <= right for left, right in spans)


def _group_start(text, close):
    """Index of the bracket that opens the group closed at ``close``, or -1."""
    depth = 0
    for index in range(close, max(-1, close - 60), -1):
        if text[index] == ")":
            depth += 1
        elif text[index] == "(":
            depth -= 1
            if not depth:
                return index
    return -1


def _group_end(text, opening):
    """Index just past the bracket that closes the group opened at ``opening``, or -1."""
    depth = 0
    for index in range(opening, min(len(text), opening + 60)):
        if text[index] == "(":
            depth += 1
        elif text[index] == ")":
            depth -= 1
            if not depth:
                return index + 1
    return -1


def _left_operand(text, end):
    """Start of the operand that ends right before ``end``: a term, a (group) or |modulus|."""
    start = end
    while start > 0:
        char = text[start - 1]
        if char == ")":
            opening = _group_start(text, start - 1)
            if opening < 0:
                break
            start = opening
        elif char == "|":
            opening = text.rfind("|", max(0, start - 22), start - 1)
            if opening < 0:
                break
            start = opening
        elif char in ".," and start >= 2 and text[start - 2].isdigit() and start < end and text[start].isdigit():
            start -= 1
        elif _OPERAND_CHAR.match(char):
            start -= 1
        else:
            break
    return start


def _right_operand(text, start):
    """End of the operand that starts at ``start``."""
    end = start
    while end < len(text):
        char = text[end]
        if char == "(":
            closing = _group_end(text, end)
            if closing < 0:
                break
            end = closing
        elif char == "|":
            closing = text.find("|", end + 1, end + 22)
            if closing < 0:
                break
            end = closing + 1
        elif char in ".," and end > start and text[end - 1].isdigit() and text[end + 1:end + 2].isdigit():
            end += 1
        elif _OPERAND_CHAR.match(char):
            end += 1
        else:
            break
    return end


def _word_start(text, end):
    start = end
    while start > 0 and (text[start - 1].isalnum() or text[start - 1] in SUB + SUP):
        start -= 1
    return start


def _word_end(text, start):
    end = start
    while end < len(text) and (text[end].isalnum() or text[end] in SUB + SUP):
        end += 1
    return end


def _looks_like_date(left, right, before, after):
    if before == "/" or after == "/":
        return True                                   # 12/05/2026, 10/7/9
    if not (left.isdigit() and right.isdigit()):
        return False
    if len(left) == 4 and left[:2] in ("19", "20") and len(right) in (2, 4):
        return True                                   # 2026/27
    if len(left) == 2 and len(right) == 2 and "0" in (left[0], right[0]):
        return True                                   # 05/06
    return (left, right) == ("24", "7")


def slash_hits(masked):
    """Slashes outside formulas: a ratio of quantities, or a numeric fraction."""
    allowed = [found.span() for found in UNIT_SLASH.finditer(masked)]
    hits = []
    done = set()
    for found in QUANTITY_RATIO.finditer(masked):      # 12 В / 12 Ом
        hits.append(Hit("num-fraction", found.start(), found.end()))
        done.add(found.start("slash"))
    for found in re.finditer("/", masked):
        slash = found.start()
        if slash in done or _inside(allowed, slash):
            continue
        if masked[slash - 1:slash] == "/" or masked[slash + 1:slash + 2] == "/":
            continue
        token_start = slash
        while token_start > 0 and not masked[token_start - 1].isspace():
            token_start -= 1
        token_end = slash
        while token_end < len(masked) and not masked[token_end].isspace():
            token_end += 1
        left_end, right_start = slash, slash + 1
        if masked[left_end - 1:left_end] in tuple(SPACE) and masked[right_start:right_start + 1] in tuple(SPACE):
            left_end -= 1                              # a / b
            right_start += 1
        elif _ADDRESS.search(masked[token_start:token_end]) or token_start == slash:
            continue                                   # a link or a file path
        left_start = _left_operand(masked, left_end)
        right_end = _right_operand(masked, right_start)
        left, right = masked[left_start:left_end], masked[right_start:right_end]
        if _SYMBOLIC.search(left) or _SYMBOLIC.search(right):
            if not left:
                left_start = _word_start(masked, left_end)   # Fтр/N
            if not right:
                right_end = _word_end(masked, right_start)
            if left_start == left_end or right_start == right_end:
                continue
            if masked[left_start:right_end].upper() in SLASH_WORDS:
                continue
            hits.append(Hit("ratio-slash", left_start, right_end))
        elif left and right and _NUMERIC.fullmatch(left) and _NUMERIC.fullmatch(right):
            if _looks_like_date(left, right, masked[left_start - 1:left_start], masked[right_end:right_end + 1]):
                continue
            if _NUMBERING_BEFORE.search(masked, 0, left_start) or _NUMBERING_AFTER.match(masked, right_end):
                continue
            hits.append(Hit("num-fraction", left_start, right_end))
    return hits


def _trim_equation(masked, start, end):
    """Drop a closing bracket that was opened before the match and dangling operators."""
    while end > start:
        fragment = masked[start:end]
        if fragment[-1] == ")" and fragment.count(")") > fragment.count("("):
            end -= 1
        elif fragment[-1] in "(|·⋅×/+−-=≈≠<>≤≥" and not (fragment[-1] == "|" and fragment.count("|") % 2 == 0):
            end -= 1
        else:
            break
    return end


def prose_hits(masked):
    """All prose rules for text whose formulas and term markup are already masked."""
    hits = []
    claimed = []

    def claim(rule, start, end):
        hits.append(Hit(rule, start, end))
        claimed.append((start, end))

    unit_slashes = [found.span() for found in UNIT_SLASH.finditer(masked)]
    not_quantities = [found.span() for found in NOT_A_QUANTITY.finditer(masked)]

    for found in PRODUCT.finditer(masked):
        claim("sci-notation", found.start(), found.end())
    for found in POWER_OF_TEN.finditer(masked):
        if not _inside(claimed, found.start(), found.end()):
            claim("sci-notation", found.start(), found.end())
    for found in MATH_SIGN.finditer(masked):
        claim("math-sign", found.start(), found.end())
    for found in PARTICLE.finditer(masked):
        claim("particle-greek", found.start(), found.end())

    skip_index = claimed + unit_slashes + not_quantities
    index_spans = []
    for pattern in (GROUP_POWER, VARIABLE_INDEX, NUMBER_POWER):
        for found in pattern.finditer(masked):
            if pattern is NUMBER_POWER and POWER_OF_TEN.match(masked, found.start()):
                continue
            if pattern is GROUP_POWER and UNIT_ONLY.fullmatch(masked, found.start() + 1, masked.index(")", found.start())):
                continue                               # (мТл)² is a unit
            if _inside(skip_index + index_spans, found.start(), found.end()):
                continue
            hits.append(Hit("unicode-index", found.start(), found.end()))
            index_spans.append(found.span())

    reported = claimed + index_spans                   # Δm, φ₀ and β⁻ are already counted once
    for found in GREEK_RUN.finditer(masked):
        if len(found.group(0)) >= GREEK_WORD:
            continue
        free = [index for index in range(*found.span()) if not _inside(reported, index)]
        for _, run in groupby(enumerate(free), key=lambda pair: pair[1] - pair[0]):
            letters = [index for _, index in run]
            hits.append(Hit("greek", letters[0], letters[-1] + 1))

    hits.extend(slash_hits(masked))

    for found in PLAIN_EQUATION.finditer(masked):
        end = _trim_equation(masked, found.start(), found.end())
        fragment = masked[found.start():end]
        if re.search(f"{_RELATION}[{SPACE}]?[-−+]?[\\d{LAT}{GREEK}(√|∆{MATH}]", fragment):
            hits.append(Hit("plain-equation", found.start(), end))

    for found in BARE_ROOT.finditer(masked):
        hits.append(Hit("bare-root", found.start(), found.end()))
    for found in RAW_SCRIPT.finditer(masked):
        start = _word_start(masked, found.start())
        hits.append(Hit("raw-markup", start, _word_end(masked, found.end())))
    return hits


def _brace_groups(tex, opener):
    """Spans of the {…} groups that follow each match of ``opener``."""
    spans = []
    for found in opener.finditer(tex):
        depth, index = 1, found.end()
        while index < len(tex) and depth:
            depth += {"{": 1, "}": -1}.get(tex[index], 0)
            index += 1
        spans.append((found.start(), index))
    return spans


def _ends_with_number(tex):
    """True for ``g=10`` and ``9\\cdot10^9``; false for ``F_1``, ``x^2`` and ``v_{01}``."""
    tex = re.sub(r"(?:\\[,;:! ]|\s)+$", "", tex)
    tex = _TEX_TRAILING_POWER.sub("", tex)
    found = _TEX_TRAILING_NUMBER.search(tex)
    if not found:
        return False
    before = tex[:found.start()]
    return not re.search(r"[_^]\{?[^{}\s]*$", before)


def speed_symbols(tex):
    """How many times a formula writes speed as \\upsilon and as v."""
    return len(UPSILON.findall(tex)), len(LATIN_V.findall(tex))


def tex_hits(tex):
    """Convention checks for one TeX string.  KaTeX validity is not checked here."""
    hits = []
    text_groups = _brace_groups(tex, TEX_TEXT_GROUP)
    script_groups = _brace_groups(tex, TEX_SCRIPT_GROUP)

    for found in DFRAC.finditer(tex):
        hits.append(Hit("dfrac", found.start(), found.end()))

    for found in re.finditer("/", tex):
        slash = found.start()
        if _inside(text_groups, slash) or _inside(script_groups, slash):
            continue
        left, right = tex[:slash].rstrip(), tex[slash + 1:].lstrip()
        if _TEX_UNIT_BEFORE_SLASH.search(left) and right.startswith(("\\text", "(\\text")):
            continue                                   # \text{м}^2/\text{с}^2 is a unit
        start = slash - len(_TEX_OPERAND.match(tex[:slash][::-1]).group(0))
        end = slash + 1 + len(_TEX_OPERAND.match(tex, slash + 1).group(0))
        hits.append(Hit("math-slash", start, end))

    for found in TEX_UNIT_GAP.finditer(tex):
        # In \text{Н}{\cdot}\text{м} the brace closes a multiplication dot, not a number.
        if tex.endswith(r"{\cdot}", 0, found.start() + 1):
            continue
        gap = found.group(1).strip()
        if gap != "\\," and UNIT_ONLY.fullmatch(found.group(2)):
            hits.append(Hit("unit-space", found.start(), found.end()))

    for found in TEX_DECIMAL_COMMA.finditer(tex):
        if _inside(text_groups, found.start()):
            continue
        if tex[found.start() - 1:found.start()] == "(" and tex[found.end():found.end() + 1] == ")":
            continue                                   # a pair of coordinates
        hits.append(Hit("decimal-comma", found.start(), found.end()))

    for found in TEX_UNICODE.finditer(tex):
        if not _inside(text_groups, found.start()):
            hits.append(Hit("unicode-in-math", found.start(), found.end()))

    bare = TEX_COMMAND.sub(lambda command: " " * len(command.group(0)), tex)
    for found in TEX_FUNCTION.finditer(bare):
        if not _inside(text_groups, found.start()) and not _inside(script_groups, found.start()):
            hits.append(Hit("func-name", found.start(), found.end()))

    for pattern in (TEX_BARE_ROOT, BARE_ROOT):
        for found in pattern.finditer(tex):
            hits.append(Hit("bare-root", found.start(), found.end()))
    return hits


def raw_markup_hits(text, role):
    """Markup that a plain field shows to the learner as typed."""
    offset = 0
    if role == LABEL:
        printed = PRINTED_POWER.match(text)
        offset = printed.end() if printed else 0
    hits = [Hit("raw-markup", found.start(), found.end())
            for found in RAW_MARKUP.finditer(text, offset)]
    markup = [(hit.start, hit.end) for hit in hits]
    for found in RAW_SCRIPT.finditer(text, offset):
        if not _inside(markup, found.start()):
            hits.append(Hit("raw-markup", _word_start(text, found.start()), _word_end(text, found.end())))
    return hits


def lint_field(text, role=RICH):
    """Every finding for one field value.  ``role`` says how the interface renders it."""
    if role == TEX:
        return sorted(tex_hits(text), key=lambda hit: (hit.start, hit.rule))
    if role == LABEL:
        return raw_markup_hits(text, role)
    masked, formulas = mask(text)
    hits = prose_hits(masked)
    if role == PLAIN:
        hits = [hit for hit in hits if hit.rule != "raw-markup"] + raw_markup_hits(text, role)
    else:
        for start, end, tex in formulas:
            hits.extend(Hit(hit.rule, hit.start + start + 1, hit.end + start + 1) for hit in tex_hits(tex))
            unit = UNIT_AFTER_MATH.match(text, end)
            if unit and unit.end() > end and _ends_with_number(tex):
                hits.append(Hit("unit-outside", start, unit.end()))
    return sorted(hits, key=lambda hit: (hit.start, hit.rule))


# ---------------------------------------------------------------------------
# Which fields the learner sees, and how
# ---------------------------------------------------------------------------

# Never shown.  Each entry was checked against the interface and the API view.
SKIP_KEYS = {
    # identifiers, enumerations and links between records
    "id", "kind", "slug", "section", "part", "level", "code", "lab", "art", "phase", "tone",
    "lessonSlug", "lessonBlock", "lessonConsultationBlock", "lessonTitle", "trainerTaskId", "taskId",
    "practiceGroup", "practiceTopic", "practiceExtension", "feedbackVersion", "initialDestination", "variantId",
    # stripped by the API before the response (curriculum.without_audit)
    "audit",
    # only a key for the "formula opened" counter (cardsA.jsx FormulasCard)
    "questSourceTex",
    # copied into the record at load time; the definitions are read once from source/backend/glossary
    "glossary",
}
TEX_KEYS = {"formula", "tex", "find", "given"}
PLAIN_KEYS = {"title", "label", "name", "answer", "formulaHeading", "question", "description",
              "chapter", "coverage", "lessonConsultationLabel"}
LABEL_KEYS = {"unit", "alt", "xLabel", "yLabel"}
# The API shows presentation.text / presentation.options instead of these (server.display_field).
PRESENTED_KEYS = ("text", "options")


def role_of(keys):
    """Rendering role of a string found under this chain of dictionary keys."""
    last = keys[-1]
    if "graph" in keys:
        return LABEL                       # SVG axis labels and the plot description
    if last in LABEL_KEYS:
        return LABEL
    if "prediction" in keys or "practice" in keys:
        return PLAIN                       # StudyLab.jsx prints these without <Rich>
    if "figure" in keys or "solutionFigure" in keys:
        if last == "rows":
            return RICH                    # GasReadings
        if last == "caption" and "solutionFigure" not in keys:
            return RICH                    # LessonFigure caption
        return PLAIN
    if last in TEX_KEYS:
        return TEX
    if last in PLAIN_KEYS:
        return PLAIN
    return RICH


@dataclass(frozen=True)
class Field:
    file: str        # repository-relative path of the source
    topic: str       # lesson slug, or a label of an exam source
    order: int       # lesson order; exam sources come after the lessons
    item: str        # block id, question id or exam task id
    path: str        # field path with positions: solution[1].text
    role: str
    text: str

    @property
    def key_path(self):
        """Field path without positions, so that an inserted paragraph does not move the key."""
        return re.sub(r"\[[^\]]*\]", "[]", self.path)


def _walk(node, keys, path, emit):
    if isinstance(node, str):
        if node and keys:
            emit(path, role_of(keys), node)
    elif isinstance(node, (list, tuple)):
        for index, value in enumerate(node):
            _walk(value, keys, f"{path}[{index}]", emit)
    elif isinstance(node, dict):
        presentation = node.get("presentation")
        replaced = [key for key in PRESENTED_KEYS if isinstance(presentation, dict) and key in presentation]
        for key, value in node.items():
            if key in SKIP_KEYS or key in replaced:
                continue
            here = f"{path}.{key}" if path else key
            if key == "review":
                _walk_review(value, here, emit)
            elif key == "consultations" and isinstance(value, dict):
                for task, preview in value.items():
                    _walk(preview, keys + (key,), f"{here}[{task}]", emit)
            else:
                _walk(value, keys + (key,), here, emit)


def _walk_review(review, path, emit):
    """Feedback shown after an answer.

    A trainer task keeps {"choiceNotes": {option: note}}; an exam task keeps the
    row (title, prompt, figure id, {answer: note}, caption) read by ct_feedback.
    Option texts and answers used as keys are not printed.
    """
    if isinstance(review, dict):
        for key, value in review.items():
            notes = value.values() if isinstance(value, dict) else [value]
            for index, note in enumerate(notes):
                if isinstance(note, str) and note:
                    emit(f"{path}.{key}[{index}]", RICH, note)
        return
    title, prompt, _figure, notes, caption = (list(review) + [None] * 5)[:5]
    if isinstance(title, str) and title:
        emit(f"{path}.title", PLAIN, title)
    if isinstance(prompt, str) and prompt:
        emit(f"{path}.prompt", RICH, prompt)
    for index, note in enumerate((notes or {}).values()):
        if isinstance(note, str) and note:
            emit(f"{path}.notes[{index}]", RICH, note)
    if isinstance(caption, str) and caption:
        emit(f"{path}.caption", PLAIN, caption)


def _record_fields(file, topic, order, item, node, keys=()):
    fields = []
    _walk(node, keys, "", lambda path, role, text: fields.append(Field(file, topic, order, item, path, role, text)))
    return fields


def lesson_fields(file, record):
    """Fields of one curriculum file: the lesson, its blocks, quiz and trainer tasks."""
    lesson = record["lesson"]
    slug, order = lesson["slug"], lesson["order"]
    fields = _record_fields(file, slug, order, "lesson",
                            {key: value for key, value in lesson.items() if key != "blocks"})
    for index, block in enumerate(lesson.get("blocks", [])):
        fields += _record_fields(file, slug, order, block.get("id", f"block{index + 1}"), block)
    for item in [*record.get("quiz", []), *record.get("tasks", [])]:
        fields += _record_fields(file, slug, order, item["id"], item)
    return fields


# Sources that are not lessons come after them in the per-topic table.
GLOSSARY_ORDER = 10_000
EXAM_ORDER = 10_001
# Where the authored text of a practice form lives.
EXAM_FILES = {
    "03": ("source/backend/ct_diagnostic_2026.py", "ЦТ: диагностический вариант"),
    "04": ("source/backend/ct_diagnostic_followup.json", "ЦТ: повторная диагностика"),
}


def exam_fields(root):
    """Exam text defined in the backend package.

    Imports ``exams`` the way validate_course.py does.  The import reads the
    curriculum and glossary files and nothing else: no server, no network.
    """
    backend = str(root / "source" / "backend")
    if backend not in sys.path:
        sys.path.insert(0, backend)
    keep = sys.dont_write_bytecode
    sys.dont_write_bytecode = True
    try:
        from content import CT_TASKS
        from exams import EXAMS
        from ct_feedback import FORMS
    finally:
        sys.dont_write_bytecode = keep

    fields = []
    for task in CT_TASKS:
        fields += _record_fields("source/backend/content.py", "ЦТ: демо", EXAM_ORDER, task["id"], task)
    reviewed_in_task = set()
    for position, (variant, exam) in enumerate(sorted(EXAMS.items()), 1):
        file, topic = EXAM_FILES.get(variant, ("source/backend/exams.py", f"ЦТ: вариант {variant}"))
        for task in exam["tasks"]:
            if "trainerTaskId" in task:
                continue                               # a copy of a curriculum task, already read
            if "review" in task:
                reviewed_in_task.add(variant)
            fields += _record_fields(file, topic, EXAM_ORDER + position, task["id"], task)
    for form, rows in FORMS.items():
        if form in reviewed_in_task:
            continue                                   # the same rows travel with the tasks
        for task, row in rows.items():
            fields += _record_fields("source/backend/ct_feedback.py", "ЦТ: подсказки к разбору",
                                     EXAM_ORDER + 100, f"{form}:{task}", {"review": row})
    return fields


def glossary_fields(file, entries):
    """Definitions of one section glossary; the term dialog prints them without markup."""
    return [Field(file, "Словарь терминов", GLOSSARY_ORDER, term, "definition", PLAIN, definition)
            for term, definition in entries.items() if isinstance(definition, str) and definition]


def collect_fields(root=ROOT):
    """Every learner-visible string of the course with its place and role."""
    root = Path(root)
    backend = root / "source" / "backend"
    fields = []
    for path in sorted((backend / "curriculum").rglob("*.json")):
        record = json.loads(path.read_text(encoding="utf-8"))
        fields += lesson_fields(path.relative_to(root).as_posix(), record)
    for path in sorted((backend / "glossary").glob("*.json")):
        fields += glossary_fields(path.relative_to(root).as_posix(), json.loads(path.read_text(encoding="utf-8")))
    if (backend / "exams.py").is_file():
        fields += exam_fields(root)
    return fields


# ---------------------------------------------------------------------------
# Findings, baseline, report
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class Finding:
    rule: str
    file: str
    topic: str
    order: int
    item: str
    path: str
    key_path: str
    role: str
    fragment: str
    snippet: str

    @property
    def key(self):
        """Survives edits around the fragment: no line numbers, no hash of the whole string."""
        return (self.rule, self.file, self.item, self.key_path, self.fragment)


def _snippet(text, start, end, context=28):
    head = text[max(0, start - context):start]
    tail = text[end:end + context]
    return (("…" if start > context else "") + head + ">>>" + text[start:end] + "<<<" + tail
            + ("…" if end + context < len(text) else "")).replace("\n", " ")


def _file_finding(rule, file, topic, order, fragment):
    return Finding(rule, file, topic, order, "*", "*", "*", TEX, fragment, fragment)


def lint_fields(fields):
    """Findings for a list of fields, in source order."""
    findings = []
    speed = {}
    for field in fields:
        for hit in lint_field(field.text, field.role):
            findings.append(Finding(hit.rule, field.file, field.topic, field.order, field.item, field.path,
                                    field.key_path, field.role, field.text[hit.start:hit.end],
                                    _snippet(field.text, hit.start, hit.end)))
        formulas = [field.text] if field.role == TEX else INLINE_MATH.findall(field.text) if field.role == RICH else []
        if formulas:
            counts = speed.setdefault(field.file, [field.topic, field.order, 0, 0])
            for tex in formulas:
                upsilon, latin = speed_symbols(tex)
                counts[2] += upsilon
                counts[3] += latin
    with_upsilon = {file: row for file, row in speed.items() if row[2]}
    with_latin = {file: row for file, row in speed.items() if row[3]}
    for file, (topic, order, upsilon, latin) in speed.items():
        if upsilon and latin:
            findings.append(_file_finding("speed-symbol", file, topic, order,
                                          f"в одном файле: \\upsilon — {upsilon}, v — {latin}"))
    if with_upsilon and with_latin:
        fewer = min((with_upsilon, with_latin), key=len)
        symbol = "\\upsilon" if fewer is with_upsilon else "v"
        places = ", ".join(Path(file).name for file in sorted(fewer))
        findings.append(_file_finding(
            "speed-symbol", "*", "курс в целом", EXAM_ORDER + 1000,
            f"\\upsilon — в {len(with_upsilon)} файлах, v — в {len(with_latin)}; реже встречается {symbol}: {places}"))
    return findings


def baseline_entries(findings):
    counts = Counter(finding.key for finding in findings if RULE_BY_ID[finding.rule].severity == ERROR)
    return [{"count": count, "file": file, "fragment": fragment, "item": item, "path": path, "rule": rule}
            for (rule, file, item, path, fragment), count in sorted(
                counts.items(), key=lambda entry: (entry[0][1], entry[0][2], entry[0][3], entry[0][0], entry[0][4]))]


def write_baseline(path, findings):
    """One entry per line, sorted, so that a refresh gives a readable diff."""
    rows = [json.dumps(entry, ensure_ascii=False, sort_keys=True) for entry in baseline_entries(findings)]
    body = ",\n".join("    " + row for row in rows)
    text = ('{\n  "schema": 1,\n'
            '  "about": "Known ERROR findings of scripts/full-site/lint_content.py. '
            'Do not edit by hand: fix the content, then run the script with --update-baseline.",\n'
            '  "entries": [\n' + body + ("\n" if rows else "") + "  ]\n}\n")
    Path(path).write_text(text, encoding="utf-8", newline="\n")
    return len(rows)


def read_baseline(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    return Counter({(entry["rule"], entry["file"], entry["item"], entry["path"], entry["fragment"]): entry["count"]
                    for entry in data["entries"]})


def compare(findings, known):
    """Split ERROR findings into new ones and count baseline entries that no longer occur."""
    seen = Counter()
    fresh = []
    for finding in findings:
        if RULE_BY_ID[finding.rule].severity != ERROR:
            continue
        seen[finding.key] += 1
        if seen[finding.key] > known.get(finding.key, 0):
            fresh.append(finding)
    fixed = sum(max(0, count - seen.get(key, 0)) for key, count in known.items())
    return fresh, fixed


SHORT = {"ratio-slash": "дробь/", "num-fraction": "числ/", "unicode-index": "индекс", "greek": "греч",
         "math-sign": "знак", "plain-equation": "равен", "sci-notation": "степ10", "bare-root": "корень",
         "raw-markup": "разм"}


def summary_lines(fields, findings):
    by_rule = Counter(finding.rule for finding in findings)
    lessons = {field.file for field in fields if field.order < GLOSSARY_ORDER}
    glossaries = {field.file for field in fields if field.order == GLOSSARY_ORDER}
    exams = {field.file for field in fields if field.order >= EXAM_ORDER}
    lines = [f"Разметка курса: уроков — {len(lessons)}, словарей — {len(glossaries)}, "
             f"экзаменационных источников — {len(exams)}, строк текста — {len(fields)}.", "",
             f"{'Правило':<16} {'Уровень':<8} {'Найдено':>7}  Что проверяется"]
    for rule in RULES:
        lines.append(f"{rule.id:<16} {rule.severity:<8} {by_rule[rule.id]:>7}  {rule.title}")
    errors = sum(by_rule[rule] for rule in ERROR_RULES)
    lines += [f"{'':<16} {'ERROR':<8} {errors:>7}  всего",
              f"{'':<16} {'WARNING':<8} {len(findings) - errors:>7}  всего", ""]

    topics = {}
    for finding in findings:
        if finding.rule in ERROR_RULES:
            topics.setdefault((finding.order, finding.topic), Counter())[finding.rule] += 1
    lines.append("ERROR по темам, в порядке уроков:")
    lines.append(f"{'№':>3} {'тема':<40} {'всего':>5} " + " ".join(f"{SHORT[rule]:>6}" for rule in ERROR_RULES))
    for (order, topic), counts in sorted(topics.items()):
        number = str(order) if order < GLOSSARY_ORDER else "—"
        lines.append(f"{number:>3} {topic:<40} {sum(counts.values()):>5} "
                     + " ".join(f"{counts[rule] or '·':>6}" for rule in ERROR_RULES))
    clean = sorted({field.order for field in fields if field.order < GLOSSARY_ORDER} - {order for order, _ in topics})
    if clean:
        lines.append(f"Без ERROR: уроки {', '.join(map(str, clean))}.")
    return lines


def report_lines(findings, fresh_ids=None):
    lines = []
    for rule in RULES:
        rows = [finding for finding in findings if finding.rule == rule.id]
        lines += ["", f"##### {rule.id} [{rule.severity}] — {rule.title} — {len(rows)}"]
        for finding in rows:
            mark = "NEW " if fresh_ids is not None and id(finding) in fresh_ids else ""
            lines.append(f"{mark}{finding.file} :: {finding.item} :: {finding.path} ({finding.role}) :: {finding.snippet}")
    return lines


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")    # a cp1251 console must not crash the run
    parser = argparse.ArgumentParser(description="Проверка разметки формул в тексте курса.")
    parser.add_argument("--baseline", metavar="PATH",
                        help="известные находки: код возврата 1 только при ERROR, которого нет в этом файле")
    parser.add_argument("--update-baseline", action="store_true",
                        help=f"переписать baseline по текущему содержанию (по умолчанию scripts/full-site/{BASELINE_NAME})")
    parser.add_argument("--report", metavar="PATH", help="записать полный список находок в файл")
    parser.add_argument("--root", metavar="PATH", default=str(ROOT),
                        help="корень репозитория; нужен тестам, которые проверяют линтер на своей копии курса")
    options = parser.parse_args(argv)

    fields = collect_fields(options.root)
    findings = lint_fields(fields)
    errors = [finding for finding in findings if RULE_BY_ID[finding.rule].severity == ERROR]
    print("\n".join(summary_lines(fields, findings)))

    baseline = Path(options.baseline) if options.baseline else Path(__file__).resolve().with_name(BASELINE_NAME)
    fresh = None
    status = 1 if errors else 0
    if options.update_baseline:
        count = write_baseline(baseline, findings)
        print(f"\nBaseline переписан: {baseline} — записей {count}, находок {len(errors)}.")
        status = 0
    elif options.baseline:
        if not baseline.is_file():
            print(f"\nBaseline не найден: {baseline}. Создай его запуском с --update-baseline.")
            return 1
        known = read_baseline(baseline)
        fresh, fixed = compare(findings, known)
        print(f"\nBaseline: известных находок {sum(known.values())}, новых {len(fresh)}, исправленных {fixed}.")
        if fixed:
            print(f"Исправлено {fixed} — обнови baseline, чтобы они не вернулись: "
                  f"python scripts/full-site/lint_content.py --baseline {options.baseline} --update-baseline")
        if fresh:
            print("\nНовые ERROR, которых нет в baseline:")
            for finding in fresh:
                print(f"  [{finding.rule}] {finding.file} :: {finding.item} :: {finding.path} "
                      f"({finding.role}) :: {finding.snippet}")
            print("\nФормулы пиши внутри $…$: дроби через \\frac, индексы и степени через _ и ^. "
                  "В поле с пометкой plain разметка не работает — перенеси формулу в соседний текст.")
        status = 1 if fresh else 0
    elif errors:
        print(f"\nERROR: {len(errors)}. Полный список: --report PATH. Сравнение с известными: --baseline PATH.")

    if options.report:
        fresh_ids = None if fresh is None else {id(finding) for finding in fresh}
        Path(options.report).write_text(
            "\n".join(summary_lines(fields, findings) + report_lines(findings, fresh_ids)) + "\n",
            encoding="utf-8", newline="\n")
        print(f"\nПолный отчёт: {options.report}")
    return status


if __name__ == "__main__":
    sys.exit(main())
