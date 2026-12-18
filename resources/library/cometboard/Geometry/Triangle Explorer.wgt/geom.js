/*
 * The drawing of the Geometry applications of CometBoard: the paper it is drawn on, the
 * grid, the text and the points which can be dragged.
 *
 * Every application is copied into the documents it is placed in, so each one carries its own
 * copy of this file.
 */
"use strict";

const Geom = (() => {
  const MINUS = "\u2212";
  const svg = name => document.createElementNS("http://www.w3.org/2000/svg", name);

  const place = (element, attributes) => {
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  };

  function label(x, y, text, size, weight) {
    return place(svg("text"), {
      x, y, "font-size": size, "font-weight": weight || 400, "text-anchor": "middle",
    });
  }

  const written = (x, y, text, size, weight) => {
    const element = label(x, y, text, size, weight);
    element.textContent = text;
    return element;
  };

  // a number as it is read out: no trailing zeros, a real minus sign
  function number(value, places = 2) {
    if (!Number.isFinite(value)) return "—";
    const rounded = Number(value.toFixed(places));
    const text = Object.is(rounded, -0) ? "0" : String(rounded);
    return text.replace("-", MINUS);
  }

  const pair = (x, y) => `(${number(x)}, ${number(y)})`;

  /**
   * The paper: it turns the coordinates of the lesson into the coordinates of the drawing.
   * One unit is `scale` units of the drawing, and y grows upwards as it should.
   */
  function paper({ xMin = -10, xMax = 10, yMin = -10, yMax = 10, scale = 28, pad = 26 }) {
    const width = (xMax - xMin) * scale + 2 * pad;
    const height = (yMax - yMin) * scale + 2 * pad;
    return {
      xMin, xMax, yMin, yMax, scale, width, height,
      toX: x => (x - xMin) * scale + pad,
      toY: y => (yMax - y) * scale + pad,
      fromX: px => (px - pad) / scale + xMin,
      fromY: py => yMax - (py - pad) / scale,
      viewBox: `0 0 ${width} ${height}`,
    };
  }

  // the squared paper, with the axes and their numbers
  function grid(board, paper, { numbers = true, every = 2 } = {}) {
    const lines = svg("g");
    board.appendChild(lines);

    for (let x = Math.ceil(paper.xMin); x <= paper.xMax; x++) {
      lines.appendChild(place(svg("line"), {
        x1: paper.toX(x), x2: paper.toX(x), y1: paper.toY(paper.yMax), y2: paper.toY(paper.yMin),
        class: x === 0 ? "axis" : "grid",
      }));
    }
    for (let y = Math.ceil(paper.yMin); y <= paper.yMax; y++) {
      lines.appendChild(place(svg("line"), {
        x1: paper.toX(paper.xMin), x2: paper.toX(paper.xMax), y1: paper.toY(y), y2: paper.toY(y),
        class: y === 0 ? "axis" : "grid",
      }));
    }

    if (!numbers) return;
    const marks = svg("g");
    marks.setAttribute("class", "gridNumber");
    board.appendChild(marks);

    for (let x = Math.ceil(paper.xMin / every) * every; x <= paper.xMax; x += every) {
      if (x === 0) continue;
      marks.appendChild(written(paper.toX(x), paper.toY(0) + 15, number(x), 12));
    }
    for (let y = Math.ceil(paper.yMin / every) * every; y <= paper.yMax; y += every) {
      if (y === 0) continue;
      marks.appendChild(written(paper.toX(0) - 11, paper.toY(y) + 4, number(y), 12));
    }
  }

  const polygonPoints = (points, paper) =>
    points.map(point => `${paper.toX(point.x)},${paper.toY(point.y)}`).join(" ");

  /**
   * Dragging: on a press the nearest point within reach is taken, and `moved` is called with
   * its number and where it has gone, in the coordinates of the lesson.
   */
  function dragging(board, paper, points, moved, { reach = 26, snap = () => false } = {}) {
    let held = -1;

    const at = event => {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(board.getScreenCTM().inverse());
      return { x: paper.fromX(point.x), y: paper.fromY(point.y), px: point.x, py: point.y };
    };

    board.addEventListener("pointerdown", event => {
      const here = at(event);
      let best = reach;
      held = -1;
      points().forEach((point, index) => {
        const away = Math.hypot(paper.toX(point.x) - here.px, paper.toY(point.y) - here.py);
        if (away < best) { best = away; held = index; }
      });
      if (held < 0) return;
      board.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    const move = event => {
      if (held < 0) return;
      const here = at(event);
      const x = Math.max(paper.xMin, Math.min(paper.xMax, here.x));
      const y = Math.max(paper.yMin, Math.min(paper.yMax, here.y));
      moved(held, snap() ? { x: Math.round(x), y: Math.round(y) } : { x, y });
    };

    board.addEventListener("pointermove", move);
    board.addEventListener("pointerup", () => { held = -1; });
    board.addEventListener("pointercancel", () => { held = -1; });
  }

  return { MINUS, svg, place, written, number, pair, paper, grid, polygonPoints, dragging };
})();
