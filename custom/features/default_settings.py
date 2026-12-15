"""Default settings of CometBoard (etc/OpenBoard.config).

The user can change them in the preferences, except the data folder, which is changed
in the OpenBoard.config file of the installation folder.
"""

TITLE = "default settings"

CONFIG = "resources/etc/OpenBoard.config"

# Google Drive for desktop shows "My Drive" as drive G: by default
DATA_DIRECTORY = "G:/My Drive/OpenBoard"

APPLICATION_COLOR = "#B5DDA4"  # light green


def apply(tree):
    tree.insert_after(CONFIG, "[App]\n",
                      f"DataDirectory={DATA_DIRECTORY}\n"
                      f"ThemeColor={APPLICATION_COLOR}\n")

    # no update checks against the official OpenBoard, which would replace CometBoard
    tree.replace(CONFIG, "HideCheckForSoftwareUpdate=false", "HideCheckForSoftwareUpdate=true")
    tree.replace(CONFIG, "EnableAutomaticSoftwareUpdates=true", "EnableAutomaticSoftwareUpdates=false")
    tree.replace(CONFIG, "EnableSoftwareUpdates=true", "EnableSoftwareUpdates=false")

    # the startup hints present OpenBoard and its web browser
    tree.replace(CONFIG, "EnableStartupHints=true", "EnableStartupHints=false")

    # favorite tools: only those which are offered (see library)
    tree.replace(CONFIG,
                 "FavoriteToolURIs=openboardtool://openboard/mask, openboardtool://ruler, openboardtool://compass, "
                 "openboardtool://protractor, openboardtool://triangle, openboardtool://magnifier, openboardtool://cache",
                 "FavoriteToolURIs=openboardtool://ruler, openboardtool://compass, openboardtool://protractor")

    # links open in the normal browser of the computer (see no_web_browser)
    tree.replace(CONFIG, "UseExternalBrowser=false", "UseExternalBrowser=true")
