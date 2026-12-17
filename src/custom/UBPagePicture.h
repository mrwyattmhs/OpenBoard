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

#include <QObject>

class QWebEnginePage;

/**
 * @brief Puts a picture made by an application on the page, as large as the page allows.
 *
 * Random Seats puts its seating chart on the page this way, to be shown to the class, printed
 * or exported with the document. The picture is only made smaller to fit the page, never
 * larger, so that it keeps the resolution it was drawn with and stays sharp on paper.
 */
class UBPagePicture : public QObject
{
    Q_OBJECT

public:
    static UBPagePicture* instance();

    /** Makes it available to the page as window.channel.cometboardPage. */
    static void registerIn(QWebEnginePage* page);

    /**
     * Puts the picture, a PNG data URL, on the page of the application.
     * Returns false when there is no page or the picture could not be read.
     */
    Q_INVOKABLE bool insert(const QString& dataUrl);

private:
    explicit UBPagePicture(QObject* parent);
};
