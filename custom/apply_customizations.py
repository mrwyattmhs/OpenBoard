"""Applies the changes of OpenBoard Custom to the OpenBoard source code.

The Windows build (.github/workflows/windows-build.yml) runs this script before compiling.
Each change replaces an exact piece of the original code. If OpenBoard changes that piece
in a later version, the script stops with an error instead of building something wrong.

To drop a change, delete or comment out its block below.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def replace(path, old, new):
    file = ROOT / path
    text = file.read_text(encoding="utf-8")
    count = text.count(old)
    if count != 1:
        sys.exit(f"{path}: expected the text to change exactly once, found it {count} times:\n{old}")
    file.write_text(text.replace(old, new), encoding="utf-8", newline="")
    print(f"changed {path}")


# --- No built-in web browser -------------------------------------------------

replace("src/core/UBApplicationController.cpp",
        "    mMainWindow->actionWeb->setVisible(Internet != mMainMode || highResolution);\n",
        "    // Custom build: the built-in web browser is not offered\n"
        "    mMainWindow->actionWeb->setVisible(false);\n")

replace("src/core/UBApplicationController.cpp",
        "    mMainWindow->actionWeb->setEnabled(mMainMode != Internet);\n",
        "    mMainWindow->actionWeb->setEnabled(false);\n")

replace("src/core/UBShortcutManager.cpp",
        "                   mainWindow->actionBoard,\n"
        "                   mainWindow->actionWeb,\n",
        "                   mainWindow->actionBoard,\n")

replace("src/core/UBPreferencesController.cpp",
        "    mPreferencesUI->mainTabWidget->setCurrentWidget(mPreferencesUI->displayTab);\n",
        "    mPreferencesUI->mainTabWidget->setCurrentWidget(mPreferencesUI->displayTab);\n"
        "\n"
        "    // Custom build: no built-in web browser, so its Network settings are not shown\n"
        "    mPreferencesUI->mainTabWidget->removeTab(mPreferencesUI->mainTabWidget->indexOf(mPreferencesUI->networkTab));\n")

# --- No podcast (screen recording) -------------------------------------------

replace("src/core/UBApplication.cpp",
        "            menu->addAction(mainWindow->actionPodcast);\n"
        "            mainWindow->actionPodcast->setText(tr(\"Podcast\"));\n"
        "\n"
        "            menu->addSeparator();\n",
        "            // Custom build: podcast (screen recording) is not offered\n")

# --- Only the ruler, compass and protractor tools ----------------------------
# Documents which already contain other tools still open with them.

for tool in ["mask", "axes", "triangle", "magnifier", "cache"]:
    replace("src/tools/UBToolsManager.cpp",
            f"    mDescriptors << {tool};\n",
            f"    // Custom build: tool not offered in the library\n"
            f"    // mDescriptors << {tool};\n")

# --- No Interactivities or Web search in the library -------------------------

replace("src/board/UBFeaturesController.cpp",
        "                    << flashElement\n"
        "                    << interactElement\n"
        "                    << applicationsElement\n"
        "                    << shapesElement\n"
        "                    << favoriteElement\n"
        "                    << webSearchElement\n"
        "                    << trashElement;",
        "                    << flashElement\n"
        "                    << applicationsElement\n"
        "                    << shapesElement\n"
        "                    << favoriteElement\n"
        "                    << trashElement;\n"
        "    // Custom build: the Interactivities and Web search categories are not offered")

replace("src/board/UBFeaturesController.cpp",
        "            <<  QPair<QUrl, UBFeature>(mAdminShapesDirectoryPath, shapesElement)\n"
        "            <<  QPair<QUrl, UBFeature>(mAdminInteractiveDirectoryPath, interactElement)\n"
        "            <<  QPair<QUrl, UBFeature>(mLibInteractiveDirectoryPath, interactElement)\n"
        "            <<  QPair<QUrl, UBFeature>(trashDirectoryPath, trashElement)\n"
        "            <<  QPair<QUrl, UBFeature>(mLibSearchDirectoryPath, webSearchElement);",
        "            <<  QPair<QUrl, UBFeature>(mAdminShapesDirectoryPath, shapesElement)\n"
        "            <<  QPair<QUrl, UBFeature>(trashDirectoryPath, trashElement);")

# --- Menus on the wrong monitor ----------------------------------------------
# With monitors using a different scaling, Qt may keep the primary monitor for a window
# moved to another monitor, so that its menus open on the primary monitor. Each window
# is now explicitly given the monitor it is shown on.

DISPLAY_MANAGER = "src/core/UBDisplayManager.cpp"

replace(DISPLAY_MANAGER,
        "        widget(ScreenRole::Desktop)->hide();\n"
        "        widget(ScreenRole::Desktop)->setGeometry(screen(ScreenRole::Control)->geometry());\n",
        "        widget(ScreenRole::Desktop)->hide();\n"
        "        widget(ScreenRole::Desktop)->setScreen(screen(ScreenRole::Control));\n"
        "        widget(ScreenRole::Desktop)->setGeometry(screen(ScreenRole::Control)->geometry());\n")

replace(DISPLAY_MANAGER,
        "        controlWidget->showNormal();\n",
        "        controlWidget->showNormal();\n"
        "\n"
        "        // Custom build: tell Qt which screen the window is on. Otherwise, with screens using a\n"
        "        // different scaling, Qt may keep the primary screen and open menus and dialogs there.\n"
        "        controlWidget->setScreen(screen(ScreenRole::Control));\n")

replace(DISPLAY_MANAGER,
        "        widget(ScreenRole::Display)->showNormal();\n"
        "        widget(ScreenRole::Display)->setGeometry(screenGeometry(ScreenRole::Display));\n",
        "        widget(ScreenRole::Display)->showNormal();\n"
        "        widget(ScreenRole::Display)->setScreen(screen(ScreenRole::Display));\n"
        "        widget(ScreenRole::Display)->setGeometry(screenGeometry(ScreenRole::Display));\n")

replace(DISPLAY_MANAGER,
        "                previous->showNormal();\n"
        "                previous->setGeometry(screenGeometry(role));\n",
        "                previous->showNormal();\n"
        "                previous->setScreen(screen(role));\n"
        "                previous->setGeometry(screenGeometry(role));\n")

# --- Default settings (etc/OpenBoard.config) ---------------------------------

CONFIG = "resources/etc/OpenBoard.config"

# Documents and settings in the Google Drive for desktop folder
replace(CONFIG, "[App]\n", "[App]\nDataDirectory=G:/My Drive/OpenBoard\n")

# No update checks against the official OpenBoard, which would replace this version
replace(CONFIG, "HideCheckForSoftwareUpdate=false", "HideCheckForSoftwareUpdate=true")
replace(CONFIG, "EnableAutomaticSoftwareUpdates=true", "EnableAutomaticSoftwareUpdates=false")
replace(CONFIG, "EnableSoftwareUpdates=true", "EnableSoftwareUpdates=false")

# Favorite tools: only those which are offered
replace(CONFIG,
        "FavoriteToolURIs=openboardtool://openboard/mask, openboardtool://ruler, openboardtool://compass, "
        "openboardtool://protractor, openboardtool://triangle, openboardtool://magnifier, openboardtool://cache",
        "FavoriteToolURIs=openboardtool://ruler, openboardtool://compass, openboardtool://protractor")

# Links open in the normal browser of the computer
replace(CONFIG, "UseExternalBrowser=false", "UseExternalBrowser=true")
