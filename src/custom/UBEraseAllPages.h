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

class QAction;
class QObject;

/**
 * @brief Erases the annotations (the writing) of every page of the document.
 *
 * A button of the erase palette, for a document used again with the next class: the images,
 * texts and other items of the pages stay. The page shown can be brought back with Undo, as
 * with Erase Annotations; the other pages cannot. A page which could not be read is left as
 * it is, never written.
 */
class UBEraseAllPages
{
public:
    /** The action of the erase palette. */
    static QAction* createAction(QObject* parent);

private:
    static void eraseAnnotations();
};
