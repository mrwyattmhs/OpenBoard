# OpenBoard Custom

This fork changes OpenBoard as follows:

- **No built-in web browser.** The Web button and the Network preferences are hidden. Links open in the normal browser on the computer.
- **No podcast (screen recording).** It is removed from the menu.
- **Smaller library.** The Applications, Interactivities and Web search content is not installed. The only tools are the ruler, compass and protractor. The Shapes, Pictures, Audios and Movies categories remain. Documents that already contain other tools or widgets still open.
- **Documents on Google Drive.** OpenBoard keeps its documents and settings in `G:\My Drive\OpenBoard`, the default location of Google Drive for desktop. If the drive is not available when OpenBoard starts, it offers Retry or Start locally. To use another folder, change `DataDirectory` in the `etc\OpenBoard.config` file of the installation folder.
- **No update checks** against the official OpenBoard, which would replace this version.

## How the changes are made

The code in this repository is the original OpenBoard. The changes are listed in `custom/apply_customizations.py`, which the build runs before compiling. Keeping them in one place makes it easy to bring in a newer OpenBoard: if the original code changes where an edit applies, the build stops and names the edit.

## Building

Every push to `master` builds a Windows installer with GitHub Actions (`.github/workflows/windows-build.yml`). The installer is published on the Releases page as `OpenBoard-Custom-Setup-*.exe`. It installs next to an official OpenBoard instead of replacing it.
