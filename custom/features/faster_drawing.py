"""Faster writing: the page thumbnail is updated once the writing pauses.

In OpenBoard, every paint of the board while writing also renders the changed area into the
thumbnail of the page (left palette), during the same paint. Measured on a busy page, this
is about two thirds of the time of each paint. CometBoard collects the changed areas and
updates the thumbnail once, 300 ms after the last paint, so that writing paints only the board.
"""

TITLE = "faster drawing"

THUMBNAILS_HEADER = "src/gui/UBBoardThumbnailsView.h"
THUMBNAILS = "src/gui/UBBoardThumbnailsView.cpp"

# time without painting after which the thumbnail is updated
THUMBNAIL_DELAY_MS = 300


def apply(tree):
    tree.insert_after(THUMBNAILS_HEADER,
                      "    int mCurrentIndex{-1};\n"
                      "    bool mScrollbarVisible{false};\n",
                      "\n"
                      "    // CometBoard: areas of the page changed since the last thumbnail update\n"
                      "    void flushThumbnailUpdate();\n"
                      "    QTimer mThumbnailUpdateTimer;\n"
                      "    QRectF mPendingThumbnailRegion;\n"
                      "    int mPendingThumbnailIndex{-1};\n"
                      "    bool mPendingFullThumbnail{false};\n")

    tree.insert_after(THUMBNAILS,
                      "    mLongPressTimer.setSingleShot(true);\n",
                      "\n"
                      f"    mThumbnailUpdateTimer.setInterval({THUMBNAIL_DELAY_MS});\n"
                      "    mThumbnailUpdateTimer.setSingleShot(true);\n"
                      "    connect(&mThumbnailUpdateTimer, &QTimer::timeout, this, &UBBoardThumbnailsView::flushThumbnailUpdate);\n")

    # pending changes belong to the previous document
    tree.insert_after(THUMBNAILS,
                      "void UBBoardThumbnailsView::setDocument(std::shared_ptr<UBDocument> document)\n"
                      "{\n",
                      "    flushThumbnailUpdate();\n"
                      "\n")

    tree.replace(THUMBNAILS,
                 "void UBBoardThumbnailsView::updateThumbnailPixmap(const QRectF region)\n"
                 "{\n"
                 "    const int index = UBApplication::boardController->activeSceneIndex();\n"
                 "    auto thumbnail = mDocument->thumbnailScene()->thumbnailAt(index);\n"
                 "\n"
                 "    if (thumbnail)\n"
                 "    {\n"
                 "        thumbnail->updatePixmap(region);\n"
                 "    }\n"
                 "}\n",
                 "void UBBoardThumbnailsView::updateThumbnailPixmap(const QRectF region)\n"
                 "{\n"
                 "    // CometBoard: collect the changed areas, the thumbnail is updated once the writing pauses\n"
                 "    const int index = UBApplication::boardController->activeSceneIndex();\n"
                 "\n"
                 "    if (index != mPendingThumbnailIndex)\n"
                 "    {\n"
                 "        flushThumbnailUpdate();\n"
                 "        mPendingThumbnailIndex = index;\n"
                 "    }\n"
                 "\n"
                 "    if (region.isNull())\n"
                 "    {\n"
                 "        mPendingFullThumbnail = true;\n"
                 "    }\n"
                 "    else\n"
                 "    {\n"
                 "        mPendingThumbnailRegion = mPendingThumbnailRegion.united(region);\n"
                 "    }\n"
                 "\n"
                 "    mThumbnailUpdateTimer.start();\n"
                 "}\n"
                 "\n"
                 "void UBBoardThumbnailsView::flushThumbnailUpdate()\n"
                 "{\n"
                 "    const bool hasChanges = mPendingFullThumbnail || !mPendingThumbnailRegion.isNull();\n"
                 "\n"
                 "    if (hasChanges && mPendingThumbnailIndex >= 0 && mDocument)\n"
                 "    {\n"
                 "        auto thumbnail = mDocument->thumbnailScene()->thumbnailAt(mPendingThumbnailIndex);\n"
                 "\n"
                 "        if (thumbnail)\n"
                 "        {\n"
                 "            // a null region updates the whole thumbnail\n"
                 "            thumbnail->updatePixmap(mPendingFullThumbnail ? QRectF() : mPendingThumbnailRegion);\n"
                 "        }\n"
                 "    }\n"
                 "\n"
                 "    mThumbnailUpdateTimer.stop();\n"
                 "    mPendingThumbnailRegion = QRectF();\n"
                 "    mPendingFullThumbnail = false;\n"
                 "    mPendingThumbnailIndex = -1;\n"
                 "}\n")
