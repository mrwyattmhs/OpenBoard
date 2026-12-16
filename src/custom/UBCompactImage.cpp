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

#include "UBCompactImage.h"

#include <QBuffer>
#include <QImage>
#include <QImageReader>
#include <QImageWriter>

// JPEG is used only when it is at most this part of the PNG size
static const double sJpegAdvantage = 0.5;
static const int sJpegQuality = 90;

static QByteArray encoded(const QImage& image, const char* format, int quality)
{
    QByteArray data;
    QBuffer buffer(&data);
    buffer.open(QIODevice::WriteOnly);

    QImageWriter writer(&buffer, format);
    writer.setQuality(quality);

    return writer.write(image) ? data : QByteArray();
}

static bool hasTransparency(const QImage& image)
{
    if (!image.hasAlphaChannel())
    {
        return false;
    }

    const QImage argb = image.convertToFormat(QImage::Format_ARGB32);

    for (int y = 0; y < argb.height(); ++y)
    {
        const QRgb* line = reinterpret_cast<const QRgb*>(argb.constScanLine(y));

        for (int x = 0; x < argb.width(); ++x)
        {
            if (qAlpha(line[x]) != 255)
            {
                return true;
            }
        }
    }

    return false;
}

QByteArray UBCompactImage::compacted(const QByteArray& data)
{
    QBuffer buffer;
    buffer.setData(data);
    QImageReader reader(&buffer);
    const QByteArray format = reader.format();

    // only the formats of screenshots: the others are already compact, or animated
    if (format != "png" && format != "bmp")
    {
        return data;
    }

    reader.setAutoTransform(true);
    const QImage image = reader.read();

    if (image.isNull())
    {
        return data;
    }

    // PNG quality 0 is the strongest compression, which loses nothing
    QByteArray best = encoded(image, "png", 0);

    if (!hasTransparency(image))
    {
        const QByteArray jpeg = encoded(image, "jpeg", sJpegQuality);

        if (!jpeg.isEmpty() && (best.isEmpty() || jpeg.size() <= best.size() * sJpegAdvantage))
        {
            best = jpeg;
        }
    }

    return !best.isEmpty() && best.size() < data.size() ? best : data;
}
