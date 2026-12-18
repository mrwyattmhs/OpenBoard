/*
 * The angles of the unit circle and their exact values, shared by the Unit Circle applications
 * of CometBoard. Every application is copied into the documents it is placed in, so each one
 * carries its own copy of this file.
 *
 * A value is written as it is said: "√3/2", "−1/2", "1". Trig.read turns that into a shape the
 * drawing can place, and Trig.draw renders it as a real stacked fraction.
 */
"use strict";

const Trig = (() => {
  const MINUS = "\u2212";   // the minus sign, which is wider than a hyphen

  // the 16 angles of the unit circle, anticlockwise from the positive x axis
  const ANGLES = [
    { deg: 0,   rad: "0",      cos: "1",      sin: "0",      tan: "0" },
    { deg: 30,  rad: "π/6",    cos: "√3/2",   sin: "1/2",    tan: "√3/3" },
    { deg: 45,  rad: "π/4",    cos: "√2/2",   sin: "√2/2",   tan: "1" },
    { deg: 60,  rad: "π/3",    cos: "1/2",    sin: "√3/2",   tan: "√3" },
    { deg: 90,  rad: "π/2",    cos: "0",      sin: "1",      tan: "undefined" },
    { deg: 120, rad: "2π/3",   cos: "−1/2",   sin: "√3/2",   tan: "−√3" },
    { deg: 135, rad: "3π/4",   cos: "−√2/2",  sin: "√2/2",   tan: "−1" },
    { deg: 150, rad: "5π/6",   cos: "−√3/2",  sin: "1/2",    tan: "−√3/3" },
    { deg: 180, rad: "π",      cos: "−1",     sin: "0",      tan: "0" },
    { deg: 210, rad: "7π/6",   cos: "−√3/2",  sin: "−1/2",   tan: "√3/3" },
    { deg: 225, rad: "5π/4",   cos: "−√2/2",  sin: "−√2/2",  tan: "1" },
    { deg: 240, rad: "4π/3",   cos: "−1/2",   sin: "−√3/2",  tan: "√3" },
    { deg: 270, rad: "3π/2",   cos: "0",      sin: "−1",     tan: "undefined" },
    { deg: 300, rad: "5π/3",   cos: "1/2",    sin: "−√3/2",  tan: "−√3" },
    { deg: 315, rad: "7π/4",   cos: "√2/2",   sin: "−√2/2",  tan: "−1" },
    { deg: 330, rad: "11π/6",  cos: "√3/2",   sin: "−1/2",   tan: "−√3/3" },
  ];

  const at = deg => ANGLES.find(angle => angle.deg === ((deg % 360) + 360) % 360);

  // the angle of the circle nearest to a direction in degrees
  function nearest(deg) {
    const wrapped = ((deg % 360) + 360) % 360;
    let best = ANGLES[0];
    let distance = 360;
    for (const angle of ANGLES) {
      const away = Math.min(Math.abs(angle.deg - wrapped), 360 - Math.abs(angle.deg - wrapped));
      if (away < distance) { distance = away; best = angle; }
    }
    return best;
  }

  // an angle on a quadrant line has no triangle to draw
  const onAxis = deg => ((deg % 90) + 90) % 90 === 0;

  // the value without its sign: the length of a side of the triangle
  const size = value => value.replace(/^−/, "");

  // "−√3/2" as something the drawing can place: a whole value, or a numerator over a denominator
  function read(value) {
    const negative = value.startsWith("−");
    const body = negative ? value.slice(1) : value;
    const slash = body.indexOf("/");
    return slash < 0
      ? { sign: negative ? MINUS : "", text: body }
      : { sign: negative ? MINUS : "", num: body.slice(0, slash), den: body.slice(slash + 1) };
  }

  const svg = name => document.createElementNS("http://www.w3.org/2000/svg", name);

  function label(x, y, text, size, weight) {
    const element = svg("text");
    element.setAttribute("x", x);
    element.setAttribute("y", y);
    element.setAttribute("font-size", size);
    element.setAttribute("font-weight", weight || 400);
    element.setAttribute("text-anchor", "middle");
    element.textContent = text;
    return element;
  }

  /**
   * Draws a value centred on (x, y) of a group: a whole number as it is, a fraction as a real
   * fraction with a bar. Returns the group, which the caller has already placed in the drawing
   * (the text has to be in the page to be measured).
   */
  function draw(parent, x, y, value, size, chip) {
    const group = svg("g");
    group.setAttribute("class", "value");
    parent.appendChild(group);
    const shape = read(value);

    if (shape.text !== undefined) {
      group.appendChild(label(x, y + size * 0.36, shape.sign + shape.text, size, 600));
      if (chip) behind(group, size);
      return group;
    }

    const small = size * 0.92;
    const num = label(0, -size * 0.22, shape.num, small, 600);
    const den = label(0, size * 0.98, shape.den, small, 600);
    group.append(num, den);

    const width = Math.max(num.getBBox().width, den.getBBox().width) + size * 0.22;
    const bar = svg("line");
    bar.setAttribute("x1", -width / 2);
    bar.setAttribute("x2", width / 2);
    bar.setAttribute("y1", size * 0.08);
    bar.setAttribute("y2", size * 0.08);
    bar.setAttribute("stroke", "currentColor");
    bar.setAttribute("stroke-width", size * 0.09);
    bar.setAttribute("stroke-linecap", "round");
    group.appendChild(bar);

    let shift = 0;
    if (shape.sign) {
      const sign = label(-width / 2 - size * 0.34, size * 0.08 + small * 0.33, shape.sign, small, 600);
      group.appendChild(sign);
      shift = (size * 0.34 + sign.getBBox().width) / 2;
    }

    group.setAttribute("transform", `translate(${x + shift}, ${y})`);
    if (chip) behind(group, size);
    return group;
  }

  // a white chip behind a value, so that it stays readable over the circle and the marks
  function behind(group, size) {
    const box = group.getBBox();
    const pad = size * 0.16;
    const chip = svg("rect");
    chip.setAttribute("class", "chip");
    chip.setAttribute("x", box.x - pad);
    chip.setAttribute("y", box.y - pad);
    chip.setAttribute("width", box.width + 2 * pad);
    chip.setAttribute("height", box.height + 2 * pad);
    chip.setAttribute("rx", size * 0.25);
    group.insertBefore(chip, group.firstChild);
  }

  return { ANGLES, MINUS, at, nearest, onAxis, size, read, draw, svg, label };
})();
