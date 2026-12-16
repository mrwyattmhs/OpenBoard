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

#include <QByteArray>

/**
 * @brief Pictures added to a page in a compact file: screenshots are the largest part of
 * most documents.
 *
 * A pasted or captured picture arrives as PNG or BMP (uncompressed). It is written as PNG,
 * or as JPEG when that is less than half the size: JPEG is much smaller for photos, while
 * PNG is smaller and sharp for screenshots of text. Pictures with transparent parts stay
 * PNG. JPEG, GIF and other files are kept as they are, as is any picture which would not
 * become smaller.
 */
class UBCompactImage
{
public:
    static QByteArray compacted(const QByteArray& data);
};
