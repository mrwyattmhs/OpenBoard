"""The program is called CometBoard.

The name changes wherever the user reads it: window title, menu button, menus, dialogs
and the About tab. Internal names stay those of OpenBoard (file names of the settings,
of the style sheet and of the translations, the .ubz document format), so that settings
and documents stay compatible. The license text in the About tab keeps naming OpenBoard,
which CometBoard is derived from.
"""

TITLE = "CometBoard name"

NAME = "CometBoard"

# user interface files: number of <string> texts naming OpenBoard
UI_TEXTS = {
    "resources/forms/mainWindow.ui": 6,
    "resources/forms/documents.ui": 1,
}

# source files: number of tr() texts naming OpenBoard
TRANSLATED_TEXTS = {
    "src/desktop/UBDesktopPalette.cpp": 1,
    "src/gui/UBStorageIndicator.cpp": 1,
    "src/document/UBDocumentController.cpp": 1,
    "src/adaptors/UBExportDocument.cpp": 1,
    "src/adaptors/UBExportFullPDF.cpp": 2,
    "src/adaptors/UBExportDocumentSetAdaptor.cpp": 1,
    "src/adaptors/UBImportDocument.cpp": 1,
    "src/core/UBApplication.cpp": 3,
}

# a translatable text in a user interface file
UI_TEXT = r"<string>[^<]*</string>"

# a tr() call with one or more adjacent string literals
TR_CALL = r'\btr\(\s*"(?:[^"\\]|\\.)*"(?:\s*"(?:[^"\\]|\\.)*")*'


def apply(tree):
    for path, count in UI_TEXTS.items():
        tree.replace_in_matches(path, UI_TEXT, "OpenBoard", NAME, count)

    for path, count in TRANSLATED_TEXTS.items():
        tree.replace_in_matches(path, TR_CALL, "OpenBoard", NAME, count)

    # the title of the About tab
    tree.replace("resources/forms/preferences.ui",
                 "           <string notr=\"true\">OpenBoard</string>\n",
                 f"           <string notr=\"true\">{NAME}</string>\n")
