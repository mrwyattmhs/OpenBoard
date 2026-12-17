"""Turns the OpenBoard source code into CometBoard.

The Windows build (.github/workflows/windows-build.yml) runs this script before compiling.
Each feature lives in its own module in custom/features and changes the code with exact,
checked edits (see source_tree.py). New code of CometBoard lives in src/custom.

To leave a feature out, remove it from FEATURES below.
"""

import sys
from pathlib import Path

sys.dont_write_bytecode = True  # keep the source tree clean
sys.path.insert(0, str(Path(__file__).resolve().parent))

from source_tree import EditError, SourceTree  # noqa: E402
from features import (  # noqa: E402
    branding,
    class_store,
    compact_images,
    customize_tab,
    default_settings,
    erase_all_pages,
    faster_drawing,
    fewer_writes,
    file_dialog_in_front,
    library,
    monitor_chooser,
    monitors,
    no_podcast,
    no_web_browser,
    pen_colors,
    smaller_pages,
    student_picker,
    stylus_palette_buttons,
)

FEATURES = [
    no_web_browser,
    no_podcast,
    library,
    monitors,
    pen_colors,
    customize_tab,
    monitor_chooser,
    stylus_palette_buttons,
    class_store,
    student_picker,
    faster_drawing,
    fewer_writes,
    smaller_pages,
    compact_images,
    erase_all_pages,
    file_dialog_in_front,
    branding,
    default_settings,
]


def main() -> int:
    tree = SourceTree(Path(__file__).resolve().parent.parent)

    for feature in FEATURES:
        try:
            feature.apply(tree)
        except EditError as error:
            print(f"FAILED: {feature.TITLE}\n{error}", file=sys.stderr)
            return 1
        print(f"applied: {feature.TITLE}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
