"""The stylus palette gets Timer and Random Seats buttons, instead of the magnet and the keyboard.

Each button places its application of the library (library/cometboard) on the page, see
src/custom/UBLibraryApplication. Snapping stays available while the Shift key is held, as in
OpenBoard, but it has no button and no shortcut any more. The virtual keyboard is not offered.
"""

TITLE = "Timer and Random Seats buttons"

STYLUS_PALETTE = "src/gui/UBStylusPalette.cpp"


def apply(tree):
    tree.replace(STYLUS_PALETTE,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBLibraryApplication.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(STYLUS_PALETTE,
                 "    if(UBPlatformUtils::hasVirtualKeyboard())\n"
                 "    {\n"
                 "        actions << UBApplication::mainWindow->actionVirtualKeyboard;\n"
                 "        UBApplication::mainWindow->actionVirtualKeyboard->setProperty(\"ungrouped\", true);\n"
                 "    }\n"
                 "\n"
                 "    actions << UBApplication::mainWindow->actionSnap;\n"
                 "    UBApplication::mainWindow->actionSnap->setProperty(\"ungrouped\", true);\n",
                 "    // CometBoard: the Timer and Random Seats instead of the keyboard and the magnet\n"
                 "    QAction* timerAction = UBLibraryApplication::createAddAction(this, \"Timer.wgt\", tr(\"Timer\"), tr(\"Add a timer to the page\"));\n"
                 "    timerAction->setProperty(\"ungrouped\", true);\n"
                 "    actions << timerAction;\n"
                 "\n"
                 "    QAction* seatsAction = UBLibraryApplication::createAddAction(this, \"RandomSeats.wgt\", tr(\"Random Seats\"),\n"
                 "                                                                 tr(\"Add random seats or groups to the page\"));\n"
                 "    seatsAction->setProperty(\"ungrouped\", true);\n"
                 "    actions << seatsAction;\n")

    tree.replace("src/core/UBShortcutManager.cpp",
                 "    addActions(tr(\"Stylus Palette\"),{ mainWindow->actionSnap }, mainWindow);\n\n",
                 "")
