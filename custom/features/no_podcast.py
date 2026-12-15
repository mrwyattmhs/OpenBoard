"""No podcast (screen recording) in the main menu."""

TITLE = "no podcast"


def apply(tree):
    tree.replace("src/core/UBApplication.cpp",
                 "            menu->addAction(mainWindow->actionPodcast);\n"
                 "            mainWindow->actionPodcast->setText(tr(\"Podcast\"));\n"
                 "\n"
                 "            menu->addSeparator();\n",
                 "            // CometBoard: podcast (screen recording) is not offered\n")
