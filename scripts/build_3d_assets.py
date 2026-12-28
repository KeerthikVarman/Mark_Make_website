#!/usr/bin/env python3
"""
Build & web-compress metric 3D assets (.glb or COLMAP export for Gaussian Splatting)
and fallback WebP poster images using Meta's commercial-friendly Apache 2.0 model:
    `facebook/map-anything-apache` (https://github.com/facebookresearch/map-anything)

Usage (PowerShell):
    $env:PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"
    python scripts/build_3d_assets.py --target all

Usage (Bash):
    PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True python scripts/build_3d_assets.py --target store
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Dict, List

# Apply memory allocator setting BEFORE importing torch
os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MAP_ANYTHING_REPO = ROOT / "tools" / "map-anything"
MODELS_DIR = ROOT / "public" / "models"
IMAGES_DIR = ROOT / "public" / "images"

MODEL_ID = "facebook/map-anything-apache"

TARGET_SPECS: Dict[str, Dict] = {
    "store": {
        "input_dir": ROOT / "3d_input" / "store",
        "glb_path": MODELS_DIR / "mark-make-store.glb",
        "poster_path": IMAGES_DIR / "store-3d-poster.webp",
        "colmap_dir": ROOT / "3d_output" / "colmap" / "store",
        "max_mb": 15.0,
        "voxel_size": 0.03,
        "target_triangles": 120_000,
        "max_views": 40,
    },
    "gaming-laptop": {
        "input_dir": ROOT / "3d_input" / "products" / "gaming-laptop",
        "glb_path": MODELS_DIR / "gaming-laptop.glb",
        "poster_path": IMAGES_DIR / "product-gaming-laptop.webp",
        "colmap_dir": ROOT / "3d_output" / "colmap" / "gaming-laptop",
        "max_mb": 5.0,
        "voxel_size": 0.008,
        "target_triangles": 45_000,
        "max_views": 24,
    },
    "mechanical-keyboard": {
        "input_dir": ROOT / "3d_input" / "products" / "mechanical-keyboard",
        "glb_path": MODELS_DIR / "mechanical-keyboard.glb",
        "poster_path": IMAGES_DIR / "product-mechanical-keyboard.webp",
        "colmap_dir": ROOT / "3d_output" / "colmap" / "mechanical-keyboard",
        "max_mb": 4.0,
        "voxel_size": 0.006,
        "target_triangles": 38_000,
        "max_views": 24,
    },
    "gaming-mouse": {
        "input_dir": ROOT / "3d_input" / "products" / "gaming-mouse",
        "glb_path": MODELS_DIR / "gaming-mouse.glb",
        "poster_path": IMAGES_DIR / "product-gaming-mouse.webp",
        "colmap_dir": ROOT / "3d_output" / "colmap" / "gaming-mouse",
        "max_mb": 3.0,
        "voxel_size": 0.004,
        "target_triangles": 28_000,
        "max_views": 20,
    },
    "cctv-camera": {
        "input_dir": ROOT / "3d_input" / "products" / "cctv-camera",
        "glb_path": MODELS_DIR / "cctv-camera.glb",
        "poster_path": IMAGES_DIR / "product-cctv-kit.webp",
        "colmap_dir": ROOT / "3d_output" / "colmap" / "cctv-camera",
        "max_mb": 4.0,
        "voxel_size": 0.006,
        "target_triangles": 35_000,
        "max_views": 24,
    },
}


def resolve_view_images(input_dir: Path, max_views: int) -> List[Path]:
    processed = input_dir / "processed"
    search_dir = processed if processed.exists() and any(processed.glob("*.jpg")) else input_dir
    exts = {".jpg", ".jpeg", ".png", ".webp"}
    files = sorted(p for p in search_dir.iterdir() if p.is_file() and p.suffix.lower() in exts)
    if len(files) > max_views:
        # Evenly sample across sequence to preserve full coverage
        indices = np.linspace(0, len(files) - 1, max_views, dtype=int)
        files = [files[i] for i in indices]
    return files


def to_numpy(tensor) -> np.ndarray:
    if hasattr(tensor, "detach"):
        return tensor.detach().float().cpu().numpy()
    return np.asarray(tensor, dtype=np.float32)


def fuse_predictions_to_point_cloud(
    predictions: List[dict], conf_percentile: float = 25.0
) -> tuple[np.ndarray, np.ndarray]:
    """Fuse MapAnything per-view predictions (`pts3d`, `mask`, `conf`, `img_no_norm`) into XYZ+RGB."""
    all_pts: List[np.ndarray] = []
    all_cols: List[np.ndarray] = []

    for pred in predictions:
        pts = to_numpy(pred["pts3d"])
        img = to_numpy(pred["img_no_norm"])
        mask = to_numpy(pred["mask"]).astype(bool)

        # Strip batch dimension if present (B, H, W, C)
        if pts.ndim == 4:
            pts = pts[0]
        if img.ndim == 4:
            img = img[0]
        if mask.ndim == 4:
            mask = mask[0]
        if mask.ndim == 3 and mask.shape[-1] == 1:
            mask = mask[..., 0]

        if "conf" in pred:
            conf = to_numpy(pred["conf"])
            if conf.ndim == 3:
                conf = conf[0]
            valid_vals = conf[mask]
            if valid_vals.size > 0:
                thresh = float(np.percentile(valid_vals, conf_percentile))
                mask = mask & (conf >= thresh)

        if img.max() > 1.5:
            img = img / 255.0
        img = np.clip(img, 0.0, 1.0)

        p = pts[mask]
        c = img[mask]
        finite = np.isfinite(p).all(axis=1)
        all_pts.append(p[finite])
        all_cols.append(c[finite])

    if not all_pts:
        raise RuntimeError("No valid 3D points reconstructed from MapAnything predictions.")

    return np.concatenate(all_pts, axis=0), np.concatenate(all_cols, axis=0)


def export_colmap_workspace(predictions: List[dict], image_paths: List[Path], colmap_dir: Path) -> None:
    """Export camera poses & intrinsics in COLMAP text format for Gaussian Splatting (.splat)."""
    sparse_dir = colmap_dir / "sparse" / "0"
    imgs_dir = colmap_dir / "images"
    sparse_dir.mkdir(parents=True, exist_ok=True)
    imgs_dir.mkdir(parents=True, exist_ok=True)

    cameras_lines = [
        "# Camera list with one line of data per camera:",
        "#   CAMERA_ID, MODEL, WIDTH, HEIGHT, PARAMS[]",
    ]
    images_lines = [
        "# Image list with two lines of data per image:",
        "#   IMAGE_ID, QW, QX, QY, QZ, TX, TY, TZ, CAMERA_ID, NAME",
    ]

    def rotmat_to_qvec(R: np.ndarray) -> np.ndarray:
        # Hamilton quaternion (w, x, y, z)
        trace = np.trace(R)
        if trace > 0:
            s = 0.5 / np.sqrt(trace + 1.0)
            w = 0.25 / s
            x = (R[2, 1] - R[1, 2]) * s
            y = (R[0, 2] - R[2, 0]) * s
            z = (R[1, 0] - R[0, 1]) * s
        elif R[0, 0] > R[1, 1] and R[0, 0] > R[2, 2]:
            s = 2.0 * np.sqrt(1.0 + R[0, 0] - R[1, 1] - R[2, 2])
            w = (R[2, 1] - R[1, 2]) / s
            x = 0.25 * s
            y = (R[0, 1] + R[1, 0]) / s
            z = (R[0, 2] + R[2, 0]) / s
        elif R[1, 1] > R[2, 2]:
            s = 2.0 * np.sqrt(1.0 + R[1, 1] - R[0, 0] - R[2, 2])
            w = (R[0, 2] - R[2, 0]) / s
            x = (R[0, 1] + R[1, 0]) / s
            y = 0.25 * s
            z = (R[1, 2] + R[2, 1]) / s
        else:
            s = 2.0 * np.sqrt(1.0 + R[2, 2] - R[0, 0] - R[1, 1])
            w = (R[1, 0] - R[0, 1]) / s
            x = (R[0, 2] + R[2, 0]) / s
            y = (R[1, 2] + R[2, 1]) / s
            z = 0.25 * s
        return np.array([w, x, y, z], dtype=np.float64)

    for idx, (pred, img_path) in enumerate(zip(predictions, image_paths), start=1):
        dst_img = imgs_dir / img_path.name
        shutil.copy2(img_path, dst_img)
        with Image.open(img_path) as im:
            w, h = im.size

        K = to_numpy(pred["intrinsics"])
        if K.ndim == 3:
            K = K[0]
        fx, fy, cx, cy = float(K[0, 0]), float(K[1, 1]), float(K[0, 2]), float(K[1, 2])
        cameras_lines.append(f"{idx} PINHOLE {w} {h} {fx:.4f} {fy:.4f} {cx:.4f} {cy:.4f}")

        c2w = to_numpy(pred["camera_poses"])
        if c2w.ndim == 3:
            c2w = c2w[0]
        w2c = np.linalg.inv(c2w)
        q = rotmat_to_qvec(w2c[:3, :3])
        t = w2c[:3, 3]
        images_lines.append(
            f"{idx} {q[0]:.6f} {q[1]:.6f} {q[2]:.6f} {q[3]:.6f} "
            f"{t[0]:.6f} {t[1]:.6f} {t[2]:.6f} {idx} {img_path.name}"
        )
        images_lines.append("")

    (sparse_dir / "cameras.txt").write_text("\n".join(cameras_lines) + "\n", encoding="utf-8")
    (sparse_dir / "images.txt").write_text("\n".join(images_lines) + "\n", encoding="utf-8")
    (sparse_dir / "points3D.txt").write_text("# 3D point list\n", encoding="utf-8")
    print(f"  [COLMAP] Exported workspace for Gaussian Splatting -> {colmap_dir}")


def build_decimated_glb(
    points: np.ndarray,
    colors: np.ndarray,
    out_glb: Path,
    voxel_size: float,
    target_triangles: int,
    max_mb: float,
) -> None:
    """Voxel-downsample, Poisson-mesh, decimate, and export a compact web-ready .glb."""
    import open3d as o3d

    out_glb.parent.mkdir(parents=True, exist_ok=True)
    pcd = o3d.geometry.PointCloud()
    pcd.points = o3d.utility.Vector3dVector(points.astype(np.float64))
    pcd.colors = o3d.utility.Vector3dVector(colors.astype(np.float64))

    pcd = pcd.voxel_down_sample(voxel_size=voxel_size)
    pcd, _ = pcd.remove_statistical_outlier(nb_neighbors=20, std_ratio=2.0)
    pcd.estimate_normals(search_param=o3d.geometry.KDTreeSearchParamHybrid(radius=voxel_size * 4.0, max_nn=30))
    pcd.orient_normals_consistent_tangent_plane(16)

    # Center geometry around origin and convert OpenCV (+Y down, +Z forward) -> glTF (+Y up)
    center = pcd.get_center()
    pcd.translate(-center)
    flip = np.array([[1, 0, 0], [0, -1, 0], [0, 0, -1]], dtype=np.float64)
    pcd.rotate(flip, center=(0, 0, 0))

    print(f"  [MESH] Poisson reconstructing {len(pcd.points):,} downsampled points...")
    mesh, densities = o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(pcd, depth=9)
    densities_arr = np.asarray(densities)
    mask_remove = densities_arr < np.quantile(densities_arr, 0.08)
    mesh.remove_vertices_by_mask(mask_remove)

    if len(mesh.triangles) > target_triangles:
        mesh = mesh.simplify_quadric_decimation(target_number_of_triangles=target_triangles)
    mesh.compute_vertex_normals()

    o3d.io.write_triangle_mesh(str(out_glb), mesh)

    # Optional glTF-Transform Draco compression if installed
    gltf_transform = shutil.which("gltf-transform")
    if gltf_transform:
        tmp_draco = out_glb.with_suffix(".draco.glb")
        res = subprocess.run(
            [gltf_transform, "optimize", str(out_glb), str(tmp_draco), "--compress", "draco"],
            check=False,
        )
        if res.returncode == 0 and tmp_draco.exists():
            tmp_draco.replace(out_glb)
            print("  [COMPRESS] Applied gltf-transform Draco optimization.")

    size_mb = out_glb.stat().st_size / (1024 * 1024)
    print(f"  [GLB] Wrote {out_glb.name} ({size_mb:.2f} MB; target < {max_mb:.1f} MB)")
    if size_mb > max_mb:
        print(
            f"  [WARN] {out_glb.name} exceeds target {max_mb:.1f} MB. "
            f"Re-run with larger --voxel-size or smaller --target-triangles."
        )


def generate_webp_poster(source_image: Path, out_poster: Path, max_width: int = 1280) -> None:
    """Auto-generate a clean WebP poster fallback inside public/images/."""
    out_poster.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source_image) as im:
        im = im.convert("RGB")
        if im.width > max_width:
            ratio = max_width / float(im.width)
            im = im.resize((max_width, max(1, int(round(im.height * ratio)))), Image.Resampling.LANCZOS)
        im.save(out_poster, "WEBP", quality=84, method=6)
    kb = out_poster.stat().st_size / 1024
    print(f"  [POSTER] Generated {out_poster.name} ({kb:.0f} KB)")


def ensure_mapanything_importable() -> None:
    if MAP_ANYTHING_REPO.exists() and str(MAP_ANYTHING_REPO) not in sys.path:
        sys.path.insert(0, str(MAP_ANYTHING_REPO))
    try:
        import mapanything  # noqa: F401
    except ImportError:
        print(
            "\n[ERROR] `mapanything` is not installed in this Python environment.\n"
            "Run the one-time setup script first:\n"
            "  Windows PowerShell:  .\\scripts\\setup_mapanything.ps1\n"
            "  Linux/macOS Bash:    bash scripts/setup_mapanything.sh\n"
        )
        raise SystemExit(1)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Reconstruct web-optimized 3D assets with facebook/map-anything-apache."
    )
    parser.add_argument("--target", choices=["all", *TARGET_SPECS.keys()], default="all")
    parser.add_argument("--device", choices=["auto", "cuda", "cpu"], default="auto")
    parser.add_argument("--export-colmap", action="store_true", help="Also export COLMAP files for Gaussian Splatting.")
    parser.add_argument("--voxel-size", type=float, default=None, help="Override voxel downsampling size (meters).")
    parser.add_argument("--target-triangles", type=int, default=None, help="Override mesh decimation triangle cap.")
    parser.add_argument("--max-views", type=int, default=None, help="Override max input views per target.")
    parser.add_argument("--conf-percentile", type=float, default=25.0, help="Drop lowest confidence percentile points.")
    args = parser.parse_args()

    ensure_mapanything_importable()
    import torch
    from mapanything.models import MapAnything
    from mapanything.utils.image import load_images

    device = (
        ("cuda" if torch.cuda.is_available() else "cpu")
        if args.device == "auto"
        else args.device
    )
    use_amp = device == "cuda"
    amp_dtype = "bf16" if (use_amp and torch.cuda.is_bf16_supported()) else "fp16"

    print(f"[INIT] Loading {MODEL_ID} (Apache 2.0) on device={device}, use_amp={use_amp}, amp_dtype={amp_dtype}")
    model = MapAnything.from_pretrained(MODEL_ID).to(device)

    keys = list(TARGET_SPECS.keys()) if args.target == "all" else [args.target]
    for key in keys:
        spec = TARGET_SPECS[key]
        max_views = args.max_views or spec["max_views"]
        img_paths = resolve_view_images(spec["input_dir"], max_views=max_views)
        if not img_paths:
            print(f"\n[SKIP] {key}: no input images found in {spec['input_dir']}. Run extract_frames.py first.")
            continue

        print(f"\n=== Reconstructing {key} from {len(img_paths)} views ===")
        views = load_images([str(p) for p in img_paths])
        predictions = model.infer(
            views,
            memory_efficient_inference=True,
            minibatch_size=None,
            use_amp=use_amp,
            amp_dtype=amp_dtype,
        )

        if args.export_colmap:
            export_colmap_workspace(predictions, img_paths, spec["colmap_dir"])

        points, colors = fuse_predictions_to_point_cloud(predictions, conf_percentile=args.conf_percentile)
        build_decimated_glb(
            points=points,
            colors=colors,
            out_glb=spec["glb_path"],
            voxel_size=args.voxel_size or spec["voxel_size"],
            target_triangles=args.target_triangles or spec["target_triangles"],
            max_mb=spec["max_mb"],
        )

        # Auto-generate fallback WebP poster from primary front-facing view
        generate_webp_poster(img_paths[0], spec["poster_path"])

    print("\n[DONE] MapAnything 3D asset build complete.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
