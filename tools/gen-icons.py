#!/usr/bin/env python3
"""Deterministic PWA icon generator for Factory Companions (stdlib only).

Draws the brand mark: a scarlet diamond on near-black with a faint center
glow. Content stays inside the central ~68% of the canvas so both icons are
maskable-safe (Android adaptive icons only guarantee the inner 80%).

Usage:  python3 tools/gen-icons.py   (writes icon-192.png and icon-512.png)
"""
import math
import os
import struct
import zlib

# Palette (matches the app CSS)
BG = (5, 5, 5)        # #050505 page black
GLOW = (11, 11, 11)   # faint center lift
EDGE = (139, 15, 27)  # #8b0f1b dim scarlet rim
CORE = (255, 46, 62)  # #ff2e3e bright scarlet core

SIZES = (192, 512)
HALF = 0.34           # diamond half-diagonal as a fraction of the canvas
SS = 3                # 3x3 supersampling per pixel for edge anti-aliasing


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sample(x, y, size):
    """Colour at pixel (x, y). Diamond test uses the L1 (taxicab) norm."""
    c = (size - 1) / 2.0
    dx, dy = x - c, y - c
    d = (abs(dx) + abs(dy)) / (HALF * size)      # 1.0 at the diamond edge
    if d <= 1.0:
        return lerp(CORE, EDGE, min(1.0, d))     # bright core -> dim rim
    rad = math.hypot(dx, dy) / (0.5 * size)      # radial falloff for the bg
    return lerp(GLOW, BG, min(1.0, rad))


def render(size):
    step = 1.0 / SS
    rows = []
    for y in range(size):
        row = []
        for x in range(size):
            r = g = b = 0
            for sy in range(SS):
                for sx in range(SS):
                    px, py = x + (sx + 0.5) * step, y + (sy + 0.5) * step
                    c = sample(px, py, size)
                    r += c[0]; g += c[1]; b += c[2]
            n = SS * SS
            row.append((round(r / n), round(g / n), round(b / n)))
        rows.append(row)
    return rows


def write_png(path, rows):
    height, width = len(rows), len(rows[0])

    def chunk(tag, data):
        return (struct.pack('>I', len(data)) + tag + data +
                struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff))

    ihdr = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    raw = b''.join(b'\x00' + bytes(v for px in row for v in px) for row in rows)
    png = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) +
           chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(png)
    return len(png)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out = os.path.normpath(os.path.join(here, '..'))
    for size in SIZES:
        path = os.path.join(out, 'icon-%d.png' % size)
        n = write_png(path, render(size))
        print('wrote %s (%d bytes)' % (path, n))


if __name__ == '__main__':
    main()
