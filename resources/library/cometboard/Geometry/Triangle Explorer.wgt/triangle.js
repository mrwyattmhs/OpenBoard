/*
 * Triangle Explorer of CometBoard.
 *
 * The three vertices are dragged and the triangle answers: its three angles, its three sides,
 * its perimeter and area, and what kind of triangle it is. The four centres can be shown, with
 * the circle through the vertices, the circle inside it, and the Euler line, which holds three
 * of the centres however the triangle is dragged.
 *
 * The page remembers the triangle and the switches.
 */
"use strict";

const $ = id => document.getElementById(id);
const NAMES = ["A", "B", "C"];

const paper = Geom.paper({ xMin: -10, xMax: 10, yMin: -8, yMax: 8, scale: 30 });
const START = [{ x: -5, y: -3 }, { x: 5, y: -3 }, { x: -1, y: 4 }];

const CENTRES = {
  centroid: { name: "Centroid", colour: "#3f8f2f", mark: "G" },
  circumcentre: { name: "Circumcentre", colour: "#b3261e", mark: "O" },
  incentre: { name: "Incentre", colour: "#1b6fb8", mark: "I" },
  orthocentre: { name: "Orthocentre", colour: "#e9a200", mark: "H" },
};

const state = {
  points: START.map(point => ({ ...point })),
  show: { centroid: false, circumcentre: false, incentre: false, orthocentre: false, euler: false },
  snap: true,
  grid: true,
};

// --- what the page remembers -------------------------------------------------

function remember() {
  if (window.sankore) window.sankore.setPreference("state", JSON.stringify(state));
}

async function restore() {
  if (!window.sankore) return;
  try {
    const saved = JSON.parse(await window.sankore.async.preference("state", "null"));
    if (saved && Array.isArray(saved.points)) Object.assign(state, saved);
  } catch (error) {
    // the page has nothing saved yet
  }
}

// --- the triangle -------------------------------------------------------------

const away = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

function facts() {
  const [A, B, C] = state.points;
  const a = away(B, C), b = away(C, A), c = away(A, B);     // each side faces its vertex
  const area = Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y)) / 2;

  const angle = (opposite, one, other) => {
    const cosine = (one * one + other * other - opposite * opposite) / (2 * one * other);
    return Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
  };

  const angles = [angle(a, b, c), angle(b, c, a), angle(c, a, b)];
  const flat = area < 0.02;

  // the four centres
  const centroid = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
  const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
  const square = point => point.x * point.x + point.y * point.y;
  const circumcentre = flat ? null : {
    x: (square(A) * (B.y - C.y) + square(B) * (C.y - A.y) + square(C) * (A.y - B.y)) / d,
    y: (square(A) * (C.x - B.x) + square(B) * (A.x - C.x) + square(C) * (B.x - A.x)) / d,
  };
  const perimeter = a + b + c;
  const incentre = flat ? null : {
    x: (a * A.x + b * B.x + c * C.x) / perimeter,
    y: (a * A.y + b * B.y + c * C.y) / perimeter,
  };
  // the Euler line holds the orthocentre, the centroid and the circumcentre
  const orthocentre = flat ? null : {
    x: A.x + B.x + C.x - 2 * circumcentre.x,
    y: A.y + B.y + C.y - 2 * circumcentre.y,
  };

  return {
    sides: [a, b, c], angles, area, perimeter, flat,
    centroid, circumcentre, incentre, orthocentre,
    radius: circumcentre ? away(A, circumcentre) : 0,
    inradius: area / (perimeter / 2),
    kind: kindOf(angles, [a, b, c]),
  };
}

// what the triangle is called, by its angles and by its sides
function kindOf(angles, sides) {
  const biggest = Math.max(...angles);
  const byAngle = Math.abs(biggest - 90) < 0.6 ? "right" : biggest > 90 ? "obtuse" : "acute";

  const [p, q, r] = [...sides].sort((one, other) => one - other);
  const same = (one, other) => Math.abs(one - other) < 0.012 * Math.max(one, other);
  const bySide = same(p, q) && same(q, r) ? "equilateral" : same(p, q) || same(q, r) ? "isosceles" : "scalene";

  return bySide === "equilateral" ? "equilateral" : `${byAngle} ${bySide}`;
}

// --- the drawing -----------------------------------------------------------------

// the arc of the angle at a vertex, and its size written outside it
function drawAngle(board, at, toOne, toOther, size, right) {
  const radius = Math.min(30, away(at, toOne) * paper.scale * 0.26, away(at, toOther) * paper.scale * 0.26);
  const one = Math.atan2(paper.toY(toOne.y) - paper.toY(at.y), paper.toX(toOne.x) - paper.toX(at.x));
  const other = Math.atan2(paper.toY(toOther.y) - paper.toY(at.y), paper.toX(toOther.x) - paper.toX(at.x));

  let turn = other - one;
  while (turn <= -Math.PI) turn += 2 * Math.PI;
  while (turn > Math.PI) turn -= 2 * Math.PI;

  const x = paper.toX(at.x), y = paper.toY(at.y);
  const from = { x: x + Math.cos(one) * radius, y: y + Math.sin(one) * radius };
  const to = { x: x + Math.cos(other) * radius, y: y + Math.sin(other) * radius };

  if (right) {
    const step = radius * 0.72;
    const p1 = { x: x + Math.cos(one) * step, y: y + Math.sin(one) * step };
    const p3 = { x: x + Math.cos(other) * step, y: y + Math.sin(other) * step };
    const p2 = { x: p1.x + p3.x - x, y: p1.y + p3.y - y };
    board.appendChild(Geom.place(Geom.svg("path"), {
      d: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`, class: "rightMark",
    }));
  } else {
    board.appendChild(Geom.place(Geom.svg("path"), {
      d: `M ${x} ${y} L ${from.x} ${from.y} A ${radius} ${radius} 0 0 ${turn > 0 ? 1 : 0} ${to.x} ${to.y} Z`,
      class: "angleArc",
    }));
  }

  const middle = one + turn / 2;
  const label = Geom.written(x + Math.cos(middle) * (radius + 20), y + Math.sin(middle) * (radius + 17) + 6,
                             `${Geom.number(size, 1)}\u00b0`, 17, 700);
  label.setAttribute("class", "angleSize");
  board.appendChild(label);
}

function draw() {
  const board = $("board");
  board.setAttribute("viewBox", paper.viewBox);
  board.textContent = "";
  if (state.grid) Geom.grid(board, paper);

  const [A, B, C] = state.points;
  const all = facts();

  board.appendChild(Geom.place(Geom.svg("polygon"), {
    points: Geom.polygonPoints(state.points, paper), class: "tri",
  }));

  // the circles and the Euler line reach past the paper, so they are cut off at its edge
  const clip = Geom.svg("clipPath");
  clip.id = "paperEdge";
  clip.appendChild(Geom.place(Geom.svg("rect"), {
    x: paper.toX(paper.xMin), y: paper.toY(paper.yMax),
    width: (paper.xMax - paper.xMin) * paper.scale, height: (paper.yMax - paper.yMin) * paper.scale,
  }));
  const beyond = Geom.svg("g");
  beyond.setAttribute("clip-path", "url(#paperEdge)");
  board.append(clip, beyond);

  if (!all.flat) {
    // the circles belong to the centres they come from
    if (state.show.circumcentre) {
      beyond.appendChild(Geom.place(Geom.svg("circle"), {
        cx: paper.toX(all.circumcentre.x), cy: paper.toY(all.circumcentre.y),
        r: all.radius * paper.scale, class: "ring", stroke: CENTRES.circumcentre.colour,
      }));
    }
    if (state.show.incentre) {
      beyond.appendChild(Geom.place(Geom.svg("circle"), {
        cx: paper.toX(all.incentre.x), cy: paper.toY(all.incentre.y),
        r: all.inradius * paper.scale, class: "ring", stroke: CENTRES.incentre.colour,
      }));
    }
    if (state.show.euler) {
      const from = all.orthocentre, to = all.circumcentre;
      const dx = to.x - from.x, dy = to.y - from.y;
      const long = Math.hypot(dx, dy) || 1;
      const far = 60 / long;
      beyond.appendChild(Geom.place(Geom.svg("line"), {
        x1: paper.toX(from.x - dx * far), y1: paper.toY(from.y - dy * far),
        x2: paper.toX(to.x + dx * far), y2: paper.toY(to.y + dy * far), class: "eulerLine",
      }));
    }

    drawAngle(board, A, B, C, all.angles[0], Math.abs(all.angles[0] - 90) < 0.6);
    drawAngle(board, B, C, A, all.angles[1], Math.abs(all.angles[1] - 90) < 0.6);
    drawAngle(board, C, A, B, all.angles[2], Math.abs(all.angles[2] - 90) < 0.6);
  }

  // the length of each side, beside its middle and away from the triangle
  const middle = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
  [[B, C, all.sides[0]], [C, A, all.sides[1]], [A, B, all.sides[2]]].forEach(([one, other, size]) => {
    const at = { x: (one.x + other.x) / 2, y: (one.y + other.y) / 2 };
    const outX = at.x - middle.x, outY = at.y - middle.y;
    const long = Math.hypot(outX, outY) || 1;
    const label = Geom.written(paper.toX(at.x) + outX / long * 24, paper.toY(at.y) - outY / long * 24 + 6,
                               Geom.number(size), 16, 700);
    label.setAttribute("class", "sideSize");
    board.appendChild(label);
  });

  if (!all.flat) {
    for (const [key, centre] of Object.entries(CENTRES)) {
      if (!state.show[key]) continue;
      const at = all[key];
      board.appendChild(Geom.place(Geom.svg("circle"), {
        cx: paper.toX(at.x), cy: paper.toY(at.y), r: 7, class: "centreDot", fill: centre.colour,
      }));
      board.appendChild(Geom.place(
        Geom.written(paper.toX(at.x) + 14, paper.toY(at.y) - 11, centre.mark, 17, 700),
        { class: "centreName", fill: centre.colour },
      ));
    }
  }

  state.points.forEach((point, i) => {
    board.appendChild(Geom.place(Geom.svg("circle"), {
      cx: paper.toX(point.x), cy: paper.toY(point.y), r: 9, class: "vertex",
    }));
    board.appendChild(Geom.place(
      Geom.written(paper.toX(point.x) + 16, paper.toY(point.y) - 13, NAMES[i], 20, 700), { class: "name" },
    ));
  });

  drawPanel(all);
  for (const key of Object.keys(state.show)) $(key).classList.toggle("on", state.show[key]);
  $("snap").classList.toggle("on", state.snap);
  $("grid").classList.toggle("on", state.grid);
}

function drawPanel(all) {
  const panel = $("panel");
  panel.textContent = "";

  const heading = text => {
    const element = document.createElement("h3");
    element.textContent = text;
    return element;
  };
  const fact = (name, value) => {
    const row = document.createElement("div");
    row.className = "fact";
    const left = document.createElement("span");
    left.textContent = name;
    const right = document.createElement("span");
    right.textContent = value;
    row.append(left, right);
    return row;
  };

  if (all.flat) {
    const flat = document.createElement("div");
    flat.className = "flat";
    flat.textContent = "The three points are in a line, so there is no triangle. Drag one off the line.";
    panel.append(heading("Kind"), flat);
    return;
  }

  const kind = document.createElement("div");
  kind.className = "kind";
  kind.textContent = all.kind;
  panel.append(heading("Kind"), kind);

  panel.append(heading("Angles"));
  all.angles.forEach((size, i) => panel.appendChild(fact(NAMES[i], `${Geom.number(size, 1)}\u00b0`)));
  panel.appendChild(fact("A + B + C", `${Geom.number(all.angles.reduce((sum, one) => sum + one, 0), 1)}\u00b0`));

  panel.append(heading("Sides"));
  [["a  (BC)", 0], ["b  (CA)", 1], ["c  (AB)", 2]].forEach(([name, i]) =>
    panel.appendChild(fact(name, Geom.number(all.sides[i]))));

  panel.append(heading("Size"));
  panel.appendChild(fact("Perimeter", Geom.number(all.perimeter)));
  panel.appendChild(fact("Area", Geom.number(all.area)));

  const showing = Object.keys(CENTRES).filter(key => state.show[key]);
  if (showing.length) {
    panel.append(heading("Centres"));
    for (const key of showing) {
      const row = document.createElement("div");
      row.className = "key";
      const dot = document.createElement("i");
      dot.style.background = CENTRES[key].colour;
      const text = document.createElement("span");
      text.textContent = `${CENTRES[key].mark} \u2014 ${CENTRES[key].name} ${Geom.pair(all[key].x, all[key].y)}`;
      row.append(dot, text);
      panel.appendChild(row);
    }
  }
}

// --- start ------------------------------------------------------------------------

function setUp() {
  const board = $("board");
  board.setAttribute("viewBox", paper.viewBox);

  Geom.dragging(board, paper, () => state.points, (index, to) => {
    state.points[index].x = to.x;
    state.points[index].y = to.y;
    draw();
  }, { snap: () => state.snap });
  board.addEventListener("pointerup", remember);

  const set = (id, change) => $(id).addEventListener("click", () => { change(); draw(); remember(); });
  for (const key of Object.keys(state.show)) set(key, () => { state.show[key] = !state.show[key]; });
  set("snap", () => {
    state.snap = !state.snap;
    if (state.snap) for (const point of state.points) { point.x = Math.round(point.x); point.y = Math.round(point.y); }
  });
  set("grid", () => { state.grid = !state.grid; });
  set("reset", () => { state.points = START.map(point => ({ ...point })); });
}

(async () => {
  setUp();
  await restore();
  draw();
})();
