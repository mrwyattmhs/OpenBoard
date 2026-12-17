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

#include <QJsonObject>
#include <QObject>

class QWebEnginePage;

/**
 * @brief Keeps the classes of Random Seats and Random Student in the data directory.
 *
 * The applications run from local files, for which the web engine of CometBoard refuses
 * browser storage. They reach this store through the web channel under the name
 * "cometboard" instead. The values are texts (JSON written by the applications) kept in
 * cometboard/classes.json of the data directory, so that they follow the documents,
 * e.g. in a Google Drive folder.
 *
 * The photos of the students are kept apart, one small JPEG file each in cometboard/photos,
 * so that the classes stay quick to read and write.
 */
class UBClassStore : public QObject
{
    Q_OBJECT

public:
    static UBClassStore* instance();

    /** Makes the store available to the page as window.channel.cometboard. */
    static void registerIn(QWebEnginePage* page);

    /** The value saved under the key, or an empty text. */
    Q_INVOKABLE QString value(const QString& key);

    /** Saves the value under the key, or removes the key for an empty value. Returns false when it could not be written. */
    Q_INVOKABLE bool setValue(const QString& key, const QString& value);

    /** The photo of a student of a class as a data URL, or an empty text. */
    Q_INVOKABLE QString photo(const QString& className, const QString& student) const;

    /** Saves the photo, a data URL of a JPEG picture, or removes it for an empty text. Returns false when it could not be written. */
    Q_INVOKABLE bool setPhoto(const QString& className, const QString& student, const QString& dataUrl);

    /** The picture copied to the clipboard as a PNG data URL, or an empty text. */
    Q_INVOKABLE QString clipboardPicture() const;

private:
    explicit UBClassStore(QObject* parent);

    QString filePath() const;
    QString photoPath(const QString& className, const QString& student) const;
    void load();

    QJsonObject mValues;
    bool mLoaded{false};
};
