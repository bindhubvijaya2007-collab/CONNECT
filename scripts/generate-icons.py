#!/usr/bin/env python3
"""Generate the CONNECT PWA icons and iOS launch images.

The script is deliberately dependency free (standard library only) so the
brand assets can be regenerated on any machine with Python 3:

    python scripts/generate-icons.py

It draws the same mark as ``public/icons/icon.svg``: an ivory "C" ring with a
sage centre dot on the CONNECT teal gradient.
"""

import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

IVORY = (248, 245, 238)
IVORY_DEEP = (241, 235, 221)
TEAL_LIGHT = (38, 106, 99)
TEAL_DEEP = (17, 56, 53)
SAGE = (157, 183, 154)

# Mark geometry, in fractions of the icon edge (matches icon.svg at 512px).
RING_OUTER = 0.297
RING_INNER = 0.181
GAP_HALF = 0.58  # radians, half of the opening on the right
ROTATION = math.radians(-26)
DOT_RADIUS = 0.0625


def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def smoothstep(edge0, edge1, x):
    if edge0 == edge1:
        return 0.0 if x < edge0 else 1.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)


def background(x, y):
    base = mix(TEAL_LIGHT, TEAL_DEEP, smoothstep(0.0, 1.0, x * 0.72 + y * 0.72) * 1.05)
    glow = smoothstep(0.66, 0.0, math.hypot(x - 0.22, y - 0.16))
    base = mix(base, IVORY, glow * 0.11)
    vignette = smoothstep(0.55, 1.02, math.hypot(x - 0.5, y - 0.5))
    return mix(base, (10, 34, 32), vignette * 0.16)


def mark(x, y, scale):
    """Colour of the brand mark at (x, y), or None for the gradient."""
    dx, dy = x - 0.5, y - 0.5
    radius = math.hypot(dx, dy)
    outer = RING_OUTER * scale
    inner = RING_INNER * scale
    mid = (outer + inner) / 2
    half = (outer - inner) / 2

    angle = math.atan2(dy, dx) - ROTATION
    while angle <= -math.pi:
        angle += 2 * math.pi
    while angle > math.pi:
        angle -= 2 * math.pi

    in_ring = abs(radius - mid) <= half and abs(angle) >= GAP_HALF
    if not in_ring:
        for side in (1, -1):
            terminal = ROTATION + side * GAP_HALF
            tx = 0.5 + mid * math.cos(terminal)
            ty = 0.5 + mid * math.sin(terminal)
            if (x - tx) ** 2 + (y - ty) ** 2 <= half * half:
                in_ring = True
                break
    if in_ring:
        return IVORY
    if radius <= DOT_RADIUS * scale:
        return SAGE
    return None


def render_icon(size, scale=1.0, samples=3):
    rows = []
    total = samples * samples
    for py in range(size):
        row = bytearray()
        for px in range(size):
            acc = [0.0, 0.0, 0.0]
            for sy in range(samples):
                yy = (py + (sy + 0.5) / samples) / size
                for sx in range(samples):
                    xx = (px + (sx + 0.5) / samples) / size
                    colour = background(xx, yy)
                    ink = mark(xx, yy, scale)
                    if ink is not None:
                        colour = ink
                    acc[0] += colour[0]
                    acc[1] += colour[1]
                    acc[2] += colour[2]
            row += bytes(
                (
                    int(round(acc[0] / total)),
                    int(round(acc[1] / total)),
                    int(round(acc[2] / total)),
                    255,
                )
            )
        rows.append(bytes(row))
    return rows


def png_chunk(tag, data):
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def write_png(path, width, height, rows, level=9):
    raw = b"".join(b"\x00" + row for row in rows)
    payload = b"\x89PNG\r\n\x1a\n"
    payload += png_chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
    payload += png_chunk(b"IDAT", zlib.compress(raw, level))
    payload += png_chunk(b"IEND", b"")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as handle:
        handle.write(payload)
    print(f"  wrote {os.path.relpath(path, ROOT)} ({width}x{height})")


def sample_icon(rows, size, px, py):
    """Area-average the source icon down to the requested box."""
    src = len(rows)
    x0 = px * src / size
    x1 = (px + 1) * src / size
    y0 = py * src / size
    y1 = (py + 1) * src / size
    ix0, ix1 = int(math.floor(x0)), int(math.ceil(x1))
    iy0, iy1 = int(math.floor(y0)), int(math.ceil(y1))
    acc = [0.0, 0.0, 0.0, 0.0]
    count = 0
    for sy in range(iy0, iy1):
        row = rows[min(max(sy, 0), src - 1)]
        for sx in range(ix0, ix1):
            offset = min(max(sx, 0), src - 1) * 4
            acc[0] += row[offset]
            acc[1] += row[offset + 1]
            acc[2] += row[offset + 2]
            acc[3] += row[offset + 3]
            count += 1
    count = max(count, 1)
    return [value / count for value in acc]


def rounded_rect_sd(px, py, width, height, radius):
    qx = abs(px - width / 2) - (width / 2 - radius)
    qy = abs(py - height / 2) - (height / 2 - radius)
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - radius


def draw_dot(rows, width, height, cx, cy, radius, colour):
    left = max(0, int(cx - radius - 2))
    right = min(width, int(cx + radius + 2))
    top = max(0, int(cy - radius - 2))
    bottom = min(height, int(cy + radius + 2))
    for y in range(top, bottom):
        row = bytearray(rows[y])
        for x in range(left, right):
            distance = math.hypot(x + 0.5 - cx, y + 0.5 - cy) - radius
            coverage = max(0.0, min(1.0, 0.5 - distance))
            if coverage <= 0:
                continue
            offset = x * 4
            for channel in range(3):
                row[offset + channel] = int(
                    round(row[offset + channel] * (1 - coverage) + colour[channel] * coverage)
                )
        rows[y] = bytes(row)


def splash(path, width, height, icon_size, source_icon):
    icon_x = (width - icon_size) // 2
    icon_y = int(height * 0.44) - icon_size // 2
    corner = icon_size * 0.235
    rows = []
    top = icon_y
    bottom = icon_y + icon_size
    for y in range(height):
        base = mix(IVORY, IVORY_DEEP, smoothstep(0.35, 1.05, y / height))
        row = bytearray(bytes((int(base[0]), int(base[1]), int(base[2]), 255)) * width)
        if top <= y < bottom:
            for x in range(icon_x, icon_x + icon_size):
                px = x - icon_x
                py = y - top
                sd = rounded_rect_sd(px + 0.5, py + 0.5, icon_size, icon_size, corner)
                alpha = max(0.0, min(1.0, 0.5 - sd))
                if alpha <= 0:
                    continue
                colour = sample_icon(source_icon, icon_size, px, py)
                offset = x * 4
                for channel in range(3):
                    row[offset + channel] = int(
                        round(row[offset + channel] * (1 - alpha) + colour[channel] * alpha)
                    )
        rows.append(bytes(row))

    dot_radius = max(4.0, icon_size * 0.022)
    dot_gap = icon_size * 0.085
    dot_y = min(height - 80, bottom + icon_size * 0.2)
    draw_dot(rows, width, height, width / 2 - dot_gap, dot_y, dot_radius, TEAL_LIGHT)
    draw_dot(rows, width, height, width / 2, dot_y, dot_radius, SAGE)
    draw_dot(rows, width, height, width / 2 + dot_gap, dot_y, dot_radius, (216, 203, 180))

    write_png(path, width, height, rows, level=6)


def main():
    icons_dir = os.path.join(PUBLIC, "icons")
    splash_dir = os.path.join(PUBLIC, "splash")

    print("CONNECT icons")
    icon_512 = render_icon(512)
    write_png(os.path.join(icons_dir, "icon-512.png"), 512, 512, icon_512)
    write_png(os.path.join(icons_dir, "icon-192.png"), 192, 192, render_icon(192, samples=4))
    write_png(
        os.path.join(icons_dir, "apple-touch-icon.png"),
        180,
        180,
        render_icon(180, samples=4),
    )
    maskable_512 = render_icon(512, scale=0.74)
    write_png(os.path.join(icons_dir, "icon-maskable-512.png"), 512, 512, maskable_512)
    write_png(
        os.path.join(icons_dir, "icon-maskable-192.png"),
        192,
        192,
        render_icon(192, scale=0.74, samples=4),
    )

    print("iOS launch images")
    splash(os.path.join(splash_dir, "splash-750x1334.png"), 750, 1334, 220, icon_512)
    splash(os.path.join(splash_dir, "splash-1170x2532.png"), 1170, 2532, 330, icon_512)
    splash(os.path.join(splash_dir, "splash-1290x2796.png"), 1290, 2796, 360, icon_512)
    splash(os.path.join(splash_dir, "splash-2048x2732.png"), 2048, 2732, 400, icon_512)

    print("Done.")


if __name__ == "__main__":
    main()
