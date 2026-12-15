# CometBoard

CometBoard is a customized version of [OpenBoard](https://github.com/OpenBoard-org/OpenBoard) for Windows.

## What is different from OpenBoard

- **Name.** The program is called CometBoard wherever the user reads its name. Internal names (settings files, the `.ubz` document format) stay those of OpenBoard, so documents remain compatible.
- **Application color.** The Pen tab of the preferences is now the **Customize** tab. It sets the color of the interface, light green by default, with a button to go back to grey. Toolbars, menus and dialogs change at once; floating toolbars change at the next start.
- **Pen and marker colors.** Clicking one of the 5 colors opens a color palette where any color can be chosen. The first color can be changed too.
- **No built-in web browser.** The Web button and the Network preferences are hidden. Links open in the normal browser of the computer.
- **No podcast (screen recording)** in the menu.
- **Smaller library.** The Applications category holds the Timer and Random Seats of CometBoard (`resources/library/cometboard`) and the ruler, compass and protractor. The applications, interactivities and web searches of OpenBoard are not installed. Documents that already contain other tools or widgets still open.
- **Documents on Google Drive.** Documents and settings are kept in `G:\My Drive\OpenBoard`, the default location of Google Drive for desktop. If the drive is not available at start, CometBoard offers Retry or Start locally. Another folder can be set with `DataDirectory` in `etc\OpenBoard.config` in the installation folder.
- **Monitors from a list.** The Display tab of the preferences lists the detected monitors: CometBoard on one of them, or one board across several ("Monitors 1 + 2"). The multi display mode of OpenBoard (a copy of the board on a projector) and its Multi Screen switch are gone.
- **Menus on the right monitor** when the monitors use different scaling.
- **Timer.** The magnet (snap to grid) of the stylus palette is replaced by a Timer button, which places a timer on the page: hours, minutes and seconds, Start/Pause and Reset. Snapping still works while Shift is held.
- **Random Seats.** An application of the library reads a class list from a Google Sheet published as CSV (one tab per class), then gives every student a random seat number or random groups of 2, 3 or 4. Names can also be pasted.
- **Faster writing.** The page thumbnail in the left palette is updated once the writing pauses, instead of on every paint of the board, which made each paint about four times faster.
- **No update checks** against the official OpenBoard, which would replace CometBoard. No startup hints, which present OpenBoard.

## How the code is organized

The code of this repository is the original OpenBoard, plus:

- `src/custom/`: new code of CometBoard (`UBTheme` colors the interface, `UBCustomizeTab` builds the Customize tab, `UBMonitorChooser` and `UBMonitorSpan` choose and span the monitors, `UBBoardTimer` is the Timer button).
- `resources/library/cometboard/`: the Timer and Random Seats applications (HTML widgets).
- `custom/apply_customizations.py`: applied before each build, it changes the OpenBoard code with exact, checked edits. Each feature has its own module in `custom/features/`. If a newer OpenBoard changes code that an edit relies on, the build stops and names the feature and the file.

To leave a feature out, remove it from `FEATURES` in `custom/apply_customizations.py`.

## Building

Every push to `master` builds a Windows installer with GitHub Actions (`.github/workflows/windows-build.yml`) and publishes it on the Releases page as `CometBoard-Setup-*.exe`. It installs next to an official OpenBoard instead of replacing it.
