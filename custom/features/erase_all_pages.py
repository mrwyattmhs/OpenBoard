"""Erase Annotations (All Pages): a button of the erase palette (long press on Erase).

It erases the writing of every page of the document, for a document used again with the next
class: the images, texts and other items stay. See src/custom/UBEraseAllPages.
"""

TITLE = "erase annotations of all pages"

PALETTE_MANAGER = "src/board/UBBoardPaletteManager.cpp"


def apply(tree):
    tree.replace(PALETTE_MANAGER,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBEraseAllPages.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(PALETTE_MANAGER,
                 "    eraseActions << UBApplication::mainWindow->actionEraseAnnotations;\n",
                 "    eraseActions << UBApplication::mainWindow->actionEraseAnnotations;\n"
                 "    // CometBoard: the annotations of every page\n"
                 "    QAction* eraseAllPages = UBEraseAllPages::createAction(UBApplication::mainWindow);\n"
                 "    eraseActions << eraseAllPages;\n")

    tree.replace(PALETTE_MANAGER,
                 "    mErasePalette->hide();\n",
                 "    mErasePalette->hide();\n"
                 "    connect(eraseAllPages, &QAction::triggered, mErasePalette, &UBActionPalette::close);\n")
