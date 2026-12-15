"""A smaller library: only the ruler, compass and protractor tools, no Interactivities or Web search.

The applications, interactivities and web searches shipped with OpenBoard are not installed
(see the Windows build). Documents which already contain other tools or widgets still open
with them: only the library stops offering them.
"""

TITLE = "smaller library"

TOOLS_NOT_OFFERED = ["mask", "axes", "triangle", "magnifier", "cache"]


def apply(tree):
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
