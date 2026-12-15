"""The Customize tab and the application color.

The Pen tab of the preferences becomes the Customize tab, with the pen settings and the
color of the interface (light green by default, see default_settings). The new code lives
in src/custom: UBTheme colors the interface, UBCustomizeTab builds the tab.
"""

TITLE = "Customize tab and application color"

PREFERENCES = "src/core/UBPreferencesController.cpp"
APPLICATION = "src/core/UBApplication.cpp"
FLOATING_PALETTE = "src/gui/UBFloatingPalette.cpp"


def apply(tree):
    _build_new_code(tree)
    _set_up_customize_tab(tree)
    _apply_theme_at_start(tree)
    _color_palette_frames(tree)


def _build_new_code(tree):
    tree.insert_after("OpenBoard.pro",
                      "include(src/singleapplication/singleapplication.pri)\n",
                      "include(src/custom/custom.pri)\n")

    tree.insert_after("CMakeLists.txt",
                      "add_subdirectory(src/tools)\n",
                      "add_subdirectory(src/custom)\n")


def _set_up_customize_tab(tree):
    tree.replace(PREFERENCES,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBCustomizeTab.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(PREFERENCES,
                 "    // marker\n",
                 "    UBCustomizeTab::setUp(mPreferencesUI->mainTabWidget, mPreferencesUI->penTab, mPreferencesUI->penFrame);\n"
                 "\n"
                 "    // marker\n")


def _apply_theme_at_start(tree):
    tree.insert_after(APPLICATION,
                      "#include \"gui/UBStorageIndicator.h\"\n",
                      "#include \"custom/UBTheme.h\"\n")

    # the style sheet is now loaded by the theme, colored with the application color
    tree.replace(APPLICATION,
                 "    QString css = UBFileSystemUtils::readTextFile(UBPlatformUtils::applicationEtcDirectory() + \"/\"+ qApp->applicationName()+\".css\");\n"
                 "    if (css.length() > 0)\n"
                 "        setStyleSheet(css);\n",
                 "    UBTheme::apply();\n")


def _color_palette_frames(tree):
    tree.insert_after(FLOATING_PALETTE,
                      "#include \"core/UBSettings.h\"\n",
                      "#include \"custom/UBTheme.h\"\n")

    tree.replace(FLOATING_PALETTE,
                 "        painter.setBrush(QBrush(QColor(170, 170 ,170)));\n",
                 "        painter.setBrush(QBrush(UBTheme::paletteFrameColor()));\n")
