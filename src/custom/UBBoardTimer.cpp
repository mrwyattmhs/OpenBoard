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

#include "UBBoardTimer.h"

#include <QAction>
#include <QDebug>
#include <QDir>
#include <QIcon>
#include <QUrl>

#include "board/UBBoardController.h"
#include "board/UBBoardView.h"
#include "core/UBApplication.h"
#include "core/UBSettings.h"

QAction* UBBoardTimer::createAction(QObject* parent)
{
    auto* action = new QAction(QIcon(applicationPath() + "/icon.svg"), tr("Timer"), parent);
    action->setToolTip(tr("Add a timer to the page"));

    QObject::connect(action, &QAction::triggered, action, []() {
        addToPage();
    });

    return action;
}

QString UBBoardTimer::applicationPath()
{
    return UBSettings::settings()->applicationApplicationsLibraryDirectory() + "/Timer.wgt";
}

void UBBoardTimer::addToPage()
{
    UBBoardController* board = UBApplication::boardController;

    if (!board || !board->controlView())
    {
        return;
    }

    if (!QDir(applicationPath()).exists())
    {
        qWarning() << "Timer application not found:" << applicationPath();
        return;
    }

    UBBoardView* view = board->controlView();
    const QPointF center = view->mapToScene(view->viewport()->rect().center());

    board->addW3cWidget(QUrl::fromLocalFile(applicationPath()), center);
}
