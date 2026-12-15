"""Exact, checked edits of the OpenBoard source code.

Every edit names the text it expects and how often it expects it. When OpenBoard changes
that text in a later version, the edit fails with a message naming the file and the
text, instead of silently building something different.
"""

import re
from pathlib import Path


class EditError(Exception):
    """An edit did not find the text it expects."""


class SourceTree:
    def __init__(self, root: Path):
        self.root = root

    def replace(self, path: str, old: str, new: str, count: int = 1) -> None:
        """Replaces `old` with `new`, which must occur exactly `count` times."""
        text = self._read(path)
        found = text.count(old)
        if found != count:
            raise EditError(f"{path}: expected {count} occurrence(s), found {found}:\n{old}")
        self._write(path, text.replace(old, new))

    def insert_after(self, path: str, anchor: str, addition: str) -> None:
        """Inserts `addition` right after `anchor`, which must occur exactly once."""
        self.replace(path, anchor, anchor + addition)

    def replace_pattern(self, path: str, pattern: str, replacement, count: int) -> None:
        """Replaces the matches of a regular expression, which must match exactly `count` times."""
        text = self._read(path)
        result, found = re.subn(pattern, replacement, text)
        if found != count:
            raise EditError(f"{path}: expected {count} match(es) of {pattern!r}, found {found}")
        self._write(path, result)

    def replace_in_matches(self, path: str, pattern: str, old: str, new: str, count: int) -> None:
        """Replaces `old` with `new` inside the matches of a regular expression.

        Exactly `count` matches must contain `old`.
        """
        text = self._read(path)
        changed = 0

        def rename(match):
            nonlocal changed
            if old not in match.group(0):
                return match.group(0)
            changed += 1
            return match.group(0).replace(old, new)

        result = re.sub(pattern, rename, text)
        if changed != count:
            raise EditError(f"{path}: expected {count} match(es) of {pattern!r} containing {old!r}, found {changed}")
        self._write(path, result)

    def _read(self, path: str) -> str:
        file = self.root / path
        if not file.is_file():
            raise EditError(f"{path}: file not found")
        return file.read_text(encoding="utf-8")

    def _write(self, path: str, text: str) -> None:
        # newline="" keeps "\n" line endings on Windows too
        (self.root / path).write_text(text, encoding="utf-8", newline="")
