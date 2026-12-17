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

#include <QWidget>

class QAction;
class QToolBar;
class QWebEngineView;

/**
 * @brief The raised hand of the toolbar, picking a random student.
 *
 * The button opens a small panel under it with the Random Student application of the
 * library (library/cometboard/RandomStudent.wgt), which picks a student at once. Like the
 * applications placed on a page, it reaches the classes through UBClassStore.
 */
class UBStudentPicker : public QWidget
{
    Q_OBJECT

public:
    /** Adds the button to the toolbar, after the given action and the line which follows it. */
    static void addToToolbar(QToolBar* toolbar, QAction* afterAction);

private:
    explicit UBStudentPicker(QWidget* parent);

    void toggleBelow(QWidget* button);
    void pick();

    QWebEngineView* mView{nullptr};
    bool mLoaded{false};
};
