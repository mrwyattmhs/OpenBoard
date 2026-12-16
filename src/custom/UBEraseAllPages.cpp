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

#include "UBEraseAllPages.h"

#include <QAction>
#include <QApplication>
#include <QCoreApplication>
#include <QIcon>

#include "board/UBBoardController.h"
#include "core/UBApplication.h"
#include "core/UBPersistenceManager.h"
#include "document/UBDocument.h"
#include "document/UBDocumentProxy.h"
#include "domain/UBGraphicsScene.h"
#include "domain/UBGraphicsStrokesGroup.h"
#include "gui/UBMainWindow.h"

static QString tr(const char* text)
{
    return QCoreApplication::translate("UBEraseAllPages", text);
}

static bool hasAnnotations(const std::shared_ptr<UBGraphicsScene>& scene)
{
    for (QGraphicsItem* item : scene->items())
    {
        if (item->type() == UBGraphicsStrokesGroup::Type)
        {
            return true;
        }
    }

    return false;
}

QAction* UBEraseAllPages::createAction(QObject* parent)
{
    auto* action = new QAction(QIcon(":/images/erasePalette/eraseAnnotation.svg"),
                               tr("Erase Annotations\n(All Pages)"), parent);
    action->setToolTip(tr("Erase the annotations of every page of the document"));
    QObject::connect(action, &QAction::triggered, action, &UBEraseAllPages::eraseAnnotations);
    return action;
}

void UBEraseAllPages::eraseAnnotations()
{
    UBBoardController* board = UBApplication::boardController;
    std::shared_ptr<UBDocumentProxy> document = board->selectedDocument();

    if (!document)
    {
        return;
    }

    const int pageCount = document->pageCount();
    const QString question = tr("Erase the annotations of all %1 pages?\n\n"
                                "Images, texts and the other items stay. "
                                "Only the page shown can be brought back with Undo.").arg(pageCount);

    if (!UBApplication::mainWindow->yesNoQuestion(tr("Erase Annotations (All Pages)"), question))
    {
        return;
    }

    QApplication::setOverrideCursor(Qt::WaitCursor);

    UBPersistenceManager* persistence = UBPersistenceManager::persistenceManager();
    std::shared_ptr<UBDocument> pages = UBDocument::getDocument(document);
    int unread = 0;

    for (int index = 0; index < pageCount; ++index)
    {
        if (index == board->activeSceneIndex())
        {
            // as Erase Annotations: with Undo, saved as the page is
            board->clearSceneAnnotation();
            continue;
        }

        std::shared_ptr<UBGraphicsScene> scene = persistence->loadDocumentScene(document, index, false);

        if (!scene)
        {
            ++unread;
            continue;
        }

        if (!hasAnnotations(scene))
        {
            continue;
        }

        // the undo history holds the page shown only
        const bool undo = scene->isURStackIsEnabled();
        scene->setURStackEnable(false);
        scene->clearContent(UBGraphicsScene::clearAnnotations);
        scene->setURStackEnable(undo);

        pages->persistPage(scene, index, false, true);
    }

    QApplication::restoreOverrideCursor();

    if (unread > 0)
    {
        UBApplication::showMessage(tr("%1 pages could not be read and were left as they are.").arg(unread));
    }
}
