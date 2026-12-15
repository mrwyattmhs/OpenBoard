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

#include <QStringList>
#include <QWidget>

class QComboBox;
class QDialog;
class QGroupBox;
class QLineEdit;

/**
 * @brief Lets the user choose the monitors of the board from a list.
 *
 * It replaces the list of screen numbers of the Display tab with the detected monitors,
 * one by one and together. One monitor is written into the screen list of OpenBoard, as
 * if the user had typed its number. Several monitors are saved by UBMonitorSpan when the
 * preferences close, at the same time as the screen list.
 */
class UBMonitorChooser : public QWidget
{
    Q_OBJECT

public:
    UBMonitorChooser(QDialog* preferences, QGroupBox* monitorGroup, QLineEdit* screenList);

private:
    void listMonitors();
    void showScreenList(const QString& screenList);
    void onMonitorsChosen(int index);

    QComboBox* mMonitors{nullptr};
    QLineEdit* mScreenList{nullptr};
    QStringList mSpannedMonitors;
};
