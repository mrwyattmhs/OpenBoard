/*
 * Seating charts of Random Seats.
 *
 * A chart is a picture of the room with numbered seats: the picture, and for every seat its
 * number and its box on the picture (left, top, width, height as fractions of the picture).
 * The names of a shuffle go into the boxes of the same numbers.
 *
 * CometBoard has two charts of the classroom of the teacher, Tables and Rows, drawn from their
 * seats. The teacher adds charts in the chart builder, kept as their seats only and drawn the
 * same way, or from a picture of the room, kept inside the saved chart. The charts are kept
 * with the classes (classes.js).
 */
"use strict";

const SeatingChart = (() => {
  const CHARTS_KEY = "charts";
  const CHOSEN_KEY = "chartChosen";
  const LARGEST_PICTURE = 1400;      // pixels, wider pictures are made smaller before saving
  const DETECTION_WIDTH = 900;       // pixels, the picture is searched at this size

  // the seats of the classroom in tables: groups of desks of 4, and one of 6
  const TABLES_SEATS = [
    { n: 1, x: 0.0220, y: 0.0667, w: 0.0806, h: 0.1222 },
    { n: 2, x: 0.1062, y: 0.0667, w: 0.0879, h: 0.1222 },
    { n: 3, x: 0.0220, y: 0.1926, w: 0.0806, h: 0.1333 },
    { n: 4, x: 0.1062, y: 0.1926, w: 0.0879, h: 0.1333 },
    { n: 5, x: 0.0281, y: 0.5315, w: 0.0806, h: 0.1222 },
    { n: 6, x: 0.1111, y: 0.5315, w: 0.0879, h: 0.1222 },
    { n: 7, x: 0.0281, y: 0.6574, w: 0.0806, h: 0.1333 },
    { n: 8, x: 0.1111, y: 0.6593, w: 0.0879, h: 0.1315 },
    { n: 9, x: 0.2784, y: 0.0704, w: 0.0794, h: 0.1222 },
    { n: 10, x: 0.3614, y: 0.0704, w: 0.0879, h: 0.1241 },
    { n: 11, x: 0.2784, y: 0.1963, w: 0.0794, h: 0.1333 },
    { n: 12, x: 0.3614, y: 0.1981, w: 0.0879, h: 0.1315 },
    { n: 13, x: 0.2833, y: 0.5315, w: 0.0794, h: 0.1222 },
    { n: 14, x: 0.3675, y: 0.5315, w: 0.0867, h: 0.1241 },
    { n: 15, x: 0.2833, y: 0.6593, w: 0.0794, h: 0.1333 },
    { n: 16, x: 0.3675, y: 0.6593, w: 0.0867, h: 0.1333 },
    { n: 17, x: 0.2821, y: 0.8000, w: 0.0806, h: 0.1315 },
    { n: 18, x: 0.3675, y: 0.8000, w: 0.0879, h: 0.1315 },
    { n: 19, x: 0.5311, y: 0.0759, w: 0.0806, h: 0.1222 },
    { n: 20, x: 0.6154, y: 0.0759, w: 0.0879, h: 0.1222 },
    { n: 21, x: 0.5311, y: 0.2019, w: 0.0806, h: 0.1333 },
    { n: 22, x: 0.6154, y: 0.2037, w: 0.0879, h: 0.1315 },
    { n: 23, x: 0.5238, y: 0.5296, w: 0.0806, h: 0.1222 },
    { n: 24, x: 0.6068, y: 0.5296, w: 0.0879, h: 0.1222 },
    { n: 25, x: 0.5238, y: 0.6556, w: 0.0806, h: 0.1333 },
    { n: 26, x: 0.6068, y: 0.6556, w: 0.0879, h: 0.1333 },
    { n: 27, x: 0.8156, y: 0.3852, w: 0.0794, h: 0.1222 },
    { n: 28, x: 0.8987, y: 0.3852, w: 0.0879, h: 0.1241 },
    { n: 29, x: 0.8156, y: 0.5130, w: 0.0794, h: 0.1333 },
    { n: 30, x: 0.8987, y: 0.5130, w: 0.0879, h: 0.1333 },
  ];

  // the seats of the classroom in rows of single desks
  const ROWS_SEATS = [
    { n: 1, x: 0.0430, y: 0.0599, w: 0.0937, h: 0.1231 },
    { n: 2, x: 0.0456, y: 0.1980, w: 0.0949, h: 0.1248 },
    { n: 3, x: 0.1430, y: 0.0599, w: 0.0949, h: 0.1248 },
    { n: 4, x: 0.1468, y: 0.1997, w: 0.0937, h: 0.1248 },
    { n: 5, x: 0.0456, y: 0.3411, w: 0.0937, h: 0.1248 },
    { n: 6, x: 0.1456, y: 0.3428, w: 0.0949, h: 0.1231 },
    { n: 7, x: 0.0468, y: 0.4875, w: 0.0949, h: 0.1231 },
    { n: 8, x: 0.1481, y: 0.4875, w: 0.0937, h: 0.1248 },
    { n: 9, x: 0.2519, y: 0.0616, w: 0.0937, h: 0.1248 },
    { n: 10, x: 0.3582, y: 0.0632, w: 0.0949, h: 0.1231 },
    { n: 11, x: 0.2544, y: 0.2013, w: 0.0949, h: 0.1231 },
    { n: 12, x: 0.3620, y: 0.2013, w: 0.0937, h: 0.1248 },
    { n: 13, x: 0.2544, y: 0.3428, w: 0.0937, h: 0.1248 },
    { n: 14, x: 0.2557, y: 0.4892, w: 0.0949, h: 0.1231 },
    { n: 15, x: 0.3608, y: 0.3444, w: 0.0949, h: 0.1231 },
    { n: 16, x: 0.3633, y: 0.4892, w: 0.0937, h: 0.1248 },
    { n: 17, x: 0.2557, y: 0.6223, w: 0.0937, h: 0.1231 },
    { n: 18, x: 0.2544, y: 0.7621, w: 0.0937, h: 0.1248 },
    { n: 19, x: 0.3633, y: 0.6240, w: 0.0937, h: 0.1248 },
    { n: 20, x: 0.3633, y: 0.7654, w: 0.0949, h: 0.1231 },
    { n: 21, x: 0.4646, y: 0.0632, w: 0.0937, h: 0.1248 },
    { n: 22, x: 0.4671, y: 0.2030, w: 0.0949, h: 0.1231 },
    { n: 23, x: 0.5709, y: 0.0649, w: 0.0949, h: 0.1231 },
    { n: 24, x: 0.5747, y: 0.2030, w: 0.0937, h: 0.1248 },
    { n: 25, x: 0.4671, y: 0.3444, w: 0.0937, h: 0.1248 },
    { n: 26, x: 0.5747, y: 0.3461, w: 0.0937, h: 0.1231 },
    { n: 27, x: 0.4696, y: 0.4908, w: 0.0937, h: 0.1231 },
    { n: 28, x: 0.5759, y: 0.4908, w: 0.0937, h: 0.1248 },
    { n: 29, x: 0.7823, y: 0.2097, w: 0.0937, h: 0.1248 },
    { n: 30, x: 0.8848, y: 0.2097, w: 0.0937, h: 0.1248 },
    { n: 31, x: 0.7797, y: 0.3444, w: 0.0937, h: 0.1231 },
    { n: 32, x: 0.8835, y: 0.3461, w: 0.0937, h: 0.1248 },
  ];

  // the size of the drawing of a chart from its seats, unless the chart gives its own
  const DRAWING_WIDTH = 800;
  const DRAWING_HEIGHT = 600;

  // A picture drawn from seats: thin lines around each seat, the number of each seat in its
  // corner, and with `tables`, thick lines around each group of desks (seats touching each other).
  function drawnPicture(seats, width, height, tables) {
    const boxes = seats.map(seat => ({
      n: seat.n, x: seat.x * width, y: seat.y * height, w: seat.w * width, h: seat.h * height,
    }));

    const groups = [];
    for (const box of boxes) {
      const gapX = 0.006 * width, gapY = 0.006 * height;
      const touches = group => box.x <= group.x + group.w + gapX && group.x <= box.x + box.w + gapX
                            && box.y <= group.y + group.h + gapY && group.y <= box.y + box.h + gapY;
      const group = groups.find(touches);
      if (group) {
        const right = Math.max(group.x + group.w, box.x + box.w);
        const bottom = Math.max(group.y + group.h, box.y + box.h);
        group.x = Math.min(group.x, box.x);
        group.y = Math.min(group.y, box.y);
        group.w = right - group.x;
        group.h = bottom - group.y;
      } else {
        groups.push({ x: box.x, y: box.y, w: box.w, h: box.h });
      }
    }

    const rectangle = (box, line, margin) =>
      `<rect x="${(box.x - margin).toFixed(1)}" y="${(box.y - margin).toFixed(1)}" ` +
      `width="${(box.w + 2 * margin).toFixed(1)}" height="${(box.h + 2 * margin).toFixed(1)}" ` +
      `fill="none" stroke="#000" stroke-width="${line}"/>`;
    const number = box =>
      `<text x="${(box.x + 6).toFixed(1)}" y="${(box.y + 18).toFixed(1)}" ` +
      `font-family="Arial, sans-serif" font-size="14">${box.n}</text>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
      `viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#fff"/>` +
      boxes.map(box => rectangle(box, 2, 1)).join("") +
      (tables ? groups.map(group => rectangle(group, 4, 2)).join("") : "") +
      boxes.map(number).join("") + "</svg>";

    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // --- charts ----------------------------------------------------------------

  // A chart: { name, seats } and either `image`, its picture, or `width` and `height`, the size
  // of its drawing, and `tables`, whether touching seats are drawn as tables.
  function isChart(chart) {
    return Boolean(chart && chart.name && Array.isArray(chart.seats) && (chart.image || chart.seats.length));
  }

  // a chart without picture gets the drawing of its seats, and can be changed in the builder
  function withPicture(chart) {
    if (chart.image) return chart;
    const width = chart.width || DRAWING_WIDTH, height = chart.height || DRAWING_HEIGHT;
    return { ...chart, width, height, built: true, image: drawnPicture(chart.seats, width, height, chart.tables !== false) };
  }

  const BUILT_IN = [
    withPicture({ name: "Tables", builtIn: true, width: 819, height: 540, tables: true, seats: TABLES_SEATS }),
    withPicture({ name: "Rows", builtIn: true, width: 790, height: 601, tables: false, seats: ROWS_SEATS }),
  ];
  const DEFAULT_CHART = BUILT_IN[0];

  async function savedCharts() {
    const charts = await ClassLists.readJson(CHARTS_KEY, []);
    return Array.isArray(charts) ? charts.filter(isChart) : [];
  }

  async function all() {
    return [...BUILT_IN, ...(await savedCharts()).map(withPicture)];
  }

  function isBuiltInName(name) {
    return BUILT_IN.some(chart => chart.name === name);
  }

  async function find(name) {
    return (await all()).find(chart => chart.name === name) || DEFAULT_CHART;
  }

  async function save(chart) {
    const charts = await savedCharts();
    const index = charts.findIndex(existing => existing.name === chart.name);
    if (index >= 0) charts[index] = chart;
    else charts.push(chart);
    return ClassLists.writeJson(CHARTS_KEY, charts);
  }

  async function remove(name) {
    return ClassLists.writeJson(CHARTS_KEY, (await savedCharts()).filter(chart => chart.name !== name));
  }

  async function chosen() {
    return ClassLists.readJson(CHOSEN_KEY, DEFAULT_CHART.name);
  }

  function setChosen(name) {
    return ClassLists.writeJson(CHOSEN_KEY, name);
  }

  // --- pictures --------------------------------------------------------------

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("not a picture"));
      image.src = source;
    });
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  // the picture drawn on white (transparent parts would turn black) at most `width` wide
  function drawOnWhite(image, width) {
    const scale = Math.min(1, width / image.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  // a picture file as the picture of a chart: not too large, so that it is quick to save
  async function pictureFromFile(file) {
    const image = await loadImage(await readFile(file));
    const canvas = drawOnWhite(image, LARGEST_PICTURE);
    let picture = canvas.toDataURL("image/png");
    // photos are much smaller as JPEG; drawings stay sharper as PNG
    if (picture.length > 700000) picture = canvas.toDataURL("image/jpeg", 0.85);
    return picture;
  }

  // --- finding the boxes on a picture ----------------------------------------

  // the brightness separating lines from paper (Otsu's method)
  function threshold(histogram, total) {
    let sum = 0;
    for (let i = 0; i < 256; i++) sum += i * histogram[i];
    let sumDark = 0, dark = 0, best = 0, chosenLevel = 128;
    for (let i = 0; i < 256; i++) {
      dark += histogram[i];
      if (dark === 0) continue;
      const light = total - dark;
      if (light === 0) break;
      sumDark += i * histogram[i];
      const between = dark * light * (sumDark / dark - (sum - sumDark) / light) ** 2;
      if (between > best) { best = between; chosenLevel = i; }
    }
    return chosenLevel;
  }

  // The boxes of a picture: light areas closed all around by lines, not touching the edges
  // of the picture, of a reasonable size and nearly rectangular. Returned as fractions.
  function findBoxes(image) {
    const canvas = drawOnWhite(image, DETECTION_WIDTH);
    const width = canvas.width, height = canvas.height;
    const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;

    const brightness = new Uint8Array(width * height);
    const histogram = new Array(256).fill(0);
    for (let i = 0; i < brightness.length; i++) {
      const value = Math.round(0.299 * pixels[4 * i] + 0.587 * pixels[4 * i + 1] + 0.114 * pixels[4 * i + 2]);
      brightness[i] = value;
      histogram[value]++;
    }
    const level = threshold(histogram, brightness.length);

    const seen = new Uint8Array(width * height);
    const stack = new Int32Array(width * height);
    const boxes = [];

    for (let start = 0; start < brightness.length; start++) {
      if (seen[start] || brightness[start] <= level) continue;

      let count = 0, top = 0;
      let left = width, right = 0, upper = height, lower = 0, atEdge = false;
      stack[top++] = start;
      seen[start] = 1;

      while (top > 0) {
        const p = stack[--top];
        const x = p % width, y = (p - x) / width;
        count++;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < upper) upper = y;
        if (y > lower) lower = y;
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) atEdge = true;

        const neighbours = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1,
                            y > 0 ? p - width : -1, y < height - 1 ? p + width : -1];
        for (const q of neighbours) {
          if (q >= 0 && !seen[q] && brightness[q] > level) {
            seen[q] = 1;
            stack[top++] = q;
          }
        }
      }

      const boxWidth = right - left + 1, boxHeight = lower - upper + 1;
      const smallest = Math.max(12, 0.02 * Math.min(width, height));
      const filled = count / (boxWidth * boxHeight);
      const aspect = boxWidth / boxHeight;

      if (!atEdge && boxWidth >= smallest && boxHeight >= smallest && filled >= 0.6
          && boxWidth * boxHeight <= 0.3 * width * height && aspect > 0.2 && aspect < 5) {
        boxes.push({ x: left / width, y: upper / height, w: boxWidth / width, h: boxHeight / height });
      }
    }

    return boxes;
  }

  return {
    DEFAULT_CHART, DRAWING_WIDTH, DRAWING_HEIGHT, all, find, save, remove, chosen, setChosen, isBuiltInName,
    loadImage, pictureFromFile, findBoxes,
  };
})();
