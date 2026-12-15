"""Menus open on the monitor where CometBoard is shown.

With monitors using a different scaling, Qt may keep the primary monitor for a window
moved to another monitor by code, so that its menus open on the primary monitor. Each
window is now given the monitor it is placed on.
"""

TITLE = "menus on the right monitor"

DISPLAY_MANAGER = "src/core/UBDisplayManager.cpp"


def apply(tree):
    tree.replace(DISPLAY_MANAGER,
                 "        widget(ScreenRole::Desktop)->hide();\n",
                 "        widget(ScreenRole::Desktop)->hide();\n"
                 "        widget(ScreenRole::Desktop)->setScreen(screen(ScreenRole::Control));\n")

    tree.insert_after(DISPLAY_MANAGER,
                      "        controlWidget->showNormal();\n",
                      "\n"
                      "        // CometBoard: tell Qt which screen the window is on. Otherwise, with screens using a\n"
                      "        // different scaling, Qt may keep the primary screen and open menus and dialogs there.\n"
                      "        controlWidget->setScreen(screen(ScreenRole::Control));\n")

    tree.insert_after(DISPLAY_MANAGER,
                      "        widget(ScreenRole::Display)->showNormal();\n",
                      "        widget(ScreenRole::Display)->setScreen(screen(ScreenRole::Display));\n")

    tree.insert_after(DISPLAY_MANAGER,
                      "                previous->showNormal();\n",
                      "                previous->setScreen(screen(role));\n")
