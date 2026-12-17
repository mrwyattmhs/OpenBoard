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

#include "UBStudentPicker.h"

#include <QAction>
#include <QIcon>
#include <QScreen>
#include <QToolBar>
#include <QUrl>
#include <QVBoxLayout>
#include <QWebEnginePage>
#include <QWebEngineView>

#include "core/UBApplication.h"
#include "web/UBWebController.h"

#include "UBClassStore.h"
#include "UBLibraryApplication.h"

static const char* const sPickerFolder = "RandomStudent.wgt";
static const QSize sPanelSize(380, 250);

void UBStudentPicker::addToToolbar(QToolBar* toolbar, QAction* afterAction)
{
    auto* action = new QAction(QIcon(UBLibraryApplication::iconPath(sPickerFolder)), tr("Student"), toolbar);
    action->setToolTip(tr("Pick a random student"));

    // after the line which closes the group of the eraser, so that the student is a group of its own
    const QList<QAction*> actions = toolbar->actions();
    int index = actions.indexOf(afterAction) + 1;

    while (index < actions.size() && actions.at(index)->isSeparator())
    {
        ++index;
    }

    toolbar->insertAction(actions.value(index, nullptr), action);

    // created when first used, once the web profile of the applications exists
    UBStudentPicker* picker = nullptr;

    QObject::connect(action, &QAction::triggered, toolbar, [toolbar, action, picker]() mutable {
        if (!picker)
        {
            picker = new UBStudentPicker(toolbar->window());
        }

        picker->toggleBelow(toolbar->widgetForAction(action));
    });
}

UBStudentPicker::UBStudentPicker(QWidget* parent)
    : QWidget(parent, Qt::Tool | Qt::FramelessWindowHint | Qt::WindowStaysOnTopHint)
{
    setAttribute(Qt::WA_TranslucentBackground);
    resize(sPanelSize);

    mView = new QWebEngineView(this);
    mView->setPage(new QWebEnginePage(UBApplication::webController->webProfile(), mView));
    mView->page()->setBackgroundColor(Qt::transparent);

    // the classes, as for the applications placed on a page
    UBClassStore::registerIn(mView->page());
    UBWebController::injectScripts(mView);

    auto* layout = new QVBoxLayout(this);
    layout->setContentsMargins(0, 0, 0, 0);
    layout->addWidget(mView);

    // the application asks to be closed by changing its title
    connect(mView, &QWebEngineView::titleChanged, this, [this](const QString& title) {
        if (title.startsWith("close"))
        {
            hide();
        }
    });

    connect(mView, &QWebEngineView::loadFinished, this, [this](bool ok) {
        mLoaded = ok;
        if (ok && isVisible())
        {
            pick();
        }
    });
}

void UBStudentPicker::toggleBelow(QWidget* button)
{
    if (isVisible())
    {
        hide();
        return;
    }

    if (button)
    {
        QPoint position = button->mapToGlobal(QPoint(button->width() / 2 - width() / 2, button->height()));
        QScreen* screen = button->screen();

        if (screen)
        {
            const QRect available = screen->availableGeometry();
            position.setX(qBound(available.left(), position.x(), available.right() - width()));
        }

        move(position);
    }

    show();
    raise();

    if (mLoaded)
    {
        pick();
    }
    else
    {
        // "panel" shows the close button of the application
        QUrl url = QUrl::fromLocalFile(UBLibraryApplication::path(sPickerFolder) + "/index.html");
        url.setFragment("panel");
        mView->setUrl(url);
    }
}

void UBStudentPicker::pick()
{
    mView->page()->runJavaScript("pickOnOpen();");
}
