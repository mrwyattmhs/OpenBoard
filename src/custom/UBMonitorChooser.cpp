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

#include "UBMonitorChooser.h"

#include <QComboBox>
#include <QDialog>
#include <QGroupBox>
#include <QHBoxLayout>
#include <QLabel>
#include <QLineEdit>
#include <QScreen>
#include <QSignalBlocker>

#include "core/UBApplication.h"
#include "core/UBDisplayManager.h"

#include "UBMonitorSpan.h"

UBMonitorChooser::UBMonitorChooser(QDialog* preferences, QGroupBox* monitorGroup, QLineEdit* screenList)
    : QWidget(monitorGroup)
    , mScreenList(screenList)
    , mSpannedMonitors(UBMonitorSpan::monitors())
{
    mMonitors = new QComboBox(this);

    auto* layout = new QHBoxLayout(this);
    layout->setContentsMargins(0, 0, 0, 0);
    layout->addWidget(new QLabel(tr("Show CometBoard on"), this));
    layout->addWidget(mMonitors);
    layout->addStretch();

    listMonitors();

    connect(mMonitors, &QComboBox::activated, this, &UBMonitorChooser::onMonitorsChosen);

    // the screen list is also set by OpenBoard: when the preferences open, and by Default Settings
    connect(mScreenList, &QLineEdit::textChanged, this, &UBMonitorChooser::showScreenList);

    connect(UBApplication::displayManager, &UBDisplayManager::availableScreenCountChanged, this, &UBMonitorChooser::listMonitors);

    // saved together with the screen list, which OpenBoard saves when the preferences close
    connect(preferences, &QDialog::finished, this, [this]() {
        UBMonitorSpan::setMonitors(mSpannedMonitors);
    });
}

void UBMonitorChooser::listMonitors()
{
    const QSignalBlocker blocker(mMonitors);
    mMonitors->clear();

    const QList<QScreen*> screens = UBApplication::displayManager->availableScreens();
    QStringList allMonitors;

    for (int i = 0; i < screens.size(); ++i)
    {
        const QString number = QString::number(i + 1);
        const QSize size = screens.at(i) ? screens.at(i)->size() : QSize();
        mMonitors->addItem(tr("Monitor %1 (%2 × %3)").arg(number).arg(size.width()).arg(size.height()), QStringList{number});
        allMonitors << number;
    }

    for (int first = 0; first < screens.size(); ++first)
    {
        for (int second = first + 1; second < screens.size(); ++second)
        {
            mMonitors->addItem(tr("Monitors %1 + %2 (one board across both)").arg(first + 1).arg(second + 1),
                               QStringList{QString::number(first + 1), QString::number(second + 1)});
        }
    }

    if (screens.size() > 2)
    {
        mMonitors->addItem(tr("All monitors (one board across all)"), allMonitors);
    }

    showScreenList(mScreenList->text());
}

void UBMonitorChooser::showScreenList(const QString& screenList)
{
    // a screen list typed or loaded by OpenBoard means one monitor, unless it starts the spanned monitors
    const QString firstMonitor = screenList.section(',', 0, 0).trimmed();

    if (mSpannedMonitors.isEmpty() || mSpannedMonitors.first() != firstMonitor)
    {
        mSpannedMonitors.clear();
    }

    const QStringList shown = mSpannedMonitors.isEmpty() ? QStringList{firstMonitor.isEmpty() ? "1" : firstMonitor}
                                                         : mSpannedMonitors;
    const int index = mMonitors->findData(shown);

    const QSignalBlocker blocker(mMonitors);
    mMonitors->setCurrentIndex(index >= 0 ? index : 0);
}

void UBMonitorChooser::onMonitorsChosen(int index)
{
    const QStringList monitors = mMonitors->itemData(index).toStringList();

    if (monitors.isEmpty())
    {
        return;
    }

    mSpannedMonitors = monitors.size() > 1 ? monitors : QStringList();

    // the board window is placed on the first monitor, and spans from there
    mScreenList->setText(monitors.first());
}
