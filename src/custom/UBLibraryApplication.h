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

#include <QString>

class QAction;
class QObject;

/**
 * @brief An application of the CometBoard library (library/cometboard), such as the Timer.
 *
 * It gives the path and icon of the application, and an action placing it in the middle of
 * the visible part of the page, like a drag from the library would.
 */
class UBLibraryApplication
{
public:
    /** @param folder the folder of the application in the library, e.g. "Timer.wgt" */
    static QString path(const QString& folder);
    static QString iconPath(const QString& folder);

    static QAction* createAddAction(QObject* parent, const QString& folder, const QString& text, const QString& toolTip);

private:
    static void addToPage(const QString& folder);
};
