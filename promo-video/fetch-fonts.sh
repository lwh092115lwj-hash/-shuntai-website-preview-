#!/usr/bin/env bash
# Downloads the open-licensed (SIL OFL) fonts the film uses into ./fonts (≈120 MB, not committed).
set -euo pipefail
cd "$(dirname "$0")" && mkdir -p fonts && cd fonts
CJK=https://raw.githubusercontent.com/notofonts/noto-cjk/main
for f in Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Medium.otf Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Bold.otf \
         Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Black.otf Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf \
         Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Medium.otf Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Bold.otf; do
  [ -s "$(basename "$f")" ] || curl -fsSL -o "$(basename "$f")" "$CJK/$f"
done
G=https://raw.githubusercontent.com/google/fonts/main/ofl
get() { [ -s "$1" ] || curl -fsSL -o "$1" "$2"; }
get PlayfairDisplay.ttf        "$G/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf"
get PlayfairDisplay-Italic.ttf "$G/playfairdisplay/PlayfairDisplay-Italic%5Bwght%5D.ttf"
get DMSans.ttf                 "$G/dmsans/DMSans%5Bopsz,wght%5D.ttf"
get NotoSansThai.ttf           "$G/notosansthai/NotoSansThai%5Bwdth,wght%5D.ttf"
get JetBrainsMono.ttf          "$G/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"
ls -la
