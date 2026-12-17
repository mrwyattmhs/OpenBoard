"""The objects CometBoard gives to the applications of a page, through their web channel.

The applications run from local files, for which the web engine refuses browser storage, and
they cannot reach the board on their own. Every application placed on a page gets:

- window.channel.cometboard: the classes and photos (src/custom/UBClassStore)
- window.channel.cometboardPage: putting a picture on the page (src/custom/UBPagePicture)
"""

TITLE = "objects for the applications"

WIDGET_ITEM = "src/domain/UBGraphicsWidgetItem.cpp"


def apply(tree):
    tree.replace(WIDGET_ITEM,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBClassStore.h\"\n"
                 "#include \"custom/UBPagePicture.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(WIDGET_ITEM,
                 "        mUniboardAPI = new UBWidgetUniboardAPI(scene(), this);\n"
                 "        mWebEngineView->page()->webChannel()->registerObject(\"sankore\", mUniboardAPI);\n",
                 "        mUniboardAPI = new UBWidgetUniboardAPI(scene(), this);\n"
                 "        mWebEngineView->page()->webChannel()->registerObject(\"sankore\", mUniboardAPI);\n"
                 "\n"
                 "        // CometBoard: the classes of Random Seats and Random Student, and the page\n"
                 "        UBClassStore::registerIn(mWebEngineView->page());\n"
                 "        UBPagePicture::registerIn(mWebEngineView->page());\n")
