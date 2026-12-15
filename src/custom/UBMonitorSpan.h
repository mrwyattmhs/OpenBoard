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

#include <QRect>
#include <QStringList>

class QWidget;
class UBSetting;

/**
 * @brief Shows one board across several monitors.
 *
 * The monitors are saved as their numbers (1 for the first available screen). A full screen
 * window covers a single monitor, so a spanning board is a frameless window covering all of
 * them. The board spans only when at least two of the saved monitors are available and
 * CometBoard does not run in a window.
 */
class UBMonitorSpan
{
public:
    static UBSetting* setting();

    static QStringList monitors();
    static void setMonitors(const QStringList& monitors);

    /** The area covered by the spanned monitors, or an empty rectangle when not spanning. */
    static QRect geometry();

    /**
     * Shows the board window across the spanned monitors, or full screen on its monitor
     * when not spanning. Other windows are shown full screen.
     */
    static void showFullScreen(QWidget* widget);
};
