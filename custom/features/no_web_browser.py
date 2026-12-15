"""No built-in web browser: the Web button, its shortcut and its Network settings are hidden.

Links open in the normal browser of the computer (see default_settings).
"""

TITLE = "no built-in web browser"


def apply(tree):
    tree.replace("src/core/UBApplicationController.cpp",
                 "    mMainWindow->actionWeb->setVisible(Internet != mMainMode || highResolution);\n",
                 "    // CometBoard: the built-in web browser is not offered\n"
                 "    mMainWindow->actionWeb->setVisible(false);\n")

    tree.replace("src/core/UBApplicationController.cpp",
                 "    mMainWindow->actionWeb->setEnabled(mMainMode != Internet);\n",
                 "    mMainWindow->actionWeb->setEnabled(false);\n")

    tree.replace("src/core/UBShortcutManager.cpp",
                 "                   mainWindow->actionBoard,\n"
                 "                   mainWindow->actionWeb,\n",
                 "                   mainWindow->actionBoard,\n")

    tree.insert_after("src/core/UBPreferencesController.cpp",
                      "    mPreferencesUI->mainTabWidget->setCurrentWidget(mPreferencesUI->displayTab);\n",
                      "\n"
                      "    // CometBoard: no built-in web browser, so its Network settings are not shown\n"
                      "    mPreferencesUI->mainTabWidget->removeTab(mPreferencesUI->mainTabWidget->indexOf(mPreferencesUI->networkTab));\n")
