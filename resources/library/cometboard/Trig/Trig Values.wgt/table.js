/*
 * Trig Values of CometBoard: the table of the unit circle, blank until it is filled in.
 *
 * Every value starts hidden. Clicking one shows it, clicking an angle shows its whole row and
 * clicking a heading shows the whole column, so the table can be filled in with the class in
 * whatever order the lesson takes. The page remembers what has been shown.
 */
"use strict";

const $ = id => document.getElementById(id);
const COLUMNS = ["sin", "cos", "tan"];

const state = { degrees: true, shown: {} };

// --- what the page remembers -------------------------------------------------

function remember() {
  if (window.sankore) window.sankore.setPreference("state", JSON.stringify(state));
}

async function restore() {
  if (!window.sankore) return;
  try {
    const saved = JSON.parse(await window.sankore.async.preference("state", "null"));
    if (saved && saved.shown) Object.assign(state, saved);
  } catch (error) {
    // the page has nothing saved yet
  }
}

// --- the values as they are written ------------------------------------------

// "−√3/2" written as a real fraction
function valueHtml(value) {
  const shape = Trig.read(value);
  const body = shape.text !== undefined
    ? shape.text
    : `<span class="frac"><span class="over">${shape.num}</span><span class="under">${shape.den}</span></span>`;
  return shape.sign ? `<span class="neg">${Trig.MINUS}${body}</span>` : body;
}

const angleHtml = angle => state.degrees ? `${angle.deg}°` : valueHtml(angle.rad);

// --- the table ---------------------------------------------------------------

function cell(klass, html, onClick) {
  const box = document.createElement("div");
  box.className = `cell ${klass}`;
  box.innerHTML = html;
  if (onClick) box.addEventListener("click", onClick);
  return box;
}

const key = (deg, column) => `${deg}.${column}`;

function show(keys) {
  for (const one of keys) state.shown[one] = true;
  draw();
  remember();
}

function draw() {
  const tables = $("tables");
  tables.textContent = "";

  for (const part of [0, 1]) {
    const half = document.createElement("div");
    half.className = "half";
    tables.appendChild(half);

    half.appendChild(cell("head", "θ", () => show(Trig.ANGLES.map(a => COLUMNS.map(c => key(a.deg, c))).flat())));
    for (const column of COLUMNS) {
      half.appendChild(cell("head", `${column} θ`,
        () => show(Trig.ANGLES.map(angle => key(angle.deg, column)))));
    }

    for (const angle of Trig.ANGLES.slice(part * 8, part * 8 + 8)) {
      half.appendChild(cell("angle", angleHtml(angle),
        () => show(COLUMNS.map(column => key(angle.deg, column)))));

      for (const column of COLUMNS) {
        const here = key(angle.deg, column);
        if (state.shown[here]) {
          const value = angle[column];
          half.appendChild(cell("value", value === "undefined" ? "—" : valueHtml(value)));
        } else {
          half.appendChild(cell("blank", "?", () => show([here])));
        }
      }
    }
  }

  $("asDegrees").classList.toggle("on", state.degrees);
  $("asRadians").classList.toggle("on", !state.degrees);
  fit();
}

// the largest text at which the whole table still fits the window
function fit() {
  const tables = $("tables");
  if (!tables.clientHeight) return;

  const fits = size => {
    tables.style.fontSize = `${size}px`;
    return tables.scrollHeight <= tables.clientHeight + 1 && tables.scrollWidth <= tables.clientWidth + 1;
  };

  let low = 8, high = 40;
  if (fits(high)) return;
  while (high - low > 0.4) {
    const middle = (low + high) / 2;
    if (fits(middle)) low = middle;
    else high = middle;
  }
  fits(low);
}

// --- start --------------------------------------------------------------------

function setUp() {
  const set = (id, change) => $(id).addEventListener("click", () => { change(); draw(); remember(); });
  set("asDegrees", () => { state.degrees = true; });
  set("asRadians", () => { state.degrees = false; });
  set("revealAll", () => {
    for (const angle of Trig.ANGLES) for (const column of COLUMNS) state.shown[key(angle.deg, column)] = true;
  });
  set("blankAll", () => { state.shown = {}; });
  new ResizeObserver(fit).observe($("tables"));
}

(async () => {
  setUp();
  await restore();
  draw();
})();
