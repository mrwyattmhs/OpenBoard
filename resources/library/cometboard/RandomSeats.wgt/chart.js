/*
 * Seating charts of Random Seats.
 *
 * A chart is a picture of the room with numbered seats: the picture, and for every seat its
 * number and its box on the picture (left, top, width, height as fractions of the picture).
 * The names of a shuffle go into the boxes of the same numbers.
 *
 * The default chart is the classroom of the teacher, its picture written below as data. The charts
 * added by the teacher keep their picture inside the saved chart, and are kept with the classes
 * (classes.js).
 */
"use strict";

const SeatingChart = (() => {
  const CHARTS_KEY = "charts";
  const CHOSEN_KEY = "chartChosen";
  const LARGEST_PICTURE = 1400;      // pixels, wider pictures are made smaller before saving
  const DETECTION_WIDTH = 900;       // pixels, the picture is searched at this size

  const DEFAULT_CHART = {
    name: "Classroom",
    builtIn: true,
    image: "data:image/png;base64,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",
    // seat numbers and boxes of the picture
    seats: [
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
    ],
  };

  // --- charts ----------------------------------------------------------------

  function isChart(chart) {
    return chart && chart.name && chart.image && Array.isArray(chart.seats);
  }

  async function savedCharts() {
    const charts = await ClassLists.readJson(CHARTS_KEY, []);
    return Array.isArray(charts) ? charts.filter(isChart) : [];
  }

  async function all() {
    return [DEFAULT_CHART, ...(await savedCharts())];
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

  return { DEFAULT_CHART, all, find, save, remove, chosen, setChosen, loadImage, pictureFromFile, findBoxes };
})();
