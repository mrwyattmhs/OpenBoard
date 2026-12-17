"""The file dialog of an application opens in front of the board.

An application placed on a page (e.g. Random Seats choosing the picture of a seating chart)
asks the web engine for a file. Its own dialog has no window to belong to, since the
application lives inside the board, so on Windows it opened behind the full screen board,
which then waited for it and seemed frozen. CometBoard opens the dialog over the main window,
as its other dialogs.
"""

TITLE = "file dialog in front of the board"

WEB_PAGE_HEADER = "src/web/simplebrowser/webpage.h"
WEB_PAGE = "src/web/simplebrowser/webpage.cpp"


def apply(tree):
    tree.replace(WEB_PAGE_HEADER,
                 "public:\n"
                 "    WebPage(QWebEngineProfile *profile, QObject *parent = nullptr);\n",
                 "public:\n"
                 "    WebPage(QWebEngineProfile *profile, QObject *parent = nullptr);\n"
                 "\n"
                 "protected:\n"
                 "    // CometBoard: the file dialog over the main window, not behind the board\n"
                 "    QStringList chooseFiles(FileSelectionMode mode, const QStringList &oldFiles,\n"
                 "                            const QStringList &acceptedMimeTypes) override;\n")

    tree.replace(WEB_PAGE,
                 "#include <QAuthenticator>\n",
                 "#include <QAuthenticator>\n"
                 "#include <QFileDialog>\n"
                 "#include <QFileInfo>\n"
                 "#include <QMimeDatabase>\n")

    tree.replace(WEB_PAGE,
                 "WebPage::WebPage(QWebEngineProfile *profile, QObject *parent)\n",
                 "QStringList WebPage::chooseFiles(FileSelectionMode mode, const QStringList &oldFiles,\n"
                 "                                 const QStringList &acceptedMimeTypes)\n"
                 "{\n"
                 "    // the file types asked for, e.g. image/png or .png\n"
                 "    QStringList patterns;\n"
                 "    const QMimeDatabase mimeDatabase;\n"
                 "\n"
                 "    for (const QString& accepted : acceptedMimeTypes)\n"
                 "    {\n"
                 "        if (accepted.startsWith('.'))\n"
                 "        {\n"
                 "            patterns << \"*\" + accepted;\n"
                 "        }\n"
                 "        else\n"
                 "        {\n"
                 "            patterns << mimeDatabase.mimeTypeForName(accepted).globPatterns();\n"
                 "        }\n"
                 "    }\n"
                 "\n"
                 "    patterns.removeDuplicates();\n"
                 "    const QString filter = patterns.isEmpty() ? QString() : tr(\"Files (%1)\").arg(patterns.join(' '));\n"
                 "    const QString folder = oldFiles.isEmpty() ? QString() : QFileInfo(oldFiles.first()).absolutePath();\n"
                 "    QWidget* parent = UBApplication::mainWindow;\n"
                 "\n"
                 "    if (mode == QWebEnginePage::FileSelectOpenMultiple)\n"
                 "    {\n"
                 "        return QFileDialog::getOpenFileNames(parent, tr(\"Open\"), folder, filter);\n"
                 "    }\n"
                 "\n"
                 "    const QString file = QFileDialog::getOpenFileName(parent, tr(\"Open\"), folder, filter);\n"
                 "    return file.isEmpty() ? QStringList() : QStringList(file);\n"
                 "}\n"
                 "\n"
                 "WebPage::WebPage(QWebEngineProfile *profile, QObject *parent)\n")
