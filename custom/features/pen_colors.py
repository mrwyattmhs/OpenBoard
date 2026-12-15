"""Pen and marker colors are chosen from a full color palette.

In OpenBoard, each of the 5 colors of the pen and of the marker cycles through a short list
when it is clicked, and the first one cannot be changed. In CometBoard, a click opens a
color dialog where any color can be chosen, for all 5 colors.

The color picker keeps cycling through its list for the grid colors of the Display tab,
whose opacity setting relies on the position of the color in that list.
"""

TITLE = "pen colors from a palette"

PICKER_HEADER = "src/gui/UBColorPicker.h"
PICKER = "src/gui/UBColorPicker.cpp"
PREFERENCES = "src/core/UBPreferencesController.cpp"


def apply(tree):
    _let_picker_choose_any_color(tree)
    _use_any_color_for_brushes(tree)
    _make_dark_background_label_readable(tree)


def _let_picker_choose_any_color(tree):
    tree.replace(PICKER_HEADER,
                 "        int selectedColorIndex() const\n",
                 "        /** Selects the color, adding it to the colors when it is not one of them. */\n"
                 "        void setSelectedColor(const QColor& color);\n"
                 "\n"
                 "        /** When set, a click opens a color dialog instead of selecting the next color. */\n"
                 "        void setChoosesAnyColor(bool choosesAnyColor)\n"
                 "        {\n"
                 "            mChoosesAnyColor = choosesAnyColor;\n"
                 "        }\n"
                 "\n"
                 "        int selectedColorIndex() const\n")

    tree.replace(PICKER_HEADER,
                 "        int mSelectedColorIndex;\n};",
                 "        int mSelectedColorIndex;\n"
                 "        bool mChoosesAnyColor{false};\n"
                 "\n"
                 "        void chooseAnyColor();\n"
                 "};")

    tree.insert_after(PICKER,
                      "#include <QtGui>\n",
                      "#include <QColorDialog>\n")

    # a selected index outside the colors is no longer possible, but painting stays safe
    tree.replace(PICKER,
                 "    if (mSelectedColorIndex < mColors.size())\n",
                 "    if (mSelectedColorIndex >= 0 && mSelectedColorIndex < mColors.size())\n")

    tree.replace(PICKER,
                 "    if (event->buttons() & Qt::LeftButton)\n"
                 "    {\n"
                 "        mSelectedColorIndex++;\n",
                 "    if ((event->buttons() & Qt::LeftButton) && mChoosesAnyColor)\n"
                 "    {\n"
                 "        chooseAnyColor();\n"
                 "    }\n"
                 "    else if (event->buttons() & Qt::LeftButton)\n"
                 "    {\n"
                 "        mSelectedColorIndex++;\n")

    tree.replace(PICKER,
                 "        emit colorSelected(mColors.at(mSelectedColorIndex));\n"
                 "\n"
                 "    }\n"
                 "}\n",
                 "        emit colorSelected(mColors.at(mSelectedColorIndex));\n"
                 "\n"
                 "    }\n"
                 "}\n"
                 "\n"
                 "void UBColorPicker::setSelectedColor(const QColor& color)\n"
                 "{\n"
                 "    int index = mColors.indexOf(color);\n"
                 "\n"
                 "    if (index < 0)\n"
                 "    {\n"
                 "        mColors.append(color);\n"
                 "        index = mColors.size() - 1;\n"
                 "    }\n"
                 "\n"
                 "    setSelectedColorIndex(index);\n"
                 "}\n"
                 "\n"
                 "void UBColorPicker::chooseAnyColor()\n"
                 "{\n"
                 "    const bool hasSelection = mSelectedColorIndex >= 0 && mSelectedColorIndex < mColors.size();\n"
                 "    const QColor current = hasSelection ? mColors.at(mSelectedColorIndex) : QColor(Qt::black);\n"
                 "\n"
                 "    QColor chosen = QColorDialog::getColor(current, this, tr(\"Choose a color\"));\n"
                 "\n"
                 "    if (!chosen.isValid())\n"
                 "    {\n"
                 "        // the user cancelled\n"
                 "        return;\n"
                 "    }\n"
                 "\n"
                 "    // the dialog has no opacity: keep the one of the current color\n"
                 "    chosen.setAlpha(current.alpha());\n"
                 "\n"
                 "    setSelectedColor(chosen);\n"
                 "    emit colorSelected(chosen);\n"
                 "}\n")


def _use_any_color_for_brushes(tree):
    for background in ["light", "dark"]:
        capitalized = background.capitalize()
        picker0 = f"{background}BackgroundColorPicker0"

        # the first color becomes changeable like the others
        tree.replace(PREFERENCES,
                     f"    QList<QColor> first{capitalized}BackgroundColor;\n"
                     f"    first{capitalized}BackgroundColor.append({background}BackgroundColors[0]);\n"
                     f"\n"
                     f"    {picker0}->setColors(first{capitalized}BackgroundColor);\n"
                     f"    {picker0}->setSelectedColorIndex(0);\n"
                     f"    {background}BackgroundColorPickers.append({picker0});\n",
                     f"    {picker0}->setColors({background}BackgroundColors);\n"
                     f"    {picker0}->setSelectedColor({background}BackgroundSelectedColors.at(0));\n"
                     f"    {picker0}->setChoosesAnyColor(true);\n"
                     f"    {background}BackgroundColorPickers.append({picker0});\n"
                     f"\n"
                     f"    QObject::connect({picker0}, SIGNAL(colorSelected(const QColor&)), controller, SLOT(colorSelected(const QColor&)));\n")

        tree.replace(PREFERENCES,
                     f"        picker->setSelectedColorIndex({background}BackgroundColors.indexOf({background}BackgroundSelectedColors.at(i)));\n",
                     f"        picker->setSelectedColor({background}BackgroundSelectedColors.at(i));\n"
                     f"        picker->setChoosesAnyColor(true);\n")

    # "Default settings" of the pen and marker tabs
    tree.replace_pattern(PREFERENCES,
                         r"(m(?:Pen|Marker)Properties->\w+ColorPickers\[i\])->setSelectedColorIndex\(\w+\.indexOf\("
                         r"(settings->\w+Colors\((?:true|false)\)\.at\(i\))\)\);",
                         r"\1->setSelectedColor(\2);",
                         count=4)


def _make_dark_background_label_readable(tree):
    # the application style sheet gives all texts a dark color, also on the black strip
    tree.insert_after(PREFERENCES,
                      "    darkBackgroundLabel->setPalette(darkBackgroundPalette);\n",
                      "    darkBackgroundLabel->setStyleSheet(\"color: white\");\n")
