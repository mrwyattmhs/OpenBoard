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

#include "UBLibraryApplication.h"

#include <QAction>
#include <QDebug>
#include <QDir>
#include <QIcon>
#include <QUrl>

#include "board/UBBoardController.h"
#include "board/UBBoardView.h"
#include "core/UBApplication.h"
#include "core/UBSettings.h"

QString UBLibraryApplication::path(const QString& folder)
{
    return UBSettings::settings()->applicationApplicationsLibraryDirectory() + "/" + folder;
}

QString UBLibraryApplication::iconPath(const QString& folder)
{
    return path(folder) + "/icon.svg";
}

QAction* UBLibraryApplication::createAddAction(QObject* parent, const QString& folder, const QString& text, const QString& toolTip)
{
    auto* action = new QAction(QIcon(iconPath(folder)), text, parent);
    action->setToolTip(toolTip);

    QObject::connect(action, &QAction::triggered, action, [folder]() {
        addToPage(folder);
    });

    return action;
}

void UBLibraryApplication::addToPage(const QString& folder)
{
    UBBoardController* board = UBApplication::boardController;

    if (!board || !board->controlView())
    {
        return;
    }

    if (!QDir(path(folder)).exists())
    {
        qWarning() << "Library application not found:" << path(folder);
        return;
    }

    UBBoardView* view = board->controlView();
    const QPointF center = view->mapToScene(view->viewport()->rect().center());

    board->addW3cWidget(QUrl::fromLocalFile(path(folder)), center);
}
