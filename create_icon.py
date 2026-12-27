import struct
import zlib

size = 512
pixels = bytearray()

for y in range(size):
    for x in range(size):
        # Dark blue background
        r, g, b = 15, 35, 75

        # White letter M
        if 130 <= x <= 185 and 150 <= y <= 360:
            r, g, b = 255, 255, 255
        elif 327 <= x <= 382 and 150 <= y <= 360:
            r, g, b = 255, 255, 255
        elif 185 <= x <= 327 and 150 <= y <= 205:
            r, g, b = 255, 255, 255
        elif 185 <= x <= 240 and 205 <= y <= 270:
            r, g, b = 255, 255, 255
        elif 272 <= x <= 327 and 205 <= y <= 270:
            r, g, b = 255, 255, 255

        pixels.extend([r, g, b])

def chunk(name, data):
    return (
        struct.pack(">I", len(data)) + name + data +
        struct.pack(">I", zlib.crc32(name + data) & 0xffffffff)
    )

raw = b"".join(
    b"\x00" + pixels[y * size * 3:(y + 1) * size * 3]
    for y in range(size)
)

png = (
    b"\x89PNG\r\n\x1a\n" +
    chunk(b"IHDR", struct.pack(">2I5B", size, size, 8, 2, 0, 0, 0)) +
    chunk(b"IDAT", zlib.compress(raw)) +
    chunk(b"IEND", b"")
)

with open("public/icon.png", "wb") as f:
    f.write(png)

print("MyCrypto icon created successfully!")
