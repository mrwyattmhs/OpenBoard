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

#include "UBPagePicture.h"

#include <QByteArray>
#include <QCoreApplication>
#include <QDebug>
#include <QImage>
#include <QRectF>
#include <QWebChannel>
#include <QWebEnginePage>

#include "board/UBBoardController.h"
#include "core/UBApplication.h"
#include "domain/UBGraphicsScene.h"

static const char* const sChannelName = "cometboardPage";
static const char* const sPngDataUrl = "data:image/png;base64,";

// the part of the page the picture is given, leaving a margin around it
static const qreal sPageFill = 0.96;

UBPagePicture* UBPagePicture::instance()
{
    static UBPagePicture* picture = new UBPagePicture(QCoreApplication::instance());
    return picture;
}

void UBPagePicture::registerIn(QWebEnginePage* page)
{
    if (!page->webChannel())
    {
        page->setWebChannel(new QWebChannel(page));
    }

    page->webChannel()->registerObject(sChannelName, instance());
}

UBPagePicture::UBPagePicture(QObject* parent)
    : QObject(parent)
{
}

bool UBPagePicture::insert(const QString& dataUrl)
{
    if (!dataUrl.startsWith(sPngDataUrl))
    {
        return false;
    }

    const QByteArray data = QByteArray::fromBase64(dataUrl.mid(static_cast<int>(qstrlen(sPngDataUrl))).toLatin1());
    const QSize pictureSize = QImage::fromData(data, "PNG").size();

    if (pictureSize.isEmpty())
    {
        return false;
    }

    std::shared_ptr<UBGraphicsScene> scene = UBApplication::boardController->activeScene();

    if (!scene)
    {
        return false;
    }

    // the page is centered on the origin
    const QSize page = scene->nominalSize();
    const qreal scale = qMin(qMin(sPageFill * page.width() / pictureSize.width(),
                                  sPageFill * page.height() / pictureSize.height()),
                             1.0);

    scene->addImage(data, nullptr, QPointF(0, 0), scale);
    return true;
}
