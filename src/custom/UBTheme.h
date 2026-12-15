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

#include <QColor>
#include <QString>

/**
 * @brief Colors the user interface with the application color chosen by the user.
 *
 * The style sheet and the palettes of OpenBoard are drawn in shades of grey. The theme
 * gives each light grey the hue and saturation of the application color and shifts its
 * lightness by the same amount for all greys, so that the contrasts between toolbars,
 * buttons and panels stay as designed. Dark greys (texts, borders) and white are kept,
 * so that texts stay readable. With the default color, the interface is unchanged.
 */
class UBTheme
{
public:
    /** The grey of the toolbars: choosing it gives the original interface. */
    static QColor defaultColor();

    static QColor color();

    /** Saves the application color and applies it to the style sheet at once. */
    static void setColor(const QColor& color);

    /**
     * Applies the saved application color to the style sheet and to the palette colors.
     * Floating palettes read their color when they are created, so they change at the
     * next start.
     */
    static void apply();

    /** The frame of the floating palettes, a grey in OpenBoard. */
    static QColor paletteFrameColor();

    static QColor tinted(const QColor& grey, const QColor& themeColor);

private:
    static QString tintedStyleSheet(const QString& styleSheet, const QColor& themeColor);
};
