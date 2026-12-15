"""A Timer button replaces the magnet (snap to grid) in the stylus palette.

The button places the Timer application (library/cometboard/Timer.wgt) on the page, see
src/custom/UBBoardTimer. Snapping stays available while the Shift key is held, as in
OpenBoard, but it has no button and no shortcut any more.
"""

TITLE = "timer button instead of the magnet"

STYLUS_PALETTE = "src/gui/UBStylusPalette.cpp"


def apply(tree):
    tree.replace(STYLUS_PALETTE,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBBoardTimer.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(STYLUS_PALETTE,
                 "    actions << UBApplication::mainWindow->actionSnap;\n"
                 "    UBApplication::mainWindow->actionSnap->setProperty(\"ungrouped\", true);\n",
                 "    // CometBoard: a timer instead of the magnet\n"
                 "    QAction* timerAction = UBBoardTimer::createAction(this);\n"
                 "    timerAction->setProperty(\"ungrouped\", true);\n"
                 "    actions << timerAction;\n")

    tree.replace("src/core/UBShortcutManager.cpp",
                 "    addActions(tr(\"Stylus Palette\"),{ mainWindow->actionSnap }, mainWindow);\n\n",
                 "")
