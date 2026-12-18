"""A smaller library: the CometBoard applications, and the ruler, compass and protractor tools.

The Applications category shows the applications of CometBoard (resources/library/cometboard:
Timer, Random Seats, Random Student and the Trig and Geometry folders) instead of those
shipped with OpenBoard, which are not installed (see the Windows build). A folder of that
directory becomes a folder of the category. There is no Interactivities or Web search
category any more.
Documents which already contain other tools or widgets still open with them: only the
library stops offering them.
"""

TITLE = "smaller library"

TOOLS_NOT_OFFERED = ["mask", "axes", "triangle", "magnifier", "cache"]


def apply(tree):
    tree.replace("resources/etc/OpenBoard.config",
                 "ApplicationsDirectory=./library/applications\n",
                 "ApplicationsDirectory=./library/cometboard\n")

    for tool in TOOLS_NOT_OFFERED:
        tree.replace("src/tools/UBToolsManager.cpp",
                     f"    mDescriptors << {tool};\n",
                     f"    // CometBoard: {tool} is not offered in the library\n")

    tree.replace("src/board/UBFeaturesController.cpp",
                 "                    << flashElement\n"
                 "                    << interactElement\n"
                 "                    << applicationsElement\n"
                 "                    << shapesElement\n"
                 "                    << favoriteElement\n"
                 "                    << webSearchElement\n"
                 "                    << trashElement;",
                 "                    << flashElement\n"
                 "                    << applicationsElement\n"
                 "                    << shapesElement\n"
                 "                    << favoriteElement\n"
                 "                    << trashElement;\n"
                 "    // CometBoard: the Interactivities and Web search categories are not offered")

    tree.replace("src/board/UBFeaturesController.cpp",
                 "            <<  QPair<QUrl, UBFeature>(mAdminShapesDirectoryPath, shapesElement)\n"
                 "            <<  QPair<QUrl, UBFeature>(mAdminInteractiveDirectoryPath, interactElement)\n"
                 "            <<  QPair<QUrl, UBFeature>(mLibInteractiveDirectoryPath, interactElement)\n"
                 "            <<  QPair<QUrl, UBFeature>(trashDirectoryPath, trashElement)\n"
                 "            <<  QPair<QUrl, UBFeature>(mLibSearchDirectoryPath, webSearchElement);",
                 "            <<  QPair<QUrl, UBFeature>(mAdminShapesDirectoryPath, shapesElement)\n"
                 "            <<  QPair<QUrl, UBFeature>(trashDirectoryPath, trashElement);")
