"""Genera iconos PWA provisionales y originales para NovaERP.

Uso: python scripts/generate_pwa_icons.py
Requiere Pillow (ya disponible en el entorno de desarrollo).
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT_DIR = Path(__file__).resolve().parents[1] / "frontend" / "public" / "icons"

INK = (15, 23, 42, 255)
ACCENT = (13, 148, 136, 255)
LIGHT = (248, 250, 252, 255)


def build_icon(size: int, maskable: bool) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    if maskable:
        draw.rectangle([0, 0, size - 1, size - 1], fill=INK)
        scale = 0.5
    else:
        draw.rounded_rectangle(
            [0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=INK
        )
        scale = 0.56

    center = size / 2
    width = size * scale
    height = size * scale
    left = center - width / 2
    top = center - height / 2
    stroke = max(3, int(size * 0.12))

    draw.line([(left, top + height), (left, top)], fill=ACCENT, width=stroke)
    draw.line([(left + width, top + height), (left + width, top)], fill=ACCENT, width=stroke)
    draw.line([(left, top + height), (left + width, top)], fill=ACCENT, width=stroke)

    dot_radius = max(2, int(size * 0.035))
    draw.ellipse(
        [left - dot_radius, top - dot_radius, left + dot_radius, top + dot_radius],
        fill=LIGHT,
    )
    return image


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    variants = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-512.png", 512, True),
    ]
    for filename, size, maskable in variants:
        build_icon(size, maskable).save(OUTPUT_DIR / filename)
        print(f"Generado: {OUTPUT_DIR / filename}")


if __name__ == "__main__":
    main()
