"""A raised hand after Erase in the toolbar picks a random student.

It opens the Random Student application (library/cometboard/RandomStudent.wgt) in a panel
under the button, see src/custom/UBStudentPicker. The classes are those of Random Seats.
"""

TITLE = "random student button"

BOARD_CONTROLLER = "src/board/UBBoardController.cpp"


def apply(tree):
    tree.replace(BOARD_CONTROLLER,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBStudentPicker.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(BOARD_CONTROLLER,
                 "    UBApplication::app()->decorateActionMenu(mMainWindow->actionMenu);\n",
                 "    // CometBoard: a raised hand after Erase picks a random student\n"
                 "    UBStudentPicker::addToToolbar(mMainWindow->boardToolBar, mMainWindow->actionErase);\n"
                 "\n"
                 "    UBApplication::app()->decorateActionMenu(mMainWindow->actionMenu);\n")
