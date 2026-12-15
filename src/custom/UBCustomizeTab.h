/*
 * Copyright (C) 2026 CometBoard contributors
 *
 * This file is part of CometBoard, a customized version of OpenBoard.
 *
 * CometBoard is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, version 3 of the License,
 * with a specific linking exception for the OpenSSL project's
 * "OpenSSL" library (or with modified versions of it that use the
 * same license as the "OpenSSL" library).
 *
 * CometBoard is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with CometBoard. If not, see <http://www.gnu.org/licenses/>.
 */

#pragma once

#include <QCoreApplication>

class QColor;
class QFrame;
class QPushButton;
class QTabWidget;
class QWidget;

/**
 * @brief Turns the Pen tab of the preferences into the Customize tab.
 *
 * The tab keeps the pen settings in a "Pen" group and gets an "Application color" group
 * above them, where the user chooses the color of the interface (see UBTheme).
 */
class UBCustomizeTab
{
    Q_DECLARE_TR_FUNCTIONS(UBCustomizeTab)

public:
    static void setUp(QTabWidget* tabs, QWidget* penTab, QFrame* penFrame);

private:
    static QWidget* createApplicationColorGroup(QWidget* parent);
    static void chooseApplicationColor(QPushButton* colorButton);
    static void showColor(QPushButton* colorButton, const QColor& color);
};
