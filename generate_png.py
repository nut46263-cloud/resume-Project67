import math
import struct
import zlib
from pathlib import Path

W = H = 800
pixels = bytearray()

for y in range(H):
    pixels.append(0)
    for x in range(W):
        dx = x - W / 2
        dy = y - H / 2
        dist = math.sqrt(dx * dx + dy * dy)
        r = int(18 + (x / W) * 42 + (1 - min(dist / (W * 0.45), 1.0)) * 8)
        g = int(85 + (y / H) * 55 + (1 - min(dist / (W * 0.45), 1.0)) * 20)
        b = int(120 + (x / W) * 55 + (1 - min(dist / (W * 0.45), 1.0)) * 10)
        a = 255
        if 220 <= x <= 580 and 180 <= y <= 650:
            face_r = 255
            face_g = 215
            face_b = 175
            # add hair silhouette
            if 210 <= x <= 590 and 140 <= y <= 240:
                face_r, face_g, face_b = 41, 47, 75
            # eyes
            if (250 <= x <= 340 and 290 <= y <= 340) or (460 <= x <= 550 and 290 <= y <= 340):
                face_r, face_g, face_b = 18, 18, 18
            # lip
            if 330 <= x <= 470 and 395 <= y <= 430:
                face_r, face_g, face_b = 125, 58, 40
            # head shape mask
            if ((x - 400) ** 2 + (y - 380) ** 2) <= 210 ** 2:
                r, g, b, a = face_r, face_g, face_b, 255
        # soft vignette
        v = 1 - min(dist / (W * 0.42), 1.0)
        r = int(r * (0.7 + v * 0.3))
        g = int(g * (0.7 + v * 0.3))
        b = int(b * (0.7 + v * 0.3))
        pixels.extend((r, g, b, a))


def chunk(chunk_type, data):
    return struct.pack('!I', len(data)) + chunk_type + data + struct.pack('!I', zlib.crc32(chunk_type + data) & 0xFFFFFFFF)

png = bytearray(b'\x89PNG\r\n\x1a\n')
png.extend(chunk(b'IHDR', struct.pack('!IIBBBBB', W, H, 8, 6, 0, 0, 0)))
png.extend(chunk(b'IDAT', zlib.compress(bytes(pixels), 9)))
png.extend(chunk(b'IEND', b''))
Path('67.png').write_bytes(png)
print('created 67.png')
