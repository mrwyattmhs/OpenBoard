"""Compact pictures: the pictures added to a page are written in a compact file.

Screenshots arrive as PNG, or as an uncompressed BMP from the Windows clipboard, and are the
largest part of most documents. src/custom/UBCompactImage writes them as strongly compressed
PNG, or as JPEG when that is less than half the size (photos). Picture files which are
already compact (JPEG, GIF...) are kept as they are.
"""

TITLE = "compact pictures"

SCENE = "src/domain/UBGraphicsScene.cpp"


def apply(tree):
    tree.replace(SCENE,
                 "#include \"core/memcheck.h\"\n",
                 "#include \"custom/UBCompactImage.h\"\n"
                 "\n"
                 "#include \"core/memcheck.h\"\n")

    tree.replace(SCENE,
                 "    QBuffer buffer(&pData);\n",
                 "    // CometBoard: screenshots in a compact file\n"
                 "    pData = UBCompactImage::compacted(pData);\n"
                 "\n"
                 "    QBuffer buffer(&pData);\n")
