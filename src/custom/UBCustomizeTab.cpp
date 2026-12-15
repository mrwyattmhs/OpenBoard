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

#include "UBCustomizeTab.h"

#include <QColorDialog>
#include <QDebug>
#include <QFrame>
#include <QGridLayout>
#include <QGroupBox>
#include <QHBoxLayout>
#include <QLabel>
#include <QPixmap>
#include <QPushButton>
#include <QTabWidget>
#include <QVBoxLayout>

#include "UBTheme.h"

void UBCustomizeTab::setUp(QTabWidget* tabs, QWidget* penTab, QFrame* penFrame)
{
    auto* tabLayout = qobject_cast<QGridLayout*>(penTab->layout());

    if (!tabLayout)
    {
        qWarning() << "Pen tab has no grid layout, Customize tab not set up";
        return;
    }

    tabs->setTabText(tabs->indexOf(penTab), tr("Customize"));

    auto* penGroup = new QGroupBox(tr("Pen"), penTab);
    auto* penLayout = new QVBoxLayout(penGroup);
    tabLayout->removeWidget(penFrame);
    penLayout->addWidget(penFrame);

    tabLayout->addWidget(createApplicationColorGroup(penTab), 0, 0, 1, 2);
    tabLayout->addWidget(penGroup, 1, 0, 1, 2);
}

QWidget* UBCustomizeTab::createApplicationColorGroup(QWidget* parent)
{
    auto* group = new QGroupBox(tr("Application color"), parent);

    auto* colorButton = new QPushButton(tr("Choose a color..."), group);
    auto* resetButton = new QPushButton(tr("Reset to grey"), group);
    auto* restartLabel = new QLabel(tr("Floating toolbars take the new color when CometBoard starts again."), group);
    restartLabel->setWordWrap(true);

    showColor(colorButton, UBTheme::color());

    QObject::connect(colorButton, &QPushButton::clicked, colorButton, [colorButton]() {
        chooseApplicationColor(colorButton);
    });

    QObject::connect(resetButton, &QPushButton::clicked, colorButton, [colorButton]() {
        UBTheme::setColor(UBTheme::defaultColor());
        showColor(colorButton, UBTheme::defaultColor());
    });

    auto* buttonLayout = new QHBoxLayout;
    buttonLayout->addWidget(colorButton);
    buttonLayout->addWidget(resetButton);
    buttonLayout->addStretch();

    auto* groupLayout = new QVBoxLayout(group);
    groupLayout->addLayout(buttonLayout);
    groupLayout->addWidget(restartLabel);

    return group;
}

void UBCustomizeTab::chooseApplicationColor(QPushButton* colorButton)
{
    const QColor chosen = QColorDialog::getColor(UBTheme::color(), colorButton->window(), tr("Application color"));

    if (!chosen.isValid())
    {
        // the user cancelled
        return;
    }

    UBTheme::setColor(chosen);
    showColor(colorButton, chosen);
}

void UBCustomizeTab::showColor(QPushButton* colorButton, const QColor& color)
{
    QPixmap swatch(24, 24);
    swatch.fill(color);
    colorButton->setIcon(QIcon(swatch));
}
