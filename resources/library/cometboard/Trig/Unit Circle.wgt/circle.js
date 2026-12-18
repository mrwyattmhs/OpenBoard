/*
 * Unit Circle of CometBoard.
 *
 * The terminal point is dragged around the circle and snaps to the sixteen angles of the unit
 * circle. The reference triangle is drawn for every angle off the axes, with the length of each
 * leg, and the coordinates of the point, left blank until they are clicked: the teacher asks
 * the class, then clicks to show the answer.
 *
 * The page remembers the angle and the switches, so a document opens as it was left.
 */
"use strict";

const $ = id => document.getElementById(id);
const svg = Trig.svg;

const R = 100;        // the radius of the circle in drawing units
const AXIS = 140;     // how far the axes reach
const OUT = 26;       // how far outside the circle the angle of each mark is written

const state = {
  deg: 30,
  degrees: true,
  labels: true,
  shown: { legX: false, legY: false, coordX: false, coordY: false },
};

// --- what the page remembers -------------------------------------------------

function remember() {
  if (window.sankore) window.sankore.setPreference("state", JSON.stringify(state));
}

async function restore() {
  if (!window.sankore) return;
  try {
    const saved = JSON.parse(await window.sankore.async.preference("state", "null"));
    if (saved && Number.isFinite(saved.deg)) Object.assign(state, saved);
  } catch (error) {
    // the page has nothing saved yet
  }
}

// --- the drawing -------------------------------------------------------------

const place = (element, attributes) => {
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
};

const line = (x1, y1, x2, y2, klass) =>
  place(svg("line"), { x1, y1, x2, y2, class: klass });

// the point of the drawing for an angle: y grows downwards on a screen
const pointAt = (deg, radius = R) => ({
  x: Math.cos(deg * Math.PI / 180) * radius,
  y: -Math.sin(deg * Math.PI / 180) * radius,
});

function axes(board) {
  for (const at of [-100, -50, 50, 100]) {
    board.append(line(at, -4, at, 4, "tick"), line(-4, at, 4, at, "tick"));
  }
  board.append(place(svg("circle"), { cx: 0, cy: 0, r: R, class: "circle" }));
  board.append(line(-AXIS, 0, AXIS, 0, "axis"), line(0, -AXIS, 0, AXIS, "axis"));
}

// where the length of the vertical leg is written, which the angles make way for
function legYAt(angle) {
  const at = pointAt(angle.deg);
  return offCircle(at.x + (at.x > 0 ? 29 : -29), at.y / 2);
}

// the sixteen angles, each with its name outside the circle
function marks(board, avoid) {
  for (const angle of Trig.ANGLES) {
    const here = angle.deg === state.deg;
    const at = pointAt(angle.deg);
    board.append(place(svg("circle"), { cx: at.x, cy: at.y, r: here ? 0 : 4.5, class: "mark" }));

    if (!state.labels) continue;
    const out = pointAt(angle.deg, R + OUT + (state.degrees ? 0 : 4));
    // the length of a leg is written out here: leave it the room
    if (avoid && Math.hypot(out.x - avoid.x, out.y - avoid.y) < 42) continue;
    const group = svg("g");
    group.setAttribute("class", `markLabel${here ? " here" : ""}`);
    board.appendChild(group);
    if (state.degrees) {
      group.appendChild(Trig.label(out.x, out.y + 5, `${angle.deg}°`, 14, here ? 700 : 400));
    } else {
      Trig.draw(group, out.x, out.y, angle.rad, 13);
    }
  }
}

// the right triangle under the terminal point, with a blank for the length of each leg
function triangle(board, angle) {
  const at = pointAt(angle.deg);
  const corner = { x: at.x, y: 0 };

  board.append(place(svg("polygon"), { points: `0,0 ${corner.x},0 ${at.x},${at.y}`, class: "face" }));
  board.append(line(0, 0, corner.x, 0, "leg"), line(corner.x, 0, at.x, at.y, "leg"));

  // the square of the right angle, turned towards the triangle
  const side = 13;
  const stepX = Math.sign(-corner.x) * side;
  const stepY = Math.sign(at.y) * side;
  board.append(place(svg("path"), {
    d: `M ${corner.x + stepX} 0 L ${corner.x + stepX} ${stepY} L ${corner.x} ${stepY}`,
    class: "square",
  }));

  // the lengths: beside each leg, on the far side from the triangle
  blank(board, corner.x / 2, at.y > 0 ? -27 : 27, Trig.size(angle.cos), "legX", "leg");
  const beside = legYAt(angle);
  blank(board, beside.x, beside.y, Trig.size(angle.sin), "legY", "leg");

  // the hypotenuse is always 1, just outside the middle of the radius
  const away = Math.hypot(-corner.x / 2, at.y / 2) || 1;
  const group = Trig.draw(board, at.x / 2 + (-corner.x / 2 / away) * 18, at.y / 2 + (at.y / 2 / away) * 18, "1", 20, true);
  group.classList.add("leg");
}

// a point moved off the line of the circle, outwards, when it would sit on it
function offCircle(x, y) {
  const radius = Math.hypot(x, y);
  if (radius < R - 17 || radius > R + 17) return { x, y };
  const scale = (R + 17) / (radius || 1);
  return { x: x * scale, y: y * scale };
}

// a value which is hidden until it is clicked
function blank(board, x, y, value, key, klass) {
  if (state.shown[key]) {
    const group = Trig.draw(board, x, y, value, 21, Boolean(klass));
    if (klass) group.classList.add(klass);
    return;
  }

  const group = svg("g");
  group.setAttribute("class", "blank");
  group.dataset.key = key;
  group.append(
    place(svg("rect"), { x: x - 17, y: y - 16, width: 34, height: 32, rx: 7 }),
    Trig.label(x, y + 8, "?", 22, 700),
  );
  board.appendChild(group);
}

// the arc which the angle opens, from the positive x axis round to the terminal side
function arc(board, angle) {
  if (angle.deg === 0) return;
  const radius = 30;
  const to = pointAt(angle.deg, radius);
  const sweep = angle.deg > 180 ? 1 : 0;
  board.append(place(svg("path"), {
    d: `M ${radius} 0 A ${radius} ${radius} 0 ${sweep} 0 ${to.x} ${to.y}`,
    class: "arc",
  }));
}

// the angle itself, in the corner where nothing else is drawn
function angleShown(board, angle) {
  const group = svg("g");
  group.setAttribute("class", "angleLabel");
  board.appendChild(group);
  group.appendChild(Trig.label(-150, -126, "θ =", 22, 600));
  if (state.degrees) group.appendChild(Trig.label(-95, -126, `${angle.deg}°`, 24, 700));
  else Trig.draw(group, -98, -134, angle.rad, 22);
}

// the coordinates of the point, under the circle
function coordinates(board, angle) {
  board.appendChild(place(Trig.label(0, 168, "( cos θ , sin θ )", 15), { class: "hint" }));
  board.appendChild(Trig.label(-86, 209, "(", 34, 400));
  board.appendChild(Trig.label(0, 207, ",", 30, 400));
  board.appendChild(Trig.label(86, 209, ")", 34, 400));
  blank(board, -46, 200, angle.cos, "coordX");
  blank(board, 42, 200, angle.sin, "coordY");
}

function render() {
  const board = $("board");
  board.textContent = "";
  const angle = Trig.at(state.deg);

  axes(board);
  marks(board, Trig.onAxis(state.deg) ? null : legYAt(angle));
  arc(board, angle);
  if (!Trig.onAxis(state.deg)) triangle(board, angle);

  const at = pointAt(state.deg);
  board.append(line(0, 0, at.x, at.y, "radius"));
  angleShown(board, angle);
  coordinates(board, angle);
  board.append(place(svg("circle"), { cx: at.x, cy: at.y, r: 9, class: "point" }));

  $("asDegrees").classList.toggle("on", state.degrees);
  $("asRadians").classList.toggle("on", !state.degrees);
  $("showLabels").classList.toggle("on", state.labels);
}

// --- moving the point --------------------------------------------------------

let dragging = false;

// where a pointer is, in the coordinates of the drawing
function inDrawing(event) {
  const board = $("board");
  const point = new DOMPoint(event.clientX, event.clientY);
  return point.matrixTransform(board.getScreenCTM().inverse());
}

function goTo(event) {
  const at = inDrawing(event);
  const deg = Math.atan2(-at.y, at.x) * 180 / Math.PI;
  const angle = Trig.nearest(deg);
  if (angle.deg === state.deg) return;
  state.deg = angle.deg;
  state.shown = { legX: false, legY: false, coordX: false, coordY: false };
  render();
  remember();
}

function onPointerDown(event) {
  const hidden = event.target.closest(".blank");
  if (hidden) {
    state.shown[hidden.dataset.key] = true;
    render();
    remember();
    return;
  }

  dragging = true;
  $("board").setPointerCapture(event.pointerId);
  goTo(event);
  event.preventDefault();
}

// --- start -------------------------------------------------------------------

function setUp() {
  const board = $("board");
  board.addEventListener("pointerdown", onPointerDown);
  board.addEventListener("pointermove", event => { if (dragging) goTo(event); });
  board.addEventListener("pointerup", () => { dragging = false; });
  board.addEventListener("pointercancel", () => { dragging = false; });

  const set = (id, change) => $(id).addEventListener("click", () => { change(); render(); remember(); });
  set("asDegrees", () => { state.degrees = true; });
  set("asRadians", () => { state.degrees = false; });
  set("showLabels", () => { state.labels = !state.labels; });
  set("revealAll", () => { for (const key of Object.keys(state.shown)) state.shown[key] = true; });
  set("blankAll", () => { for (const key of Object.keys(state.shown)) state.shown[key] = false; });
}

(async () => {
  setUp();
  render();
  await restore();
  render();
})();
