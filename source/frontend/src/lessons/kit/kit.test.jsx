import fs from "fs";
import path from "path";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { Figure, Label, Prop, propSize, props, tokens, typeset } from "./index";
import { cssName } from "./palette";

const run = (text, font, level = 0) => ({ text, font, level });
const nbsp = " ", thin = " ";

describe("typeset", () => {
  test("a quantity symbol is an italic letter with a real subscript", () => {
    expect(typeset("$v_x$")).toEqual([run("v", "math"), run("x", "math", -1)]);
    expect(typeset("$E_k$")).toEqual([run("E", "math"), run("k", "math", -1)]);
    expect(typeset("$F_1$")).toEqual([run("F", "math"), run("1", "main", -1)]);
    expect(typeset("$v^2$")).toEqual([run("v", "math"), run("2", "main", 1)]);
  });

  test("words and units stay upright, around and inside a formula", () => {
    expect(typeset("48 м")).toEqual([run("48 м", "text")]);
    expect(typeset("$V$, л")).toEqual([run("V", "math"), run(", л", "text")]);
    expect(typeset("$F_{\\text{тр}}$ = 6 Н")).toEqual([run("F", "math"), run("тр", "text", -1), run(" = 6 Н", "text")]);
    expect(typeset("$F_\\text{тр}$")).toEqual([run("F", "math"), run("тр", "text", -1)]);
    // A Cyrillic index typed without \text is still a word, not a variable.
    expect(typeset("$U_{ист}$")).toEqual([run("U", "math"), run("ист", "text", -1)]);
  });

  test("a vector keeps its arrow as a mark on the letter, with or without braces", () => {
    expect(typeset("$\\vec F$")).toEqual([{ ...run("F", "math"), vec: true }]);
    expect(typeset("$\\vec{v}$")).toEqual([{ ...run("v", "math"), vec: true }]);
    expect(typeset("$m\\vec g$")).toEqual([run("m", "math"), { ...run("g", "math"), vec: true }]);
    expect(typeset("$\\vec F_{\\text{эл}}$")).toEqual([{ ...run("F", "math"), vec: true }, run("эл", "text", -1)]);
  });

  test("Greek letters, signs and functions follow the lesson's TeX", () => {
    expect(typeset("$v_\\perp$")).toEqual([run("v", "math"), run("⊥", "main", -1)]);
    expect(typeset("$\\alpha$")).toEqual([run("α", "math")]);
    expect(typeset("$\\Delta V$")).toEqual([run("Δ", "main"), run("V", "math")]);
    expect(typeset("$30^\\circ$")).toEqual([run("30", "main"), run("°", "text")]);
    expect(typeset("$T = \\text{const}$")).toEqual([run("T", "math"), run(`${nbsp}=${nbsp}`, "main"), run("const", "text")]);
    expect(typeset("$v \\sin 30^\\circ$")).toEqual([run("v", "math"), run(`${thin}sin${thin}30`, "main"), run("°", "text")]);
    // A relation that opens the label has no space before it.
    expect(typeset("$= 3a$")).toEqual([run(`=${nbsp}3`, "main"), run("a", "math")]);
    expect(typeset("$p_2 - p_1$").map(part => part.text).join("")).toBe(`p2${thin}−${thin}p1`);
    expect(typeset("$-600$")).toEqual([run("−600", "main")]);
  });

  test("no Unicode subscript or superscript characters come out", () => {
    const labels = ["$v_x$", "$E_k$", "$F_1$", "$x^2$", "$\\vec F_{\\text{тр}}$", "$v_\\perp = v\\sin 30^\\circ$", "$V/3$, $3p$"];
    for (const label of labels) {
      const text = typeset(label).map(part => part.text).join("");
      expect(text).not.toMatch(/[⁰-₟ᵢ-ᵪ²³¹]/);
    }
  });
});

describe("rendered", () => {
  let host, root, priorAct;
  beforeEach(() => {
    priorAct = global.IS_REACT_ACT_ENVIRONMENT;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    global.IS_REACT_ACT_ENVIRONMENT = priorAct;
  });

  test("a figure renders without ResizeObserver and names itself for assistive technology", () => {
    expect(typeof global.ResizeObserver).toBe("undefined");
    act(() => root.render(<Figure title="Сила трения" desc="Брусок на столе" sheet="strip" tone="sand" />));
    const svg = host.querySelector("svg.fig");
    expect(svg.getAttribute("viewBox")).toBe("0 0 320 136");
    expect(svg.style.getPropertyValue("--fig-k")).toBe("1");
    expect(document.getElementById(svg.getAttribute("aria-labelledby")).textContent).toBe("Сила трения");
    expect(document.getElementById(svg.getAttribute("aria-describedby")).textContent).toBe("Брусок на столе");
  });

  test("a label draws the symbol with tspans and a vector arrow as a path", () => {
    act(() => root.render(<Figure title="Подпись"><Label x={10} y={20} text={"$\\vec F_{\\text{тр}}$ = 6 Н"} /></Figure>));
    const spans = [...host.querySelectorAll("text.fig-label tspan")];
    expect(spans.map(span => span.textContent)).toEqual(["F", "тр", " = 6 Н"]);
    expect(spans[0].getAttribute("class")).toBe("fig-math");
    // The index is lowered and the next word returns to the line.
    expect(parseFloat(spans[1].getAttribute("dy"))).toBeGreaterThan(0);
    expect(parseFloat(spans[2].getAttribute("dy"))).toBeLessThan(0);
    expect(host.querySelectorAll("text.fig-label + path.fig-hair")).toHaveLength(1);
  });

  test("a raster prop keeps the proportions of its source", () => {
    for (const [name, [, width, height]] of Object.entries(props)) {
      const byWidth = propSize(name, { width: 100 }), boxed = propSize(name, { width: 100, height: 100 });
      expect(byWidth.width / byWidth.height).toBeCloseTo(width / height, 6);
      expect(boxed.width / boxed.height).toBeCloseTo(width / height, 6);
      expect(Math.max(boxed.width, boxed.height)).toBeCloseTo(100, 6);
    }
    act(() => root.render(<Figure title="Ящик"><Prop name="wood-crate" x={50} y={80} width={41.2} anchor="bottom" /></Figure>));
    const image = host.querySelector("image.fig-prop");
    expect([image.getAttribute("x"), image.getAttribute("y"), image.getAttribute("width"), image.getAttribute("height")].map(Number))
      .toEqual([50 - 20.6, 80 - 32, 41.2, 32].map(value => expect.closeTo(value, 6)));
    expect(() => propSize("nope", { width: 10 })).toThrow();
  });
});

test("kit.css declares every palette token with the value from palette.js", () => {
  const css = fs.readFileSync(path.join(__dirname, "kit.css"), "utf8");
  const root = css.slice(css.indexOf(".fig {"));
  const declared = Object.fromEntries([...root.slice(0, root.indexOf("}")).matchAll(/(--fig-[a-z-]+):(#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value]));
  expect(declared).toEqual(Object.fromEntries(Object.entries(tokens).map(([name, value]) => [cssName(name), value])));
});
