# Third-Party Notices — Claude UI

This repository contains original integration code plus material derived from
the open-source projects below.

## dsh-claude-style / claude-style

- Upstream: <https://github.com/Nwflower/dsh-claude-style>
- Audited upstream HEAD: `c2aea7ac428c735593287fbadf12a7808449feca` (`master`)
- Imported via: claude-style `1.7.5` CodexHost extension
- Copyright (c) 2026 Nwflower
- License: MIT

Redistributed or adapted material:

- Claude-oriented palette rules and CSS custom properties, aligned with
  dsh-claude-style `0.22.2`.
- Original Claude sunburst and serif wordmark SVG path data and in-place brand
  replacement behavior.
- The Clawd Crab, Deepy Whale, and Whale Girl pixel animation engines and sprite
  sheets under `assets/mascot/{crab,deepy,whalegirl}/**`, including crab
  `-ink` mask PNGs.

Upstream MIT license:

```text
MIT License

Copyright (c) 2026 Nwflower

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The Sodium engine and upstream React/client code are not included.

## Fonts

The bundled fonts are distributed under the SIL Open Font License 1.1. The
combined license text and copyright notices are in `assets/fonts/OFL.txt`.

- Inter Variable — Copyright (c) 2016 The Inter Project Authors.
- JetBrains Mono Variable — Copyright 2020 The JetBrains Mono Project Authors.

Only font binaries actually used by the extension are packaged.

## Trademarks and endorsement

“Claude”, the Claude sunburst, and related marks are trademarks of Anthropic.
The paths and visual treatment are included solely to reproduce a style
explicitly requested by the extension user. This community project is not
affiliated with, sponsored by, or endorsed by Anthropic.
