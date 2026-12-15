"""Monitors are chosen from a list, and one board can span several monitors.

The Display tab lists the detected monitors ("Monitor 1", "Monitor 2", "Monitors 1 + 2"...)
instead of asking for a list of screen numbers. The new code lives in src/custom:
UBMonitorChooser is the list, UBMonitorSpan shows the board across several monitors.

The multi display mode of OpenBoard, showing a copy of the board on a second monitor or a
projector, is turned off: the list replaces it.
"""

TITLE = "monitor chooser and spanning"

PREFERENCES = "src/core/UBPreferencesController.cpp"
DISPLAY_MANAGER = "src/core/UBDisplayManager.cpp"
APPLICATION = "src/core/UBApplication.cpp"
APPLICATION_CONTROLLER = "src/core/UBApplicationController.cpp"


def apply(tree):
    _show_monitor_list(tree)
    _span_board_window(tree)


def _show_monitor_list(tree):
    # the list of monitors replaces the multi display mode (a copy of the board on another
    # monitor) and its Multi Screen switch in the menu, which could not be turned off any more
    tree.replace(APPLICATION,
                 "            menu->addAction(mainWindow->actionMultiScreen);\n",
                 "")

    tree.replace(APPLICATION,
                 "    bool bUseMultiScreen = UBSettings::settings()->appUseMultiscreen->get().toBool();\n",
                 "    const bool bUseMultiScreen = false;\n")

    tree.replace(DISPLAY_MANAGER,
                 "    mUseMultiScreen = UBSettings::settings()->appUseMultiscreen->get().toBool();\n",
                 "    mUseMultiScreen = false;\n")

    tree.replace(PREFERENCES,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBMonitorChooser.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.insert_after(PREFERENCES,
                      "    mPreferencesUI->versionLabel->setText(tr(\"version: \") + UBApplication::applicationVersion());\n",
                      "\n"
                      "    // CometBoard: the monitors are chosen from a list, which fills the screen list\n"
                      "    mPreferencesUI->multiDisplayGroupBox->setTitle(tr(\"Monitors\"));\n"
                      "    mPreferencesUI->screenList->hide();\n"
                      "    mPreferencesUI->screenList_label->hide();\n"
                      "    mPreferencesUI->displayBrowserPageCheckBox->hide();\n"
                      "    mPreferencesUI->gridLayout_2->addWidget(new UBMonitorChooser(mPreferencesWindow, mPreferencesUI->multiDisplayGroupBox,\n"
                      "                                                                 mPreferencesUI->screenList), 3, 0, 1, 5);\n")


def _span_board_window(tree):
    for path in [DISPLAY_MANAGER, APPLICATION_CONTROLLER]:
        tree.replace(path,
                     "#include \"core/memcheck.h\"\n",
                     "#include \"custom/UBMonitorSpan.h\"\n"
                     "\n"
                     "#include \"core/memcheck.h\"\n")

    tree.insert_after(APPLICATION,
                      "#include \"custom/UBTheme.h\"\n",
                      "#include \"custom/UBMonitorSpan.h\"\n")

    # place the board again when the spanned monitors change, like for the screen list
    tree.insert_after(DISPLAY_MANAGER,
                      "    connect(UBSettings::settings()->appScreenList, &UBSetting::changed, this, &UBDisplayManager::adjustScreens);\n",
                      "    connect(UBMonitorSpan::setting(), &UBSetting::changed, this, &UBDisplayManager::adjustScreens);\n")

    # every place showing the board window full screen
    tree.replace(DISPLAY_MANAGER,
                 "        UBPlatformUtils::showFullScreen(controlWidget);\n",
                 "        UBMonitorSpan::showFullScreen(controlWidget);\n")

    tree.replace(APPLICATION,
                 "            UBPlatformUtils::showFullScreen(mainWindow);\n",
                 "            UBMonitorSpan::showFullScreen(mainWindow);\n")

    tree.replace(APPLICATION_CONTROLLER,
                 "    UBPlatformUtils::showFullScreen(mMainWindow);\n",
                 "    UBMonitorSpan::showFullScreen(mMainWindow);\n")
