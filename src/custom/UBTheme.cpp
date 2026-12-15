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

#include "UBTheme.h"

#include <algorithm>

#include <QApplication>
#include <QDebug>
#include <QRegularExpression>

#include "core/UBSetting.h"
#include "core/UBSettings.h"
#include "frameworks/UBFileSystemUtils.h"
#include "frameworks/UBPlatformUtils.h"

// Greys from this value up to sLightestTintedGrey are backgrounds and get the application
// color. Darker greys are texts and borders, lighter ones are white areas.
static const int sDarkestTintedGrey = 0x80;
static const int sLightestTintedGrey = 0xF8;

// the frame of the floating palettes, drawn with a fixed grey by OpenBoard
static const QColor sPaletteFrameGrey(170, 170, 170);
static QColor sPaletteFrameColor = sPaletteFrameGrey;

static UBSetting* themeColorSetting()
{
    // owned by UBSettings, like the other settings
    static UBSetting* setting = new UBSetting(UBSettings::settings(), "App", "ThemeColor",
                                              UBTheme::defaultColor().name());
    return setting;
}

static bool isTintedGrey(const QColor& color)
{
    const bool isGrey = color.red() == color.green() && color.green() == color.blue();
    return isGrey && color.red() >= sDarkestTintedGrey && color.red() <= sLightestTintedGrey;
}

QColor UBTheme::defaultColor()
{
    return QColor(0xB3, 0xB3, 0xB3);
}

QColor UBTheme::color()
{
    const QColor saved(themeColorSetting()->get().toString());
    return saved.isValid() ? saved : defaultColor();
}

void UBTheme::setColor(const QColor& color)
{
    if (!color.isValid())
    {
        return;
    }

    themeColorSetting()->set(color.name());
    apply();
}

void UBTheme::apply()
{
    // the original colors, read before they are tinted for the first time
    static const QColor paletteGrey = UBSettings::paletteColor;
    static const QColor opaquePaletteGrey = UBSettings::opaquePaletteColor;

    const QColor themeColor = color();

    UBSettings::paletteColor = tinted(paletteGrey, themeColor);
    UBSettings::opaquePaletteColor = tinted(opaquePaletteGrey, themeColor);
    sPaletteFrameColor = tinted(sPaletteFrameGrey, themeColor);

    const QString styleSheetPath = UBPlatformUtils::applicationEtcDirectory() + "/" + qApp->applicationName() + ".css";
    const QString styleSheet = UBFileSystemUtils::readTextFile(styleSheetPath);

    if (styleSheet.isEmpty())
    {
        qWarning() << "Style sheet not found:" << styleSheetPath;
        return;
    }

    qApp->setStyleSheet(tintedStyleSheet(styleSheet, themeColor));
}

QColor UBTheme::paletteFrameColor()
{
    return sPaletteFrameColor;
}

QColor UBTheme::tinted(const QColor& grey, const QColor& themeColor)
{
    const qreal lightnessShift = themeColor.lightnessF() - defaultColor().lightnessF();
    const qreal lightness = std::clamp<qreal>(grey.lightnessF() + lightnessShift, 0.0, 1.0);

    // the hue of a grey is -1: keep it a grey
    const qreal hue = std::max<qreal>(themeColor.hslHueF(), 0.0);

    return QColor::fromHslF(hue, themeColor.hslSaturationF(), lightness, grey.alphaF());
}

QString UBTheme::tintedStyleSheet(const QString& styleSheet, const QColor& themeColor)
{
    static const QRegularExpression hexColor("#[0-9A-Fa-f]{6}\\b");

    QString result;
    qsizetype copiedUpTo = 0;
    QRegularExpressionMatchIterator matches = hexColor.globalMatch(styleSheet);

    while (matches.hasNext())
    {
        const QRegularExpressionMatch match = matches.next();
        const QColor color(match.captured());

        result += styleSheet.mid(copiedUpTo, match.capturedStart() - copiedUpTo);
        result += isTintedGrey(color) ? tinted(color, themeColor).name() : match.captured();
        copiedUpTo = match.capturedEnd();
    }

    result += styleSheet.mid(copiedUpTo);
    return result;
}
