# CometBoard

CometBoard is a customized version of [OpenBoard](https://github.com/OpenBoard-org/OpenBoard) for Windows.

## What is different from OpenBoard

- **Name.** The program is called CometBoard wherever the user reads its name. Internal names (settings files, the `.ubz` document format) stay those of OpenBoard, so documents remain compatible.
- **Application color.** The Pen tab of the preferences is now the **Customize** tab. It sets the color of the interface, light green by default, with a button to go back to grey. Toolbars, menus and dialogs change at once; floating toolbars change at the next start.
- **Pen and marker colors.** Clicking one of the 5 colors opens a color palette where any color can be chosen. The first color can be changed too.
- **No built-in web browser.** The Web button and the Network preferences are hidden. Links open in the normal browser of the computer.
- **No podcast (screen recording)** in the menu.
- **Smaller library.** The bundled applications, interactivities and web searches are not installed. The only tools are the ruler, compass and protractor. Documents that already contain other tools or widgets still open.
- **Documents on Google Drive.** Documents and settings are kept in `G:\My Drive\OpenBoard`, the default location of Google Drive for desktop. If the drive is not available at start, CometBoard offers Retry or Start locally. Another folder can be set with `DataDirectory` in `etc\OpenBoard.config` in the installation folder.
- **Menus on the right monitor** when the monitors use different scaling.
- **No update checks** against the official OpenBoard, which would replace CometBoard. No startup hints, which present OpenBoard.

## How the code is organized

The code of this repository is the original OpenBoard, plus:

- `src/custom/`: new code of CometBoard (`UBTheme` colors the interface, `UBCustomizeTab` builds the Customize tab).
- `custom/apply_customizations.py`: applied before each build, it changes the OpenBoard code with exact, checked edits. Each feature has its own module in `custom/features/`. If a newer OpenBoard changes code that an edit relies on, the build stops and names the feature and the file.

To leave a feature out, remove it from `FEATURES` in `custom/apply_customizations.py`.

## Building

Every push to `master` builds a Windows installer with GitHub Actions (`.github/workflows/windows-build.yml`) and publishes it on the Releases page as `CometBoard-Setup-*.exe`. It installs next to an official OpenBoard instead of replacing it.
