#!/usr/bin/env python3
"""
Extract sharp keyframes from shop/product videos and merge with uploaded hi-res photos
for the MapAnything 3D Reconstruction Pipeline (`facebook/map-anything-apache`).

Usage:
    python scripts/extract_frames.py --target all --fps 1.5 --min-laplacian 90 --max-frames 36
    python scripts/extract_frames.py --target store --fps 1.5 --min-laplacian 80 --max-frames 48
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent

TARGETS: Dict[str, Path] = {
    "store": ROOT / "3d_input" / "store",
    "gaming-laptop": ROOT / "3d_input" / "products" / "gaming-laptop",
    "mechanical-keyboard": ROOT / "3d_input" / "products" / "mechanical-keyboard",
    "gaming-mouse": ROOT / "3d_input" / "products" / "gaming-mouse",
    "cctv-camera": ROOT / "3d_input" / "products" / "cctv-camera",
}

VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"}
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def laplacian_sharpness(bgr_img: np.ndarray) -> float:
    """Compute variance of Laplacian as a fast focus/sharpness score."""
    gray = cv2.cvtColor(bgr_img, cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def resize_long_edge(bgr_img: np.ndarray, max_edge: int) -> np.ndarray:
    h, w = bgr_img.shape[:2]
    longest = max(h, w)
    if longest <= max_edge:
        return bgr_img
    scale = max_edge / float(longest)
    return cv2.resize(
        bgr_img,
        (max(1, int(round(w * scale))), max(1, int(round(h * scale)))),
        interpolation=cv2.INTER_AREA,
    )


def frame_signature(bgr_img: np.ndarray) -> np.ndarray:
    """Low-res grayscale descriptor for near-duplicate frame filtering."""
    small = cv2.resize(cv2.cvtColor(bgr_img, cv2.COLOR_BGR2GRAY), (48, 36))
    return small.astype(np.float32)


def is_duplicate(sig: np.ndarray, existing: List[np.ndarray], min_mse: float) -> bool:
    for prev in existing:
        mse = float(np.mean((sig - prev) ** 2))
        if mse < min_mse:
            return True
    return False


def file_md5(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def load_image_exif_bgr(path: Path) -> np.ndarray | None:
    try:
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            arr = np.array(im)
            return cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
    except Exception as exc:
        print(f"  [WARN] Could not read image {path.name}: {exc}")
        return None


def extract_video_candidates(
    video_path: Path, fps: float, min_laplacian: float
) -> List[Tuple[float, str, np.ndarray]]:
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        print(f"  [WARN] Cannot open video: {video_path}")
        return []

    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    step = max(1, int(round(src_fps / max(0.1, fps))))
    candidates: List[Tuple[float, str, np.ndarray]] = []

    idx = 0
    kept = 0
    dropped_blur = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if idx % step == 0:
            score = laplacian_sharpness(frame)
            if score >= min_laplacian:
                candidates.append((score, f"{video_path.stem}_f{idx:05d}", frame))
                kept += 1
            else:
                dropped_blur += 1
        idx += 1
    cap.release()
    print(
        f"  [VIDEO] {video_path.name}: kept {kept} sharp frames "
        f"(dropped {dropped_blur} blurry < {min_laplacian:.1f})"
    )
    return candidates


def process_target(
    name: str,
    input_dir: Path,
    fps: float,
    min_laplacian: float,
    max_edge: int,
    max_frames: int,
    min_mse: float,
) -> None:
    print(f"\n=== Target: {name} ({input_dir}) ===")
    if not input_dir.exists():
        print(f"  [SKIP] Directory does not exist: {input_dir}")
        return

    out_dir = input_dir / "processed"
    out_dir.mkdir(parents=True, exist_ok=True)
    for old_file in out_dir.glob("*.jpg"):
        old_file.unlink()

    candidates: List[Tuple[float, str, np.ndarray, str]] = []
    seen_md5 = set()

    for entry in sorted(input_dir.iterdir()):
        if not entry.is_file() or entry.name.lower() == "readme.md":
            continue
        ext = entry.suffix.lower()
        if ext in IMAGE_EXTS:
            digest = file_md5(entry)
            if digest in seen_md5:
                print(f"  [DUP] Skipping exact duplicate photo: {entry.name}")
                continue
            seen_md5.add(digest)
            img = load_image_exif_bgr(entry)
            if img is None:
                continue
            score = laplacian_sharpness(img)
            if score >= min_laplacian * 0.5:  # Slightly gentler for still photos
                candidates.append((score, entry.stem, img, "photo"))
            else:
                print(f"  [BLUR] Photo {entry.name} scored {score:.1f}, skipping")
        elif ext in VIDEO_EXTS:
            for score, label, frame in extract_video_candidates(entry, fps, min_laplacian):
                candidates.append((score, label, frame, "video"))

    if not candidates:
        print(f"  [INFO] No sharp frames or photos found in {input_dir}. Add media and rerun.")
        return

    # Deduplicate near-identical frames while keeping higher-sharpness entries first
    candidates.sort(key=lambda item: item[0], reverse=True)
    selected: List[Tuple[float, str, np.ndarray, str]] = []
    sigs: List[np.ndarray] = []

    for score, label, img, kind in candidates:
        resized = resize_long_edge(img, max_edge)
        sig = frame_signature(resized)
        if kind == "video" and is_duplicate(sig, sigs, min_mse):
            continue
        selected.append((score, label, resized, kind))
        sigs.append(sig)
        if len(selected) >= max_frames:
            break

    # Deterministic naming order for reproducibility
    selected.sort(key=lambda item: (0 if item[3] == "photo" else 1, item[1]))
    manifest_items = []
    for i, (score, label, img, kind) in enumerate(selected, start=1):
        out_name = f"view_{i:03d}_{kind}.jpg"
        out_path = out_dir / out_name
        cv2.imwrite(str(out_path), img, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
        manifest_items.append(
            {
                "file": out_name,
                "source_label": label,
                "source_type": kind,
                "sharpness_laplacian": round(score, 2),
                "width": int(img.shape[1]),
                "height": int(img.shape[0]),
            }
        )

    manifest = {
        "target": name,
        "count": len(manifest_items),
        "max_edge": max_edge,
        "fps": fps,
        "min_laplacian": min_laplacian,
        "items": manifest_items,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"  [OK] Wrote {len(manifest_items)} clean views + manifest.json -> {out_dir}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Extract sharp keyframes & merge photos for MapAnything 3D reconstruction."
    )
    parser.add_argument(
        "--target",
        choices=["all", *TARGETS.keys()],
        default="all",
        help="Target folder to preprocess (default: all)",
    )
    parser.add_argument("--fps", type=float, default=1.5, help="Keyframe sampling FPS (1–2 recommended)")
    parser.add_argument(
        "--min-laplacian",
        type=float,
        default=90.0,
        help="Minimum Laplacian variance sharpness threshold (default: 90)",
    )
    parser.add_argument(
        "--max-edge",
        type=int,
        default=1280,
        help="Resize longest image edge to this pixel limit (default: 1280)",
    )
    parser.add_argument(
        "--max-frames",
        type=int,
        default=36,
        help="Maximum views to keep per target (default: 36)",
    )
    parser.add_argument(
        "--min-mse",
        type=float,
        default=140.0,
        help="Minimum perceptual MSE to treat consecutive video frames as distinct",
    )
    args = parser.parse_args()

    keys = list(TARGETS.keys()) if args.target == "all" else [args.target]
    for key in keys:
        max_f = max(args.max_frames, 48) if key == "store" and args.max_frames == 36 else args.max_frames
        process_target(
            name=key,
            input_dir=TARGETS[key],
            fps=args.fps,
            min_laplacian=args.min_laplacian,
            max_edge=args.max_edge,
            max_frames=max_f,
            min_mse=args.min_mse,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
