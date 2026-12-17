/*
 * Random Seats of CometBoard: the pieces shared by its tabs, and its start.
 *
 * The application is one window with three tabs, each in its own file:
 *   seats.js      Seats & Groups: the class, the shuffle and its result
 *   chartview.js  Seating Chart: the class seated on a chart of the room
 *   builder.js    Chart Builder: a chart made by adding and dragging seats
 * and three panels:
 *   rosters.js    Classes...: the classes and their names
 *   photos.js     Photos...: the photo of each student
 *   editor.js     From picture...: a chart made from a picture of the room
 * over two models: classes.js (classes, names and photos) and chart.js (the charts).
 * insert.js draws the chart of the moment on the page of the board.
 *
 * What the application remembers lives in two places: the classes, their photos and their
 * seating are kept by CometBoard for every document (classes.js), while this page remembers
 * only what it was showing, so that a document opens as it was left.
 */
"use strict";

function $(id) { return document.getElementById(id); }

function randomIndex(below) {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % below;
}

function shuffled(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// a number of the charts: four decimals are finer than any screen
function round(value) {
  return Math.round(value * 10000) / 10000;
}

// an element placed on a stage by the box of a seat, in fractions of the stage
function placeAt(element, box) {
  element.style.left = `${box.x * 100}%`;
  element.style.top = `${box.y * 100}%`;
  element.style.width = `${box.w * 100}%`;
  element.style.height = `${box.h * 100}%`;
}

// the stage as large as the area allows, with the proportions width / height = ratio
function fitRatio(area, stage, ratio) {
  if (!area.clientWidth || !area.clientHeight) return;
  let width = area.clientWidth;
  let height = width / ratio;
  if (height > area.clientHeight) {
    height = area.clientHeight;
    width = height * ratio;
  }
  stage.style.width = `${Math.floor(width)}px`;
  stage.style.height = `${Math.floor(height)}px`;
}

function fitStage(area, stage, image) {
  if (!image.naturalWidth) return;
  fitRatio(area, stage, image.naturalWidth / image.naturalHeight);
}

// --- the class chosen ------------------------------------------------------

async function chosenClass() {
  return ClassLists.find($("classChoice").value);
}

// the names of a class, read from its sheet when it has one and they are not known yet
async function namesOfClass(entry) {
  if (!entry) return [];
  if (entry.names && entry.names.length) return entry.names;
  if (!entry.link) return [];

  try {
    return await ClassLists.loadNames(entry);
  } catch (error) {
    return [];
  }
}

// --- what this page remembers ----------------------------------------------

function pageReady() {
  // the API is set up asynchronously by CometBoard; outside CometBoard it never comes
  return new Promise(resolve => {
    let tries = 0;
    const wait = setInterval(() => {
      if (window.sankore || ++tries > 40) {
        clearInterval(wait);
        resolve(Boolean(window.sankore));
      }
    }, 50);
  });
}

function rememberOnPage(key, value) {
  if (window.sankore) window.sankore.setPreference(key, JSON.stringify(value));
}

// what this page is showing, so that a document opens as it was left
function rememberShowing() {
  const tab = document.querySelector(".tab.active");
  rememberOnPage("showing", {
    tab: tab ? tab.dataset.tab : "seatsTab",
    className: $("classChoice").value,
    chart: chart ? chart.name : "",
  });
}

async function readFromPage(key, fallback) {
  try {
    const saved = JSON.parse(await window.sankore.async.preference(key, "null"));
    return saved === null ? fallback : saved;
  } catch (error) {
    return fallback;
  }
}

// --- tabs ------------------------------------------------------------------

function setUpTabs() {
  for (const tab of document.querySelectorAll(".tab")) {
    tab.addEventListener("click", () => showTab(tab.dataset.tab));
  }
}

function showTab(id) {
  for (const tab of document.querySelectorAll(".tab")) tab.classList.toggle("active", tab.dataset.tab === id);
  for (const page of document.querySelectorAll(".tabPage")) page.classList.toggle("active", page.id === id);
  rememberShowing();
  if (id === "chartTab") openChartTab();
  if (id === "builderTab") showBuilderCharts();
}

// --- start -----------------------------------------------------------------

async function start() {
  setUpTabs();
  setUpSeats();
  setUpRosters();
  setUpChart();
  setUpInsert();
  setUpEditor();
  setUpBuilder();
  setUpPhotos();

  await showClasses();

  if (!(await pageReady())) return;

  // the class and the chart this page was showing; the seating itself is the one of the class
  const page = await readFromPage("showing", null);
  if (page && page.className) selectClass(page.className);
  if (page && page.chart) await showCharts(page.chart);

  await restoreResult();
  if (page && page.tab === "chartTab") showTab("chartTab");
}

start();
