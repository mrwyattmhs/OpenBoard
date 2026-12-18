# CometBoard

CometBoard is a customized version of [OpenBoard](https://github.com/OpenBoard-org/OpenBoard) for Windows.

Versions go up by 0.1 with each release. The version is set in `release_scripts/windows/OpenBoard-Custom.iss` and what changed is written in `custom/RELEASE_NOTES.md`, which becomes the text of the release on GitHub. The internal OpenBoard version stays as it is, for the compatibility of documents and settings.

## What is different from OpenBoard

- **Name.** The program is called CometBoard wherever the user reads its name. Internal names (settings files, the `.ubz` document format) stay those of OpenBoard, so documents remain compatible.
- **Application color.** The Pen tab of the preferences is now the **Customize** tab. It sets the color of the interface, light green by default, with a button to go back to grey. Toolbars, menus and dialogs change at once; floating toolbars change at the next start.
- **Pen and marker colors.** Clicking one of the 5 colors opens a color palette where any color can be chosen. The first color can be changed too.
- **No built-in web browser.** The Web button and the Network preferences are hidden. Links open in the normal browser of the computer.
- **No podcast (screen recording)** in the menu.
- **Smaller library.** The Applications category holds the Timer, Random Seats and Random Student of CometBoard (`resources/library/cometboard`), the **Trig** and **Geometry** folders, and the ruler, compass and protractor. The applications, interactivities and web searches of OpenBoard are not installed. Documents that already contain other tools or widgets still open.
- **Documents on Google Drive.** Documents and settings are kept in `G:\My Drive\OpenBoard`, the default location of Google Drive for desktop. If the drive is not available at start, CometBoard offers Retry or Start locally. Another folder can be set with `DataDirectory` in `etc\OpenBoard.config` in the installation folder.
- **Monitors from a list.** The Display tab of the preferences lists the detected monitors: CometBoard on one of them, or one board across several ("Monitors 1 + 2"). The multi display mode of OpenBoard (a copy of the board on a projector) and its Multi Screen switch are gone.
- **Menus on the right monitor** when the monitors use different scaling.
- **Timer and Random Seats buttons.** The magnet (snap to grid) and the keyboard of the stylus palette are replaced by Timer and Random Seats buttons, which place these applications on the page. Snapping still works while Shift is held.
- **Timer.** Hours, minutes and seconds, Start/Pause and Reset; it keeps counting while other pages are shown.
- **Random Seats.** Gives every student of a class a random seat number or random groups of 2, 3 or 4. A class is its name and the names of its students, typed or pasted in the application. The classes are kept by CometBoard in `cometboard/classes.json` of the data folder, so they follow the data folder (Google Drive) to other computers. The classes can be put in the order of the class lists. With **Photos…**, each student of a class gets a photo, pasted from the clipboard (Paste button) or dropped or chosen as a file. The photos are kept as small files in `cometboard/photos` of the data folder.
- **Seating Chart.** The tab seats the class as soon as it is opened: the seating it keeps, or a new one. A class keeps its seating until **Reshuffle** or **Clear**, so that the same students sit in the same places from one lesson to the next; it is kept with the classes, so it follows the teacher to another computer. Each seat shows the photo of its student, as large as the seat allows, with the seat number and the name under it ("1) Ava, M"). A student is moved by dragging, and dropping on a seat taken swaps the two. **Insert** puts the chart on the page of the board, as large as the page allows and sharp enough to print. The chart of the room is one of the two charts of the classroom built into CometBoard (Tables and Rows, 30 seats each), one made in the **Chart Builder** tab (Add seat, then drag each seat in place; seats line up with their neighbours), or one made from a picture of the room, whose boxes are found automatically and numbered by clicking them in order.
- **Trig.** A folder of the Applications category with three applications for trigonometry. **Unit Circle**: the terminal point snaps to the sixteen angles of the circle, the reference triangle is drawn, and the length of each leg and the coordinates of the point stay blank until they are clicked, so the class answers before the board does. **Wave Builder**: the point is dragged round a small circle and the sine, cosine or tangent curve is drawn from it at the same scale, with a dashed line carrying the length across, and a Play button to draw it on its own. **Trig Values**: the table of the sixteen angles, blank until a value, a row or a whole column is clicked. All three switch between degrees and radians and remember what they were showing.
- **Geometry.** A second folder of the Applications category. **Transformations**: a triangle or a quadrilateral on the grid and its image under a translation, a reflection in one of the four usual lines, a rotation or a dilation about a point which is itself dragged; the rule which takes a point to its image, and the coordinates of every image point, stay blank until they are clicked. **Triangle Explorer**: the three vertices are dragged and the angles, the side lengths, the perimeter, the area and the kind of triangle all follow, with the centroid, circumcentre, incentre and orthocentre, the circle through the vertices, the circle inside it, and the Euler line which holds three of the centres however the triangle is dragged. Both snap to the corners of the grid unless snapping is turned off.
- **Random Student.** A raised hand after Erase in the toolbar opens a panel which picks a random student of the chosen class (the classes of Random Seats), shown with the photo of the student when there is one, without repeating anyone until the whole class was picked. It is also an application of the library.
- **Faster writing.** The page thumbnail in the left palette is updated once the writing pauses, instead of on every paint of the board, which made each paint about four times faster.
- **Fewer writes to Google Drive.** While writing, the page is saved every 2 minutes instead of every 30 seconds (it is still saved at once when another page or document is opened, and when CometBoard closes). The picture of an application on the page is written only when it changed, not with every save.
- **Compact screenshots.** A pasted or captured picture is written as strongly compressed PNG, or as JPEG when that is less than half the size (photos). A screenshot pasted from the Windows clipboard as an uncompressed BMP becomes about a hundred times smaller. Picture files which are already compact (JPEG, GIF) are kept as they are.
- **Erase Annotations (All Pages).** A button of the erase palette (long press on Erase) erases the writing of every page of the document after a confirmation; images, texts and the other items stay. Only the page shown can be brought back with Undo. A page which cannot be read is left as it is.
- **File dialogs of the applications in front.** A file dialog opened by an application on the page (e.g. the picture of a seating chart) belongs to the main window, so it no longer opens behind the full screen board.
- **Smaller pages.** The points of the strokes are written with two decimals and without repeated points, about 10 to 15 % less per page of handwriting. The pages stay normal SVG, read by every version of OpenBoard.
- **No update checks** against the official OpenBoard, which would replace CometBoard. No startup hints, which present OpenBoard.

## How the code is organized

The code of this repository is the original OpenBoard, plus:

- `src/custom/`: new code of CometBoard (`UBTheme` colors the interface, `UBCustomizeTab` builds the Customize tab, `UBMonitorChooser` and `UBMonitorSpan` choose and span the monitors, `UBLibraryApplication` places an application of the library on the page, `UBStudentPicker` is the raised hand, `UBClassStore` keeps the classes of the applications, since the web engine refuses browser storage to them, `UBCompactImage` compacts the pictures added to a page, `UBEraseAllPages` erases the annotations of every page, `UBPagePicture` puts a picture made by an application on the page).
- `resources/library/cometboard/`: the Timer, Random Seats and Random Student applications and the `Trig` and `Geometry` folders (HTML widgets; `trig.js`, the angles of the unit circle and their exact values, is copied into each of the three applications which use it; the Geometry applications share `geom.js` the same way). Random Seats has one file per part: `app.js` (what the parts share, and the start), `seats.js`, `chartview.js` and `builder.js` (its three tabs), `rosters.js`, `photos.js` and `editor.js` (its three panels), `insert.js` (the chart drawn for the page), over the models `classes.js` (classes, names, photos, seating) and `chart.js` (the charts). Random Seats and Random Student share their classes through `classes.js`, of which each keeps an identical copy, since an application is copied into the documents it is placed in.
- `custom/apply_customizations.py`: applied before each build, it changes the OpenBoard code with exact, checked edits. Each feature has its own module in `custom/features/`. If a newer OpenBoard changes code that an edit relies on, the build stops and names the feature and the file.

To leave a feature out, remove it from `FEATURES` in `custom/apply_customizations.py`.

## Building

Every push to `master` builds a Windows installer with GitHub Actions (`.github/workflows/windows-build.yml`) and publishes it on the Releases page as `CometBoard-Setup-*.exe`. It installs in its own folder, beside an official OpenBoard rather than over it, but it does take over the `.ubz` file association, so `.ubz` documents open in CometBoard afterwards.

The installer is not signed, so Windows SmartScreen warns about it. The bundled Qt, QtWebEngine, OpenSSL, Poppler and zlib are patched only when this fork is rebuilt against a newer Qt: there is no update check and no release cycle behind it. That is workable for one machine of one teacher who follows the project; it is not a basis for installing CometBoard on other people's computers.

## Student data

Everything about students stays on the computer, under the CometBoard data folder:

- `cometboard/classes.json`: the classes, the names of their students and the seating of each class.
- `cometboard/photos/`: one small JPEG per student who has a photo.

The applications make no connection of their own: Random Seats and Random Student load nothing and send nothing, which a run with the network watched confirms. The data folder is normally Google Drive, so these files are as private as that folder is. CometBoard has no web browser, and the only pictures that reach a document are the ones placed there.
