/*
 * Class lists of CometBoard, shared by Random Seats and Random Student.
 *
 * A class has a name and the names of its students, typed or pasted by the teacher. Nothing
 * leaves the computer: the applications of CometBoard make no connection of their own.
 *
 * The classes are kept by CometBoard in its data directory (src/custom/UBClassStore), reached
 * through the web channel as window.channel.cometboard: the web engine refuses browser storage
 * to applications running from local files. Outside CometBoard, e.g. in a browser for tests,
 * the browser storage is used instead. The photos of the students are kept by CometBoard too,
 * one small file each.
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

  // removes what was saved under the key
  function forget(key) {
    return setValue(key, "");
  }

  // --- classes ---------------------------------------------------------------

  // [{ name, names }]: the class and the names of its students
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

  // moves a class up (-1) or down (+1) in the list, which is the order of the dropdowns
  async function move(name, step) {
    const classes = await all();
    const from = classes.findIndex(entry => entry.name === name);
    const to = from + step;
    if (from < 0 || to < 0 || to >= classes.length) return true;
    [classes[from], classes[to]] = [classes[to], classes[from]];
    return writeJson(CLASSES_KEY, classes);
  }

  async function lastClass() {
    return value(LAST_CLASS_KEY);
  }

  function setLastClass(name) {
    return setValue(LAST_CLASS_KEY, name);
  }

  // --- the names of a class --------------------------------------------------

  // the names typed or pasted in the Classes panel, one student per line
  function namesFromText(text) {
    return text.split(/\r?\n/).map(line => line.trim()).filter(line => line !== "");
  }

  // --- names as shown --------------------------------------------------------

  // "Ava Martinez" and "Martinez, Ava" are first name and last name; one word is a first name
  function nameParts(name) {
    const text = String(name).trim().replace(/\s+/g, " ");
    const comma = text.indexOf(",");
    if (comma > 0) {
      const first = text.slice(comma + 1).trim().split(" ")[0];
      return first ? { first, last: text.slice(0, comma).trim() } : { first: text.slice(0, comma), last: "" };
    }
    const words = text.split(" ");
    return words.length > 1 ? { first: words[0], last: words[words.length - 1] } : { first: text, last: "" };
  }

  // The names as shown: first name and initial of the last name ("Ava M."). Where two students
  // would look the same, more letters of their last names are shown ("Ava Ma.", "Ava Mo.").
  function shortNames(names) {
    const parts = names.map(nameParts);
    const letters = names.map(() => 1);
    const label = (part, count) => part.last
      ? `${part.first} ${part.last.slice(0, count)}${count < part.last.length ? "." : ""}`
      : part.first;

    for (let changed = true; changed;) {
      changed = false;
      const labels = parts.map((part, i) => label(part, letters[i]));
      const counts = {};
      for (const text of labels) counts[text] = (counts[text] || 0) + 1;
      labels.forEach((text, i) => {
        if (counts[text] > 1 && letters[i] < parts[i].last.length) {
          letters[i]++;
          changed = true;
        }
      });
    }

    return new Map(names.map((name, i) => [name, label(parts[i], letters[i])]));
  }

  // the names as written on a seating chart: "Ava, M", with more letters when two are the same
  function chartNames(names) {
    const short = shortNames(names);

    return new Map(names.map(name => {
      const text = short.get(name);
      const space = text.lastIndexOf(" ");
      return [name, space < 0 ? text : `${text.slice(0, space)}, ${text.slice(space + 1).replace(/\.$/, "")}`];
    }));
  }

  // --- photos of the students ------------------------------------------------

  const PHOTO_SIZE = 480;      // pixels, the largest side of a photo: enough to print it
  const photos = new Map();    // photos already read, by class and student

  const photoKey = (className, name) => `${className}\n${name}`;

  // the photo of a student of a class as a data URL, or an empty text
  async function photo(className, name) {
    const key = photoKey(className, name);
    if (photos.has(key)) return photos.get(key);

    const cometboard = await store();
    let data = "";
    if (cometboard) {
      data = await new Promise(resolve => cometboard.photo(className, name, resolve));
    } else {
      try { data = localStorage.getItem("cometboard.photo." + key) || ""; } catch (error) { data = ""; }
    }

    photos.set(key, data);
    return data;
  }

  // saves the photo (from photoFrom), or removes it for an empty text
  async function setPhoto(className, name, data) {
    const key = photoKey(className, name);
    const cometboard = await store();
    let saved = false;

    if (cometboard) {
      saved = await new Promise(resolve => cometboard.setPhoto(className, name, data, resolve));
    } else {
      try {
        if (data) localStorage.setItem("cometboard.photo." + key, data);
        else localStorage.removeItem("cometboard.photo." + key);
        saved = true;
      } catch (error) {
        saved = false;
      }
    }

    if (saved) photos.set(key, data);
    return saved;
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  // a picture (a data URL or a file) as a photo: a JPEG of at most PHOTO_SIZE pixels
  async function photoFrom(source) {
    const url = typeof source === "string" ? source : await readFile(source);
    const image = await new Promise((resolve, reject) => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = () => reject(new Error("not a picture"));
      picture.src = url;
    });

    const scale = Math.min(1, PHOTO_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  }

  // the picture copied to the clipboard as a photo, or an empty text; read by CometBoard,
  // since the board may keep Ctrl+V for itself
  async function clipboardPhoto() {
    const cometboard = await store();
    if (!cometboard) return "";
    const data = await new Promise(resolve => cometboard.clipboardPicture(resolve));
    return data ? photoFrom(data) : "";
  }

  return {
    all, find, save, remove, move, lastClass, setLastClass, readJson, writeJson, forget,
    photo, setPhoto, photoFrom, clipboardPhoto,
    namesFromText, shortNames, chartNames,
  };
})();
