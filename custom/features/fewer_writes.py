"""Fewer writes to the data folder (Google Drive): every write is uploaded again by Drive.

- While the teacher writes, OpenBoard saves the page every 30 seconds. CometBoard saves it
  every 2 minutes; a page is still saved at once when another page or document is opened,
  and when CometBoard is closed. At most 2 minutes of writing can be lost if it crashes.
- With each save, OpenBoard writes a picture of every application of the page (its snapshot),
  even when the application did not change. CometBoard writes it only when it changed.
"""

TITLE = "fewer writes"

BOARD_CONTROLLER = "src/board/UBBoardController.cpp"
WIDGET_ITEM_HEADER = "src/domain/UBGraphicsWidgetItem.h"
WIDGET_ITEM = "src/domain/UBGraphicsWidgetItem.cpp"


def apply(tree):
    # --- the page while writing: every 2 minutes ---------------------------------

    tree.replace(BOARD_CONTROLLER,
                 "        mQuickSaveTimer->setInterval(30 * 1000);\n",
                 "        // CometBoard: every 2 minutes, each save is uploaded again by Google Drive\n"
                 "        mQuickSaveTimer->setInterval(2 * 60 * 1000);\n")

    tree.replace(BOARD_CONTROLLER,
                 "    // at most about 30 seconds of work can be lost when OpenBoard crashes or is killed.\n",
                 "    // at most about 2 minutes of work can be lost when OpenBoard crashes or is killed.\n")

    # --- snapshots of the applications: only when they changed --------------------

    tree.replace(WIDGET_ITEM_HEADER,
                 "        QPixmap mSnapshot;\n",
                 "        QPixmap mSnapshot;\n"
                 "        mutable QImage mSavedSnapshot; // CometBoard: the snapshot last written\n")

    tree.replace(WIDGET_ITEM,
                 "#include <QWebEngineView>\n",
                 "#include <QWebEngineView>\n"
                 "#include <QFileInfo>\n"
                 "#include <QImage>\n")

    tree.replace(WIDGET_ITEM,
                 "void UBGraphicsWidgetItem::saveSnapshot() const\n"
                 "{\n"
                 "    if (mSnapshotFile.isLocalFile() && !mSnapshot.isNull())\n"
                 "    {\n"
                 "        mSnapshot.save(mSnapshotFile.toLocalFile());\n"
                 "    }\n"
                 "}\n",
                 "void UBGraphicsWidgetItem::saveSnapshot() const\n"
                 "{\n"
                 "    if (mSnapshotFile.isLocalFile() && !mSnapshot.isNull())\n"
                 "    {\n"
                 "        // CometBoard: written only when it changed or its file is missing, e.g. in a copy\n"
                 "        // of the document\n"
                 "        const QString path = mSnapshotFile.toLocalFile();\n"
                 "        const QImage snapshot = mSnapshot.toImage();\n"
                 "\n"
                 "        if (snapshot != mSavedSnapshot || !QFileInfo::exists(path))\n"
                 "        {\n"
                 "            if (snapshot.save(path))\n"
                 "            {\n"
                 "                mSavedSnapshot = snapshot;\n"
                 "            }\n"
                 "        }\n"
                 "    }\n"
                 "}\n")
