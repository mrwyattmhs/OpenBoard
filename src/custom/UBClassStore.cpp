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

#include "UBClassStore.h"

#include <QBuffer>
#include <QClipboard>
#include <QCoreApplication>
#include <QCryptographicHash>
#include <QDebug>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QGuiApplication>
#include <QImage>
#include <QJsonDocument>
#include <QSaveFile>
#include <QWebChannel>
#include <QWebEnginePage>

#include "core/UBSettings.h"

static const char* const sChannelName = "cometboard";
static const char* const sJpegDataUrl = "data:image/jpeg;base64,";
static const int sLargestClipboardPicture = 800; // pixels, the applications make photos smaller still

UBClassStore* UBClassStore::instance()
{
    static UBClassStore* store = new UBClassStore(QCoreApplication::instance());
    return store;
}

void UBClassStore::registerIn(QWebEnginePage* page)
{
    if (!page->webChannel())
    {
        page->setWebChannel(new QWebChannel(page));
    }

    page->webChannel()->registerObject(sChannelName, instance());
}

UBClassStore::UBClassStore(QObject* parent)
    : QObject(parent)
{
}

QString UBClassStore::filePath() const
{
    return UBSettings::userDataDirectory() + "/cometboard/classes.json";
}

void UBClassStore::load()
{
    if (mLoaded)
    {
        return;
    }

    QFile file(filePath());

    if (file.exists() && !file.open(QIODevice::ReadOnly))
    {
        // not read: not marked as loaded, so that a later write cannot replace the classes
        qWarning() << "Classes could not be read:" << filePath();
        return;
    }

    if (file.isOpen())
    {
        QJsonParseError error;
        const QJsonDocument document = QJsonDocument::fromJson(file.readAll(), &error);

        if (error.error != QJsonParseError::NoError || !document.isObject())
        {
            qWarning() << "Classes could not be read:" << filePath() << error.errorString();
            return;
        }

        mValues = document.object();
    }

    mLoaded = true;
}

QString UBClassStore::value(const QString& key)
{
    load();
    return mValues.value(key).toString();
}

bool UBClassStore::setValue(const QString& key, const QString& value)
{
    load();

    if (!mLoaded)
    {
        // the existing file could not be read: writing would lose its classes
        return false;
    }

    QJsonObject values = mValues;

    if (value.isEmpty())
    {
        values.remove(key);
    }
    else
    {
        values.insert(key, value);
    }

    const QString path = filePath();
    QDir().mkpath(QFileInfo(path).absolutePath());

    QSaveFile file(path);

    if (!file.open(QIODevice::WriteOnly)
            || file.write(QJsonDocument(values).toJson()) < 0
            || !file.commit())
    {
        qWarning() << "Classes could not be saved:" << path << file.errorString();
        return false;
    }

    mValues = values;
    return true;
}

// one file per student and class, named from both, so that any name can be used
QString UBClassStore::photoPath(const QString& className, const QString& student) const
{
    const QByteArray key = (className + '\n' + student).toUtf8();
    const QString name = QCryptographicHash::hash(key, QCryptographicHash::Sha1).toHex();
    return UBSettings::userDataDirectory() + "/cometboard/photos/" + name + ".jpg";
}

QString UBClassStore::photo(const QString& className, const QString& student) const
{
    QFile file(photoPath(className, student));

    if (!file.open(QIODevice::ReadOnly))
    {
        return QString();
    }

    return sJpegDataUrl + QString::fromLatin1(file.readAll().toBase64());
}

bool UBClassStore::setPhoto(const QString& className, const QString& student, const QString& dataUrl)
{
    const QString path = photoPath(className, student);

    if (dataUrl.isEmpty())
    {
        return !QFile::exists(path) || QFile::remove(path);
    }

    if (!dataUrl.startsWith(sJpegDataUrl))
    {
        return false;
    }

    const QByteArray data = QByteArray::fromBase64(dataUrl.mid(QString(sJpegDataUrl).length()).toLatin1());

    // only a picture is written
    if (QImage::fromData(data, "JPEG").isNull())
    {
        return false;
    }

    QDir().mkpath(QFileInfo(path).absolutePath());
    QSaveFile file(path);

    if (!file.open(QIODevice::WriteOnly) || file.write(data) < 0 || !file.commit())
    {
        qWarning() << "Photo could not be saved:" << path << file.errorString();
        return false;
    }

    return true;
}

QString UBClassStore::clipboardPicture() const
{
    QImage picture = QGuiApplication::clipboard()->image();

    if (picture.isNull())
    {
        return QString();
    }

    if (qMax(picture.width(), picture.height()) > sLargestClipboardPicture)
    {
        picture = picture.scaled(sLargestClipboardPicture, sLargestClipboardPicture, Qt::KeepAspectRatio, Qt::SmoothTransformation);
    }

    QByteArray data;
    QBuffer buffer(&data);
    buffer.open(QIODevice::WriteOnly);

    if (!picture.save(&buffer, "PNG"))
    {
        return QString();
    }

    return "data:image/png;base64," + QString::fromLatin1(data.toBase64());
}
