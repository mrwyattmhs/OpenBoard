/*
 * Insert of Random Seats: the seating chart drawn on the page of the board, to be shown to
 * the class, printed or exported with the document.
 *
 * The picture is drawn large (PICTURE_WIDTH), so that it stays sharp on paper: CometBoard
 * only makes it smaller to fit the page (src/custom/UBPagePicture). The chart itself is a
 * drawing of the seats, sharp at any size; the photos are drawn at the size they were kept.
 */
"use strict";

const PICTURE_WIDTH = 2600;   // pixels of the picture put on the page
const TITLE_PART = 0.05;      // part of the width taken by the line above the chart

// the picture object of CometBoard, or null outside CometBoard
let pageConnection = null;

function pagePicture() {
  if (!pageConnection) {
    pageConnection = new Promise(resolve => {
      let tries = 0;
      const wait = setInterval(() => {
        const page = window.channel && window.channel.cometboardPage;
        if (page || ++tries > 60) {
          clearInterval(wait);
          resolve(page || null);
        }
      }, 50);
    });
  }
  return pageConnection;
}

// a picture drawn into the box as CSS does it: filling it, centered a little above the middle
function drawCover(context, picture, box) {
  const scale = Math.max(box.w / picture.naturalWidth, box.h / picture.naturalHeight);
  const width = picture.naturalWidth * scale;
  const height = picture.naturalHeight * scale;
  context.drawImage(picture, box.x + (box.w - width) / 2, box.y + (box.h - height) * 0.3, width, height);
}

function roundedBox(context, box, radius) {
  context.beginPath();
  context.roundRect(box.x, box.y, box.w, box.h, radius);
}

// one size for every name: the largest at which they all fit their box on one line, in the
// band left under the photo
function nameSize(context, names, boxes, font) {
  let size = Math.round(PICTURE_WIDTH * 0.02);

  while (size > 6) {
    context.font = `700 ${size}px ${font}`;
    const fits = names.every((name, i) => context.measureText(name).width <= boxes[i].w * 0.96
                                       && size <= boxes[i].h * 0.15);
    if (fits) break;
    size -= 1;
  }

  return size;
}

/**
 * The seating chart as a picture: the chart of the room, the photo of each student seated and
 * the names, with the class above. Returns a canvas.
 */
async function chartPicture() {
  const font = '"Segoe UI", Arial, sans-serif';
  const room = await SeatingChart.loadImage(chart.image);
  const width = PICTURE_WIDTH;
  const height = Math.round(width * room.naturalHeight / room.naturalWidth);
  const title = Math.round(width * TITLE_PART);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height + title;

  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#1f4f16";
  context.font = `600 ${Math.round(title * 0.62)}px ${font}`;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillText(seating.className, width / 2, title * 0.74);

  context.drawImage(room, 0, title, width, height);

  // the students seated, in the boxes of their seat numbers
  const seated = chart.seats.filter(seat => seating.seats[seat.n]);
  const names = seated.map(seat => seating.seats[seat.n]);
  const shown = ClassLists.chartNames(Object.values(seating.seats));
  const pictures = await seatPhotos(seating.seats);
  const boxes = seated.map(seat => ({
    x: seat.x * width, y: title + seat.y * height, w: seat.w * width, h: seat.h * height,
  }));

  const photos = await Promise.all(names.map(name => {
    const picture = pictures.get(name);
    return picture ? SeatingChart.loadImage(picture).catch(() => null) : null;
  }));

  const labels = seated.map(seat => `${seat.n}) ${shown.get(seating.seats[seat.n])}`);
  const size = nameSize(context, labels, boxes, font);

  // the number of each seat nobody sits in, where the chart does not draw it itself
  if (chart.built) {
    context.fillStyle = "#555";
    context.textAlign = "center";

    for (const seat of chart.seats) {
      if (seating.seats[seat.n]) continue;
      const box = { x: seat.x * width, y: title + seat.y * height, w: seat.w * width, h: seat.h * height };
      const number = Math.min(box.h * 0.3, box.w * 0.3);
      context.font = `600 ${number}px ${font}`;
      context.fillText(seat.n, box.x + box.w / 2, box.y + box.h / 2 + number * 0.36);
    }
  }

  context.font = `700 ${size}px ${font}`;
  context.textAlign = "center";

  seated.forEach((seat, i) => {
    const box = boxes[i];
    const photo = photos[i];

    if (photo) {
      // the whole box, above the name: the seat number is written in the name
      const side = Math.min(box.h * 0.78, box.w * 0.96);
      const frame = { x: box.x + (box.w - side) / 2, y: box.y + box.h * 0.04, w: side, h: side };
      context.save();
      roundedBox(context, frame, box.w * 0.02);
      context.clip();
      drawCover(context, photo, frame);
      context.restore();
    }

    const middle = box.x + box.w / 2;
    const baseline = photo ? box.y + box.h * 0.96 : box.y + box.h * 0.62;
    const text = context.measureText(labels[i]);

    // the name on white, so that it stays readable over a photo
    context.fillStyle = "rgba(255, 255, 255, 0.88)";
    roundedBox(context, {
      x: middle - text.width / 2 - size * 0.25, y: baseline - size * 0.92,
      w: text.width + size * 0.5, h: size * 1.2,
    }, size * 0.25);
    context.fill();

    context.fillStyle = "#1f4f16";
    context.fillText(labels[i], middle, baseline);
  });

  return canvas;
}

async function insertOnPage() {
  if (!seating) return;

  const page = await pagePicture();
  if (!page) {
    setChartStatus("The chart can only be put on a page inside CometBoard.", true);
    return;
  }

  const button = $("insertChart");
  button.disabled = true;
  setChartStatus(`Putting ${seating.className} on the page…`);

  try {
    const picture = (await chartPicture()).toDataURL("image/png");
    const done = await new Promise(resolve => page.insert(picture, resolve));

    if (done) {
      setChartStatus(`${seating.className} is on the page. Print it with File → Print.`);
    } else {
      setChartStatus("The chart could not be put on the page.", true);
    }
  } catch (error) {
    setChartStatus("The chart could not be drawn for the page.", true);
  } finally {
    button.disabled = false;
  }
}

function setUpInsert() {
  $("insertChart").addEventListener("click", insertOnPage);
}
