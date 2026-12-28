#!/usr/bin/env python3
"""
Copy Mark Make Computers' real showroom photos into ./3d_input/store/ (deduplicated)
and generate web-optimized WebP images inside ./public/images/, plus a crisp 1200x630
Open Graph share image.
"""

from __future__ import annotations

import hashlib
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS_DIR = ROOT / "photos"
STORE_INPUT_DIR = ROOT / "3d_input" / "store"
OUT_IMAGES = ROOT / "public" / "images"
ARTIFACT_DIR = Path(
    r"C:\Users\keert\.gemini\antigravity\brain\a2d3f4a9-b508-49f0-aaaa-33c1fc100f4b"
)

OUT_IMAGES.mkdir(parents=True, exist_ok=True)
STORE_INPUT_DIR.mkdir(parents=True, exist_ok=True)


def md5_file(p: Path) -> str:
    h = hashlib.md5()
    h.update(p.read_bytes())
    return h.hexdigest()


def save_webp_cover(src: Path, dst: Path, width: int, height: int, quality: int = 84) -> None:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        # Center-crop cover resize for exact aspect ratio & zero CLS
        im = ImageOps.fit(im, (width, height), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        im.save(dst, "WEBP", quality=quality, method=6)
    print(f"[IMG] {dst.name}: {width}x{height} ({dst.stat().st_size / 1024:.0f} KB)")


def save_webp_contain_resize(src: Path, dst: Path, max_w: int, quality: int = 86) -> None:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        if im.width > max_w:
            nh = max(1, int(round(im.height * (max_w / im.width))))
            im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
        im.save(dst, "WEBP", quality=quality, method=6)
    print(f"[IMG] {dst.name}: {im.width}x{im.height} ({dst.stat().st_size / 1024:.0f} KB)")


def stage_real_photos_for_mapanything() -> None:
    seen = set()
    copied = 0
    for p in sorted(PHOTOS_DIR.glob("*.jpg")):
        digest = md5_file(p)
        if digest in seen:
            continue
        seen.add(digest)
        # Skip flat digital banner logo from 3D photogrammetry input
        if p.name.startswith("c36f3ae6"):
            continue
        dst = STORE_INPUT_DIR / p.name
        if not dst.exists():
            shutil.copy2(p, dst)
            copied += 1
    print(f"[3D_INPUT] Staged {copied} unique new shop photos into {STORE_INPUT_DIR} (total unique: {len(seen) - 1})")


def find_latest_artifact(prefix: str) -> Path | None:
    matches = sorted(ARTIFACT_DIR.glob(f"{prefix}*.jpg"), key=lambda p: p.stat().st_mtime, reverse=True)
    return matches[0] if matches else None


def build_og_image(store_img_path: Path, logo_path: Path, out_path: Path) -> None:
    W, H = 1200, 630
    canvas = Image.new("RGB", (W, H), (17, 24, 39))
    # Right side showroom photo blended smoothly
    with Image.open(store_img_path) as s_im:
        s_im = ImageOps.exif_transpose(s_im).convert("RGB")
        s_fit = ImageOps.fit(s_im, (620, H), method=Image.Resampling.LANCZOS, centering=(0.5, 0.45))
        canvas.paste(s_fit, (580, 0))

    # Subtle dark left-to-right gradient overlay
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_g = ImageDraw.Draw(grad)
    for x in range(520, 760):
        alpha = int(255 * max(0.0, min(1.0, 1.0 - (x - 520) / 240.0)))
        draw_g.line([(x, 0), (x, H)], fill=(17, 24, 39, alpha))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), grad).convert("RGB")

    draw = ImageDraw.Draw(canvas)
    # Mark Make green top bar
    draw.rectangle([(0, 0), (W, 10)], fill=(22, 163, 74))

    # Official logo panel on top-left inside a crisp dark pill
    with Image.open(logo_path) as l_im:
        l_im = l_im.convert("RGB")
        l_im.thumbnail((400, 134), Image.Resampling.LANCZOS)
        pad = 12
        draw.rounded_rectangle(
            [(52, 72), (52 + l_im.width + pad * 2, 72 + l_im.height + pad * 2)],
            radius=14,
            fill=(0, 0, 0),
            outline=(22, 163, 74),
            width=2,
        )
        canvas.paste(l_im, (52 + pad, 72 + pad))

    try:
        font_lg = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 38)
        font_md = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 24)
        font_sm = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 20)
    except Exception:
        font_lg = ImageFont.load_default()
        font_md = ImageFont.load_default()
        font_sm = ImageFont.load_default()

    draw.text((56, 250), "Wholesale Computers,", fill=(255, 255, 255), font=font_lg)
    draw.text((56, 298), "Gaming & CCTV Showroom", fill=(74, 222, 128), font=font_lg)
    draw.text((56, 370), "CP PLUS · Hikvision · Dahua · Acer · Lenovo · HP · Dell", fill=(209, 213, 219), font=font_md)
    draw.text((56, 412), "Opposite SBI Town Branch, Bazaar, Dharmapuri - 636701", fill=(156, 163, 175), font=font_md)

    # Bottom pill with clean ASCII/vector star
    draw.rounded_rectangle([(56, 488), (470, 548)], radius=12, fill=(22, 163, 74))
    draw.polygon(
        [(84, 505), (87, 513), (96, 513), (89, 518), (92, 526), (84, 521), (76, 526), (79, 518), (72, 513), (81, 513)],
        fill=(255, 255, 255),
    )
    draw.text((104, 504), "4.9/5 Google  |  +91 93444 10266", fill=(255, 255, 255), font=font_sm)

    canvas.save(out_path, "WEBP", quality=86, method=6)
    print(f"[IMG] {out_path.name}: {W}x{H} ({out_path.stat().st_size / 1024:.0f} KB)")


def draw_clean_keyboard_fallback(out_path: Path) -> None:
    """Clean minimalist studio render fallback if image-gen capacity is unavailable."""
    W, H = 960, 720
    im = Image.new("RGB", (W, H), (245, 247, 246))
    d = ImageDraw.Draw(im)
    # Soft studio shadow
    d.rounded_rectangle([(125, 245), (845, 535)], radius=24, fill=(220, 225, 223))
    # Aluminum TKL frame
    d.rounded_rectangle([(115, 225), (835, 515)], radius=20, fill=(32, 36, 42), outline=(22, 163, 74), width=3)
    d.rounded_rectangle([(135, 245), (815, 495)], radius=12, fill=(20, 23, 28))
    # Key rows
    for r in range(5):
        y = 262 + r * 44
        for c in range(15):
            x = 152 + c * 43
            if r == 4 and 4 <= c <= 9:
                if c == 4:
                    d.rounded_rectangle([(x, y), (x + 252, y + 34)], radius=6, fill=(75, 85, 99))
                continue
            is_green = (r == 0 and c == 0) or (r == 2 and c == 14) or (r == 4 and c >= 12)
            col = (22, 163, 74) if is_green else ((62, 70, 82) if c in (0, 14) or r == 0 else (44, 49, 57))
            d.rounded_rectangle([(x, y), (x + 36, y + 34)], radius=6, fill=col)
    im.save(out_path, "WEBP", quality=86, method=6)
    print(f"[IMG] {out_path.name} (fallback render): {W}x{H}")


def main() -> int:
    stage_real_photos_for_mapanything()

    # Real shop photos -> WebP
    logo_src = PHOTOS_DIR / "c36f3ae6-cb32-4dad-9418-17bee839f59d.jpg"
    save_webp_contain_resize(logo_src, OUT_IMAGES / "mark-make-logo.webp", max_w=800)
    save_webp_cover(PHOTOS_DIR / "b84fd660-93ea-46f8-ab2b-6823c6df6a8d.jpg", OUT_IMAGES / "mark-make-storefront.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "01d7ce56-2e86-4e35-89f8-c34f35032666.jpg", OUT_IMAGES / "store-3d-poster.webp", 1280, 800)
    save_webp_cover(PHOTOS_DIR / "c67ea394-b3d5-48ea-829c-d3aa9a5319a7.jpg", OUT_IMAGES / "store-laptops-components.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "c67ea394-b3d5-48ea-829c-d3aa9a5319a7.jpg", OUT_IMAGES / "product-desktop-components.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "a140b36f-ed69-4185-867a-6c508d21d8b3.jpg", OUT_IMAGES / "store-printers-section.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "a140b36f-ed69-4185-867a-6c508d21d8b3.jpg", OUT_IMAGES / "product-printer-ecotank.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "593cf968-228a-42e7-981a-74d3d9306419.jpg", OUT_IMAGES / "store-accessories-wall.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "6b9a0fa9-4187-4ea5-bd93-a0d2eaca1a84.jpg", OUT_IMAGES / "store-entrance-view.webp", 960, 720)
    save_webp_cover(PHOTOS_DIR / "8ef09e43-d606-47f5-a96c-bfcd69251cf0.jpg", OUT_IMAGES / "store-interior-counter.webp", 960, 720)

    # Generated studio hardware photos -> WebP
    gen_map = [
        ("hero_showroom_raw", "hero-showroom.webp", 1280, 800),
        ("gen_gaming_laptop", "product-gaming-laptop.webp", 960, 720),
        ("gaming_mouse_product", "product-gaming-mouse.webp", 960, 720),
        ("cctv_security_kit", "product-cctv-kit.webp", 960, 720),
        ("gen_cctv_wall", "cctv-brands-showcase.webp", 1280, 720),
        ("gen_video_thumb", "video-tour-thumbnail.webp", 1280, 720),
    ]
    for prefix, target_name, w, h in gen_map:
        found = find_latest_artifact(prefix)
        if found:
            save_webp_cover(found, OUT_IMAGES / target_name, w, h)
        else:
            print(f"[WARN] Missing generated image prefix: {prefix}")

    # Keyboard generated shot or clean studio fallback
    kb_art = (
        find_latest_artifact("mechanical_keyboard")
        or find_latest_artifact("gen_mechanical_keyboard")
        or find_latest_artifact("tkl_mechanical")
        or find_latest_artifact("compact_tenkeyless")
    )
    if kb_art:
        save_webp_cover(kb_art, OUT_IMAGES / "product-mechanical-keyboard.webp", 960, 720)
    else:
        draw_clean_keyboard_fallback(OUT_IMAGES / "product-mechanical-keyboard.webp")

    # Open Graph share card
    build_og_image(
        OUT_IMAGES / "store-3d-poster.webp",
        logo_src,
        OUT_IMAGES / "og-mark-make-computers.webp",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
