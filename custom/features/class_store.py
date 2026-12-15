"""The classes of Random Seats and Random Student are kept in the data directory.

The web engine refuses browser storage to the applications, which run from local files.
Every application placed on a page reaches src/custom/UBClassStore through its web channel
instead, as window.channel.cometboard.
"""

TITLE = "class store for the applications"

WIDGET_ITEM = "src/domain/UBGraphicsWidgetItem.cpp"


def apply(tree):
    tree.replace(WIDGET_ITEM,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBClassStore.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(WIDGET_ITEM,
                 "        mUniboardAPI = new UBWidgetUniboardAPI(scene(), this);\n"
                 "        mWebEngineView->page()->webChannel()->registerObject(\"sankore\", mUniboardAPI);\n",
                 "        mUniboardAPI = new UBWidgetUniboardAPI(scene(), this);\n"
                 "        mWebEngineView->page()->webChannel()->registerObject(\"sankore\", mUniboardAPI);\n"
                 "\n"
                 "        // CometBoard: the classes of Random Seats and Random Student\n"
                 "        UBClassStore::registerIn(mWebEngineView->page());\n")
