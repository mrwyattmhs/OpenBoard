/*
 * Class lists of CometBoard, shared by Random Seats and Random Student.
 *
 * A class has a name and either the link of a Google Sheet published as CSV, or names typed
 * or pasted by the teacher. The names read from a sheet are kept with the class, so that the
 * class can be used without loading the sheet again.
 *
 * The classes are kept by CometBoard in its data directory (src/custom/UBClassStore), reached
 * through the web channel as window.channel.cometboard: the web engine refuses browser storage
 * to applications running from local files. Outside CometBoard, e.g. in a browser for tests,
 * the browser storage is used instead.
 *
 * Every application is copied into the documents it is placed in, so each one carries its own
 * copy of this file: RandomSeats.wgt/classes.js and RandomStudent.wgt/classes.js are identical.
 */
"use strict";

const ClassLists = (() => {
  const CLASSES_KEY = "classes";
  const LAST_CLASS_KEY = "lastClass";

  // --- storage ---------------------------------------------------------------

  let storeConnection = null;

  // the store of CometBoard, or null outside CometBoard
  function store() {
    if (!storeConnection) {
      storeConnection = new Promise(resolve => {
        let tries = 0;
        const wait = setInterval(() => {
          const cometboard = window.channel && window.channel.cometboard;
          if (cometboard || ++tries > 60) {
            clearInterval(wait);
            resolve(cometboard || null);
          }
        }, 50);
      });
    }
    return storeConnection;
  }

  async function value(key) {
    const cometboard = await store();
    if (cometboard) return new Promise(resolve => cometboard.value(key, resolve));
    try {
      return localStorage.getItem("cometboard." + key) || "";
    } catch (error) {
      return "";
    }
  }

  async function setValue(key, text) {
    const cometboard = await store();
    if (cometboard) return new Promise(resolve => cometboard.setValue(key, text, resolve));
    try {
      localStorage.setItem("cometboard." + key, text);
      return true;
    } catch (error) {
      return false;
    }
  }

  async function readJson(key, fallback) {
    try {
      const text = await value(key);
      return text ? JSON.parse(text) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeJson(key, data) {
    return setValue(key, JSON.stringify(data));
  }

  // --- classes ---------------------------------------------------------------

  // [{ name, link, names, column }]: link or names, column of the names in the sheet
  async function all() {
    const classes = await readJson(CLASSES_KEY, []);
    return Array.isArray(classes) ? classes.filter(entry => entry && entry.name) : [];
  }

  async function find(name) {
    return (await all()).find(entry => entry.name === name) || null;
  }

  async function save(entry) {
    const classes = await all();
    const index = classes.findIndex(existing => existing.name === entry.name);
    if (index >= 0) classes[index] = entry;
    else classes.push(entry);
    return writeJson(CLASSES_KEY, classes);
  }

  async function remove(name) {
    return writeJson(CLASSES_KEY, (await all()).filter(entry => entry.name !== name));
  }

  async function lastClass() {
    return value(LAST_CLASS_KEY);
  }

  function setLastClass(name) {
    return setValue(LAST_CLASS_KEY, name);
  }

  // --- names typed or pasted -------------------------------------------------

  function namesFromText(text) {
    return text.split(/\r?\n/).map(line => line.trim()).filter(line => line !== "");
  }

  // --- Google Sheets ---------------------------------------------------------

  function isSheetLink(link) {
    return /^https:\/\/docs\.google\.com\/spreadsheets\//.test(link || "");
  }

  // a published CSV link is used as it is; a link to the sheet itself becomes its CSV export
  function csvLink(link) {
    const sheet = link.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)\/(?:edit|view)/);
    if (sheet && !link.includes("/d/e/")) {
      const tab = link.match(/[#&?]gid=(\d+)/);
      return `https://docs.google.com/spreadsheets/d/${sheet[1]}/export?format=csv${tab ? "&gid=" + tab[1] : ""}`;
    }
    return link;
  }

  // CSV as written by Google Sheets: commas, quotes doubled inside quoted cells, new lines in cells
  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') { quoted = false; }
        else { cell += c; }
      } else if (c === '"') { quoted = true; }
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else { cell += c; }
    }
    if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }

    return rows.filter(r => r.some(value => value.trim() !== ""));
  }

  function hasHeader(rows) {
    return rows.length > 1 && rows[0].some(title => /name|student|first|last/i.test(title));
  }

  // the column holding the names: a header with "name" or "student", else the first column
  function guessNameColumn(rows) {
    if (!hasHeader(rows)) return 0;
    const index = rows[0].findIndex(title => /name|student/i.test(title));
    return index >= 0 ? index : 0;
  }

  function namesInColumn(rows, column) {
    const body = hasHeader(rows) ? rows.slice(1) : rows;
    return body.map(r => (r[column] || "").trim()).filter(name => name !== "");
  }

  async function readSheet(link) {
    const response = await fetch(csvLink(link), { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    if (/^\s*<!DOCTYPE html|^\s*<html/i.test(text)) throw new Error("not a CSV file");
    return parseCsv(text);
  }

  // the names of a class: read from its sheet when it has one, else its saved names
  async function loadNames(entry) {
    if (!entry.link) return entry.names || [];

    const rows = await readSheet(entry.link);
    const column = Number.isInteger(entry.column) ? entry.column : guessNameColumn(rows);
    entry.names = namesInColumn(rows, column);
    entry.column = column;
    await save(entry);
    return entry.names;
  }

  return {
    all, find, save, remove, lastClass, setLastClass, readJson, writeJson,
    namesFromText, isSheetLink, readSheet, hasHeader, guessNameColumn, namesInColumn, loadNames,
  };
})();
