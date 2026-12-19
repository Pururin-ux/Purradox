// Разбор подписи. Между знаками $ стоит величина в записи TeX, как в тексте урока:
// "$v_x$, м/с", "$\vec F_{\text{тр}}$ = 6 Н". Всё остальное — прямой текст.
//
// typeset() возвращает куски строки: { text, font, level, vec? }
//   font:  "math" — курсивная буква величины, "main" — прямые цифры и знаки внутри формулы,
//          "text" — слова и единицы шрифтом интерфейса;
//   level: 0 — строка, -1 — нижний индекс, 1 — верхний;
//   vec:   над этим куском рисуется стрелка вектора.
// Индексы набираются настоящим сдвигом строки, символов Unicode вроде «ₓ» здесь нет.

const italic = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", varepsilon: "ε", epsilon: "ε", eta: "η", theta: "θ",
  lambda: "λ", mu: "μ", nu: "ν", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", varphi: "φ", phi: "φ", omega: "ω" };
const upright = { Delta: "Δ", Omega: "Ω", Phi: "Φ", perp: "⊥", parallel: "∥", cdot: "·", times: "×", approx: "≈",
  le: "⩽", ge: "⩾", pm: "±", circ: "°", degree: "°", to: "→" };
const functions = new Set(["sin", "cos", "tg", "ctg", "lg", "ln"]);
const relations = new Set(["=", "<", ">", "≈", "⩽", "⩾", "→"]);
const binary = new Set(["+", "−", "·", "×", "±"]);
const nbsp = " ", thin = " ";

function collector(runs) {
  return (text, font, level = 0, vec = false) => {
    if (!text) return;
    const last = runs.at(-1);
    if (last && !vec && !last.vec && last.font === font && last.level === level) last.text += text;
    else runs.push(vec ? { text, font, level, vec: true } : { text, font, level });
  };
}

function math(source, level, push, runs) {
  let at = 0;
  // Аргумент команды или индекса: группа в фигурных скобках либо один знак вместе с его командой.
  const argument = () => {
    while (source[at] === " ") at++;
    if (source[at] === "{") {
      const start = at + 1;
      for (let depth = 0; at < source.length; at++) {
        if (source[at] === "{") depth++;
        else if (source[at] === "}" && !--depth) break;
      }
      return source.slice(start, at++);
    }
    if (source[at] === "\\") {
      const command = /^\\([a-zA-Z]+|.)/.exec(source.slice(at))?.[0] ?? "\\";
      at += command.length;
      return /^\\(text|mathrm|vec)$/.test(command) ? `${command}{${argument()}}` : command;
    }
    return source[at++] ?? "";
  };
  const operand = () => {
    const last = runs.at(-1);
    return Boolean(last) && !/[  (]$/.test(last.text);
  };
  const sign = mark => {
    if (level === 0 && relations.has(mark)) push((runs.length ? nbsp : "") + mark + nbsp, "main", 0);
    else if (level === 0 && binary.has(mark) && operand()) push(thin + mark + thin, "main", 0);
    else push(mark, "main", level);
  };

  while (at < source.length) {
    const mark = source[at];
    if (mark === " ") { at++; continue; }
    if (mark === "_" || mark === "^") {
      at++;
      const inner = argument();
      // Знак градуса уже приподнят в самом шрифте; он тот же, что в подписях «30°» без формулы.
      if (mark === "^" && /^\\(circ|degree)$/.test(inner)) push("°", "text", level);
      else math(inner, mark === "_" ? -1 : 1, push, runs);
      continue;
    }
    if (mark === "{") { math(argument(), level, push, runs); continue; }
    if (mark === "\\") {
      const name = /^\\([a-zA-Z]+|.)/.exec(source.slice(at))?.[1] ?? "";
      at += name.length + 1;
      if (name === "text" || name === "mathrm") push(argument(), "text", level);
      else if (name === "vec") {
        const inner = [];
        math(argument(), level, collector(inner), inner);
        inner.forEach(run => push(run.text, run.font, run.level, true));
      }
      else if (name === "," || name === ";" || name === " ") push(thin, "main", level);
      else if (functions.has(name)) push((operand() ? thin : "") + name + thin, "main", level);
      else if (italic[name]) push(italic[name], "math", level);
      else if (upright[name]) sign(upright[name]);
      continue;
    }
    at++;
    if (/[A-Za-z]/.test(mark)) push(mark, "math", level);
    else if (/[А-Яа-яЁё]/.test(mark)) push(mark, "text", level);
    else if (mark === "°") push(mark, "text", level);
    else sign(mark === "-" ? "−" : mark);
  }
}

export function typeset(label) {
  const runs = [];
  const push = collector(runs);
  String(label).split("$").forEach((part, index) => {
    if (index % 2) math(part, 0, push, runs);
    else push(part, "text", 0);
  });
  return runs;
}
