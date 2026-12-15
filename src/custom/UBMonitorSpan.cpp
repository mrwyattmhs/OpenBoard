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

#include "UBMonitorSpan.h"

#include <QScreen>
#include <QWidget>

#include "core/UBApplication.h"
#include "core/UBDisplayManager.h"
#include "core/UBSetting.h"
#include "core/UBSettings.h"
#include "frameworks/UBPlatformUtils.h"

// set on a window made frameless to span, so that only that change is undone
static const char* const sSpanningProperty = "cometBoardSpanning";

UBSetting* UBMonitorSpan::setting()
{
    // owned by UBSettings, like the other settings
    static UBSetting* setting = new UBSetting(UBSettings::settings(), "App", "SpannedMonitors", QStringList());
    return setting;
}

QStringList UBMonitorSpan::monitors()
{
    return setting()->get().toStringList();
}

void UBMonitorSpan::setMonitors(const QStringList& monitors)
{
    if (monitors != UBMonitorSpan::monitors())
    {
        setting()->set(monitors);
    }
}

QRect UBMonitorSpan::geometry()
{
    if (UBSettings::settings()->appRunInWindow->get().toBool() || !UBApplication::displayManager)
    {
        return QRect();
    }

    const QList<QScreen*> screens = UBApplication::displayManager->availableScreens();
    QRect spanned;
    int spannedCount = 0;

    for (const QString& monitor : monitors())
    {
        const int index = monitor.toInt() - 1;

        if (index >= 0 && index < screens.size() && screens.at(index))
        {
            spanned = spanned.united(screens.at(index)->geometry());
            ++spannedCount;
        }
    }

    return spannedCount >= 2 ? spanned : QRect();
}

void UBMonitorSpan::showFullScreen(QWidget* widget)
{
    const bool isBoardWindow = UBApplication::displayManager
            && widget == UBApplication::displayManager->widget(ScreenRole::Control);
    const QRect spanned = isBoardWindow ? geometry() : QRect();

    if (spanned.isEmpty())
    {
        if (widget->property(sSpanningProperty).toBool())
        {
            widget->setWindowFlag(Qt::FramelessWindowHint, false);
            widget->setProperty(sSpanningProperty, false);
        }

        UBPlatformUtils::showFullScreen(widget);
        return;
    }

    if (!widget->windowFlags().testFlag(Qt::FramelessWindowHint))
    {
        widget->setWindowFlag(Qt::FramelessWindowHint, true);
        widget->setProperty(sSpanningProperty, true);
    }

    widget->showNormal();
    widget->setGeometry(spanned);
    widget->show();
    widget->raise();
}
