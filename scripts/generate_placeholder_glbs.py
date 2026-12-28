#!/usr/bin/env python3
"""
Generate crisp, lightweight, valid glTF 2.0 (.glb) 3D showcase models with PBR materials
for Mark Make Computers' interactive <model-viewer> showroom and product cards.

These ready-to-render 3D models ensure the website ships with working, interactive 3D
immediately. Replace them anytime by running the MapAnything 3D reconstruction pipeline:
    python scripts/extract_frames.py --target all
    python scripts/build_3d_assets.py --target all
"""

from __future__ import annotations

import json
import math
import struct
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "models"


class GlbBuilder:
    def __init__(self) -> None:
        self.buffer = bytearray()
        self.buffer_views: List[dict] = []
        self.accessors: List[dict] = []
        self.materials: List[dict] = []
        self.meshes: List[dict] = []
        self.nodes: List[dict] = []
        self._mat_cache: Dict[tuple, int] = {}

    def _pad4(self) -> None:
        rem = len(self.buffer) % 4
        if rem:
            self.buffer.extend(b"\x00" * (4 - rem))

    def material(
        self,
        name: str,
        rgba: Tuple[float, float, float, float],
        metallic: float = 0.2,
        roughness: float = 0.5,
        emissive: Tuple[float, float, float] | None = None,
    ) -> int:
        key = (
            tuple(round(v, 3) for v in rgba),
            round(metallic, 3),
            round(roughness, 3),
            tuple(round(v, 3) for v in emissive) if emissive else None,
        )
        if key in self._mat_cache:
            return self._mat_cache[key]
        mat: dict = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": [float(x) for x in rgba],
                "metallicFactor": float(metallic),
                "roughnessFactor": float(roughness),
            },
        }
        if emissive:
            mat["emissiveFactor"] = [float(x) for x in emissive]
        if rgba[3] < 0.999:
            mat["alphaMode"] = "BLEND"
        idx = len(self.materials)
        self.materials.append(mat)
        self._mat_cache[key] = idx
        return idx

    def _add_buffer_view(self, data: bytes, target: int) -> int:
        self._pad4()
        offset = len(self.buffer)
        self.buffer.extend(data)
        idx = len(self.buffer_views)
        self.buffer_views.append(
            {
                "buffer": 0,
                "byteOffset": offset,
                "byteLength": len(data),
                "target": target,
            }
        )
        return idx

    def add_mesh(
        self,
        name: str,
        positions: np.ndarray,
        normals: np.ndarray,
        indices: np.ndarray,
        mat_idx: int,
        double_sided: bool = False,
    ) -> int:
        pos = np.asarray(positions, dtype=np.float32)
        nrm = np.asarray(normals, dtype=np.float32)
        ind = np.asarray(indices, dtype=np.uint32)

        bv_pos = self._add_buffer_view(pos.tobytes(), 34962)
        bv_nrm = self._add_buffer_view(nrm.tobytes(), 34962)
        bv_ind = self._add_buffer_view(ind.tobytes(), 34963)

        acc_pos = len(self.accessors)
        self.accessors.append(
            {
                "bufferView": bv_pos,
                "componentType": 5126,
                "count": int(pos.shape[0]),
                "type": "VEC3",
                "min": [float(x) for x in pos.min(axis=0)],
                "max": [float(x) for x in pos.max(axis=0)],
            }
        )
        acc_nrm = len(self.accessors)
        self.accessors.append(
            {
                "bufferView": bv_nrm,
                "componentType": 5126,
                "count": int(nrm.shape[0]),
                "type": "VEC3",
            }
        )
        acc_ind = len(self.accessors)
        self.accessors.append(
            {
                "bufferView": bv_ind,
                "componentType": 5125,
                "count": int(ind.shape[0]),
                "type": "SCALAR",
                "min": [int(ind.min())],
                "max": [int(ind.max())],
            }
        )

        if double_sided:
            self.materials[mat_idx]["doubleSided"] = True

        mesh_idx = len(self.meshes)
        self.meshes.append(
            {
                "name": name,
                "primitives": [
                    {
                        "attributes": {"POSITION": acc_pos, "NORMAL": acc_nrm},
                        "indices": acc_ind,
                        "material": mat_idx,
                    }
                ],
            }
        )
        node_idx = len(self.nodes)
        self.nodes.append({"name": name, "mesh": mesh_idx})
        return node_idx

    def add_box(
        self,
        name: str,
        center: Tuple[float, float, float],
        size: Tuple[float, float, float],
        mat_idx: int,
        rot_x: float = 0.0,
        rot_y: float = 0.0,
        rot_z: float = 0.0,
        pivot: Tuple[float, float, float] | None = None,
    ) -> int:
        hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
        faces = [
            # +Z front
            ([(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)], (0, 0, 1)),
            # -Z back
            ([(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)], (0, 0, -1)),
            # +X right
            ([(hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz)], (1, 0, 0)),
            # -X left
            ([(-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz)], (-1, 0, 0)),
            # +Y top
            ([(-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz)], (0, 1, 0)),
            # -Y bottom
            ([(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz)], (0, -1, 0)),
        ]
        pos, nrm, ind = [], [], []
        for fi, (verts, normal) in enumerate(faces):
            base = fi * 4
            pos.extend(verts)
            nrm.extend([normal] * 4)
            ind.extend([base, base + 1, base + 2, base, base + 2, base + 3])

        p_arr = np.array(pos, dtype=np.float32)
        n_arr = np.array(nrm, dtype=np.float32)
        R = euler_matrix(rot_x, rot_y, rot_z)
        if pivot is not None:
            pv = np.array(pivot, dtype=np.float32)
            offset = np.array(center, dtype=np.float32) - pv
            p_arr = (p_arr + offset) @ R.T + pv
        else:
            p_arr = p_arr @ R.T + np.array(center, dtype=np.float32)
        n_arr = n_arr @ R.T
        return self.add_mesh(name, p_arr, n_arr, np.array(ind, dtype=np.uint32), mat_idx)

    def add_cylinder(
        self,
        name: str,
        center: Tuple[float, float, float],
        radius: float,
        height: float,
        mat_idx: int,
        segments: int = 24,
        axis: str = "y",
        radius_top: float | None = None,
    ) -> int:
        rt = radius if radius_top is None else radius_top
        rb = radius
        hh = height * 0.5
        pos, nrm, ind = [], [], []

        for i in range(segments):
            a0 = 2.0 * math.pi * i / segments
            a1 = 2.0 * math.pi * (i + 1) / segments
            c0, s0 = math.cos(a0), math.sin(a0)
            c1, s1 = math.cos(a1), math.sin(a1)
            base = len(pos)
            pos.extend(
                [
                    (rb * c0, -hh, rb * s0),
                    (rb * c1, -hh, rb * s1),
                    (rt * c1, hh, rt * s1),
                    (rt * c0, hh, rt * s0),
                ]
            )
            slope = (rb - rt) / max(height, 1e-4)
            n0 = np.array([c0, slope, s0], dtype=np.float32)
            n0 /= np.linalg.norm(n0)
            n1 = np.array([c1, slope, s1], dtype=np.float32)
            n1 /= np.linalg.norm(n1)
            nrm.extend([n0, n1, n1, n0])
            ind.extend([base, base + 1, base + 2, base, base + 2, base + 3])

        # Caps
        bot_center = len(pos)
        pos.append((0, -hh, 0))
        nrm.append((0, -1, 0))
        for i in range(segments):
            a = 2.0 * math.pi * i / segments
            pos.append((rb * math.cos(a), -hh, rb * math.sin(a)))
            nrm.append((0, -1, 0))
        for i in range(segments):
            ind.extend([bot_center, bot_center + 1 + ((i + 1) % segments), bot_center + 1 + i])

        top_center = len(pos)
        pos.append((0, hh, 0))
        nrm.append((0, 1, 0))
        for i in range(segments):
            a = 2.0 * math.pi * i / segments
            pos.append((rt * math.cos(a), hh, rt * math.sin(a)))
            nrm.append((0, 1, 0))
        for i in range(segments):
            ind.extend([top_center, top_center + 1 + i, top_center + 1 + ((i + 1) % segments)])

        p_arr = np.array(pos, dtype=np.float32)
        n_arr = np.array(nrm, dtype=np.float32)
        if axis == "z":
            R = euler_matrix(math.pi * 0.5, 0.0, 0.0)
            p_arr = p_arr @ R.T
            n_arr = n_arr @ R.T
        elif axis == "x":
            R = euler_matrix(0.0, 0.0, -math.pi * 0.5)
            p_arr = p_arr @ R.T
            n_arr = n_arr @ R.T
        p_arr = p_arr + np.array(center, dtype=np.float32)
        return self.add_mesh(name, p_arr, n_arr, np.array(ind, dtype=np.uint32), mat_idx)

    def add_dome(
        self,
        name: str,
        center: Tuple[float, float, float],
        radius: float,
        mat_idx: int,
        rings: int = 12,
        segs: int = 24,
    ) -> int:
        pos, nrm, ind = [], [], []
        for r in range(rings + 1):
            phi = (math.pi * 0.5) * (r / rings)
            cp, sp = math.cos(phi), math.sin(phi)
            for s in range(segs + 1):
                theta = 2.0 * math.pi * (s / segs)
                x = cp * math.cos(theta)
                y = sp
                z = cp * math.sin(theta)
                pos.append((x * radius, y * radius, z * radius))
                nrm.append((x, y, z))
        stride = segs + 1
        for r in range(rings):
            for s in range(segs):
                a = r * stride + s
                b = a + 1
                c = a + stride
                d = c + 1
                ind.extend([a, b, d, a, d, c])
        p_arr = np.array(pos, dtype=np.float32) + np.array(center, dtype=np.float32)
        return self.add_mesh(name, p_arr, np.array(nrm, dtype=np.float32), np.array(ind, dtype=np.uint32), mat_idx)

    def save_glb(self, out_path: Path) -> None:
        self._pad4()
        gltf = {
            "asset": {"version": "2.0", "generator": "Mark Make Computers 3D Builder"},
            "scene": 0,
            "scenes": [{"name": "Scene", "nodes": list(range(len(self.nodes)))}],
            "nodes": self.nodes,
            "meshes": self.meshes,
            "materials": self.materials,
            "accessors": self.accessors,
            "bufferViews": self.buffer_views,
            "buffers": [{"byteLength": len(self.buffer)}],
        }
        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        json_pad = (4 - (len(json_bytes) % 4)) % 4
        json_bytes += b" " * json_pad

        bin_bytes = bytes(self.buffer)
        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)

        out_path.parent.mkdir(parents=True, exist_ok=True)
        with out_path.open("wb") as f:
            f.write(struct.pack("<III", 0x46546C67, 2, total_len))
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack("<II", len(bin_bytes), 0x004E4942))
            f.write(bin_bytes)
        kb = out_path.stat().st_size / 1024
        print(f"[GLB] Saved {out_path.name} ({kb:.1f} KB, {len(self.meshes)} parts)")


def euler_matrix(rx: float, ry: float, rz: float) -> np.ndarray:
    cx, sx = math.cos(rx), math.sin(rx)
    cy, sy = math.cos(ry), math.sin(ry)
    cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float32)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float32)
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float32)
    return Rz @ Ry @ Rx


def build_gaming_laptop(path: Path) -> None:
    g = GlbBuilder()
    chassis = g.material("ChassisDark", (0.09, 0.11, 0.13, 1), metallic=0.65, roughness=0.35)
    deck = g.material("DeckMatte", (0.13, 0.15, 0.18, 1), metallic=0.35, roughness=0.55)
    screen_bezel = g.material("Bezel", (0.05, 0.06, 0.07, 1), metallic=0.2, roughness=0.45)
    screen_panel = g.material(
        "ScreenGlow", (0.04, 0.14, 0.10, 1), metallic=0.1, roughness=0.18, emissive=(0.06, 0.36, 0.18)
    )
    green_led = g.material(
        "MarkMakeGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.25, emissive=(0.10, 0.68, 0.30)
    )
    key_dark = g.material("KeyDark", (0.18, 0.20, 0.22, 1), metallic=0.15, roughness=0.6)
    pad = g.material("Trackpad", (0.10, 0.12, 0.15, 1), metallic=0.3, roughness=0.3)

    # Base deck
    g.add_box("Base", (0, 0.015, 0.12), (0.36, 0.022, 0.25), chassis)
    g.add_box("TopDeck", (0, 0.027, 0.12), (0.345, 0.004, 0.235), deck)
    g.add_box("FrontGreenStrip", (0, 0.012, 0.246), (0.28, 0.004, 0.004), green_led)
    g.add_box("Trackpad", (0, 0.0295, 0.195), (0.11, 0.002, 0.068), pad)

    # Keyboard grid
    for row in range(5):
        for col in range(13):
            x = -0.142 + col * 0.0235
            z = 0.055 + row * 0.021
            is_accent = (row == 0 and col == 0) or (row == 2 and col == 12) or (row == 4 and col >= 10)
            g.add_box(f"Key_{row}_{col}", (x, 0.032, z), (0.018, 0.005, 0.016), green_led if is_accent else key_dark)

    # Hinge & tilted lid
    g.add_cylinder("Hinge", (0, 0.028, 0.005), 0.009, 0.28, chassis, axis="x")
    tilt = -0.34  # tilted open ~110 deg
    pivot = (0, 0.028, 0.005)
    g.add_box("Lid", (0, 0.148, 0.001), (0.36, 0.235, 0.009), chassis, rot_x=tilt, pivot=pivot)
    g.add_box("Bezel", (0, 0.148, 0.0065), (0.348, 0.224, 0.003), screen_bezel, rot_x=tilt, pivot=pivot)
    g.add_box("Display", (0, 0.152, 0.0085), (0.33, 0.198, 0.002), screen_panel, rot_x=tilt, pivot=pivot)
    # Glowing geometric screen bars + logo stripe on back
    g.add_box("ScreenAccent", (0, 0.152, 0.0102), (0.18, 0.016, 0.001), green_led, rot_x=tilt, pivot=pivot)
    g.add_box("BackLogoSquare", (0, 0.16, -0.005), (0.055, 0.055, 0.002), green_led, rot_x=tilt, pivot=pivot)

    g.save_glb(path)


def build_mechanical_keyboard(path: Path) -> None:
    g = GlbBuilder()
    frame = g.material("AlumFrame", (0.11, 0.13, 0.15, 1), metallic=0.72, roughness=0.35)
    plate = g.material("Plate", (0.07, 0.08, 0.10, 1), metallic=0.5, roughness=0.45)
    key_charcoal = g.material("KeyCharcoal", (0.17, 0.19, 0.22, 1), metallic=0.05, roughness=0.62)
    key_light = g.material("KeySlate", (0.34, 0.37, 0.41, 1), metallic=0.05, roughness=0.55)
    key_green = g.material("KeyMarkGreen", (0.09, 0.64, 0.29, 1), metallic=0.08, roughness=0.42, emissive=(0.03, 0.22, 0.09))
    cable = g.material("Cable", (0.10, 0.11, 0.12, 1), metallic=0.1, roughness=0.8)

    tilt = 0.09  # ergonomic typing angle
    g.add_box("Frame", (0, 0.018, 0), (0.365, 0.026, 0.14), frame, rot_x=tilt)
    g.add_box("SwitchPlate", (0, 0.031, 0), (0.352, 0.005, 0.128), plate, rot_x=tilt)
    g.add_box("SideGlow", (0, 0.015, 0.071), (0.34, 0.004, 0.004), key_green, rot_x=tilt)

    # TKL key rows
    for r in range(5):
        z = -0.048 + r * 0.0235
        for c in range(15):
            x = -0.16 + c * 0.0228
            if r == 4 and 4 <= c <= 9:
                if c == 4:
                    g.add_box("Spacebar", (-0.012, 0.041, z), (0.126, 0.013, 0.017), key_light, rot_x=tilt)
                continue
            mat = key_charcoal
            if (r == 0 and c == 0) or (r == 2 and c == 14) or (r == 4 and c >= 12):
                mat = key_green
            elif c in (0, 14) or r == 0:
                mat = key_light
            g.add_box(f"Cap_{r}_{c}", (x, 0.041, z), (0.018, 0.013, 0.017), mat, rot_x=tilt)

    # Coiled USB-C accent behind keyboard
    g.add_cylinder("CableStem", (-0.11, 0.018, -0.088), 0.004, 0.05, cable, axis="z")
    g.add_cylinder("CoiledCable", (-0.04, 0.016, -0.11), 0.013, 0.13, key_green, axis="x", segments=18)
    g.save_glb(path)


def build_gaming_mouse(path: Path) -> None:
    g = GlbBuilder()
    body = g.material("MouseShell", (0.10, 0.12, 0.14, 1), metallic=0.22, roughness=0.38)
    grip = g.material("MouseGrip", (0.06, 0.07, 0.08, 1), metallic=0.05, roughness=0.82)
    green = g.material("MouseGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.25, emissive=(0.12, 0.72, 0.32))
    wheel_mat = g.material("Wheel", (0.20, 0.22, 0.25, 1), metallic=0.5, roughness=0.4)

    # Sculpted stacked ergonomic shell
    g.add_box("BaseSkate", (0, 0.006, 0), (0.066, 0.01, 0.124), grip)
    g.add_box("Underglow", (0, 0.012, 0), (0.068, 0.0035, 0.126), green)
    g.add_dome("PalmHump", (0, 0.012, -0.008), 0.036, body, rings=10, segs=22)
    g.add_box("MidShell", (0, 0.025, 0.012), (0.064, 0.025, 0.098), body)
    g.add_box("LeftClick", (-0.0165, 0.038, 0.035), (0.029, 0.008, 0.056), body, rot_x=0.16)
    g.add_box("RightClick", (0.0165, 0.038, 0.035), (0.029, 0.008, 0.056), body, rot_x=0.16)
    g.add_cylinder("ScrollWheel", (0, 0.041, 0.036), 0.009, 0.008, wheel_mat, axis="x", segments=18)
    g.add_box("DPIButton", (0, 0.042, 0.016), (0.007, 0.005, 0.013), green)
    g.add_box("SideBtn1", (-0.034, 0.025, 0.018), (0.005, 0.008, 0.018), green)
    g.add_box("SideBtn2", (-0.034, 0.025, -0.005), (0.005, 0.008, 0.018), green)
    g.add_box("PalmBadge", (0, 0.0465, -0.02), (0.014, 0.004, 0.014), green, rot_x=-0.35)
    g.save_glb(path)


def build_cctv_camera(path: Path) -> None:
    g = GlbBuilder()
    white = g.material("CameraWhite", (0.94, 0.95, 0.96, 1), metallic=0.15, roughness=0.35)
    dark = g.material("LensHousing", (0.08, 0.09, 0.11, 1), metallic=0.55, roughness=0.28)
    lens = g.material("GlassLens", (0.04, 0.09, 0.16, 1), metallic=0.9, roughness=0.06, emissive=(0.02, 0.08, 0.14))
    green = g.material("StatusGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.15, 0.85, 0.35))
    plate = g.material("PlinthMat", (0.88, 0.90, 0.91, 1), metallic=0.1, roughness=0.65)

    # Display plinth
    g.add_box("DisplayBase", (0, 0.012, 0), (0.42, 0.024, 0.28), plate)
    # Bullet camera (left)
    g.add_cylinder("BulletBase", (-0.11, 0.04, -0.05), 0.042, 0.032, white, segments=22)
    g.add_cylinder("BulletStem", (-0.11, 0.105, -0.03), 0.013, 0.11, white, segments=16)
    g.add_cylinder("BulletBody", (-0.11, 0.16, 0.02), 0.038, 0.145, white, axis="z", segments=24)
    g.add_box("BulletVisor", (-0.11, 0.197, 0.03), (0.082, 0.012, 0.16), white)
    g.add_cylinder("BulletFace", (-0.11, 0.16, 0.093), 0.033, 0.008, dark, axis="z", segments=24)
    g.add_cylinder("BulletLens", (-0.11, 0.16, 0.099), 0.015, 0.008, lens, axis="z", segments=22)
    g.add_cylinder("BulletLED", (-0.11, 0.14, 0.099), 0.004, 0.005, green, axis="z", segments=12)

    # Dome camera (right)
    g.add_cylinder("DomeBase", (0.11, 0.038, 0.0), 0.068, 0.028, white, segments=28)
    g.add_dome("DomeShell", (0.11, 0.052, 0.0), 0.058, dark, rings=12, segs=26)
    g.add_cylinder("DomeRing", (0.11, 0.053, 0.0), 0.063, 0.012, white, segments=28)
    g.add_cylinder("DomeLens", (0.11, 0.092, 0.032), 0.015, 0.018, lens, axis="z", segments=20)
    g.add_cylinder("DomeLED", (0.135, 0.064, 0.054), 0.004, 0.006, green, axis="z", segments=12)

    # Mini NVR box at back center
    g.add_box("NVRBox", (0, 0.044, -0.075), (0.16, 0.04, 0.11), dark)
    g.add_box("NVRStatus", (-0.05, 0.044, -0.019), (0.04, 0.004, 0.003), green)

    g.save_glb(path)


def build_store_showroom(path: Path) -> None:
    """Build a crisp architectural 3D miniature reflecting Mark Make Computers' real Dharmapuri shop layout."""
    g = GlbBuilder()
    floor = g.material("Floor", (0.14, 0.17, 0.15, 1), metallic=0.18, roughness=0.50)
    back_wall = g.material("FlutedWall", (0.24, 0.25, 0.24, 1), metallic=0.05, roughness=0.72)
    side_wall = g.material("WhiteWall", (0.18, 0.21, 0.19, 1), metallic=0.08, roughness=0.68)
    shelf_dark = g.material("ShelfDark", (0.07, 0.09, 0.08, 1), metallic=0.45, roughness=0.36)
    counter_top = g.material("CounterWhite", (0.90, 0.92, 0.91, 1), metallic=0.08, roughness=0.30)
    counter_wood = g.material("CounterWood", (0.48, 0.40, 0.31, 1), metallic=0.05, roughness=0.65)
    brand_green = g.material("MarkMakeGreen", (0.13, 0.77, 0.37, 1), metallic=0.1, roughness=0.25, emissive=(0.06, 0.46, 0.21))
    box_blue = g.material("EpsonBlue", (0.18, 0.42, 0.72, 1), metallic=0.05, roughness=0.55)
    box_white = g.material("BoxWhite", (0.95, 0.96, 0.97, 1), metallic=0.05, roughness=0.6)
    box_kraft = g.material("CabinetKraft", (0.70, 0.56, 0.40, 1), metallic=0.02, roughness=0.82)
    screen_glow = g.material("LaptopScreen", (0.06, 0.28, 0.18, 1), metallic=0.2, roughness=0.2, emissive=(0.08, 0.46, 0.24))
    cctv_white = g.material("CCTVWhite", (0.95, 0.96, 0.97, 1), metallic=0.2, roughness=0.3)

    # Open cutaway showroom shell (floor + back wall + left/right walls so camera orbits freely)
    g.add_box("Floor", (0, -0.05, 0), (4.6, 0.1, 6.2), floor)
    g.add_box("BackWall", (0, 1.45, -3.05), (4.6, 3.0, 0.12), back_wall)
    g.add_box("LeftWall", (-2.25, 1.45, 0), (0.12, 3.0, 6.2), side_wall)
    g.add_box("RightWall", (2.25, 1.45, 0), (0.12, 3.0, 6.2), side_wall)

    # Signature "M" square logo plaque on fluted back wall
    g.add_box("BackLogoGreen", (-0.55, 1.75, -2.96), (0.48, 0.48, 0.05), brand_green)
    g.add_box("BackLogoBar1", (-0.05, 1.75, -2.96), (0.95, 0.14, 0.04), shelf_dark)
    g.add_box("BackLogoBar2", (0.55, 1.75, -2.96), (0.95, 0.14, 0.04), shelf_dark)
    g.add_box("BackLogoSub", (0.15, 1.48, -2.96), (1.35, 0.06, 0.03), brand_green)

    # Center white & wood wholesale counter
    g.add_box("CounterBody", (0, 0.44, 0.2), (1.02, 0.88, 2.6), counter_wood)
    g.add_box("CounterTop", (0, 0.90, 0.2), (1.10, 0.06, 2.72), counter_top)
    g.add_box("CounterTrim", (0, 0.86, 1.54), (1.06, 0.08, 0.04), brand_green)
    # Billing POS monitor on counter
    g.add_box("POSStand", (0.12, 0.98, 1.1), (0.12, 0.14, 0.12), shelf_dark)
    g.add_box("POSScreen", (0.12, 1.15, 1.12), (0.46, 0.28, 0.04), screen_glow)

    # LEFT WALL: Epson/Canon printers + PC cabinets
    g.add_box("LeftShelfUnit", (-1.92, 1.15, 0.2), (0.54, 2.3, 4.4), shelf_dark)
    for row in range(3):
        y = 0.55 + row * 0.62
        for k in range(3):
            z = -1.1 + k * 0.72
            g.add_box(f"PrinterBox_{row}_{k}", (-1.86, y, z), (0.42, 0.36, 0.52), box_white if (row + k) % 2 == 0 else box_blue)
    for row in range(2):
        for k in range(2):
            g.add_box(f"PCCabinet_{row}_{k}", (-1.86, 0.62 + row * 0.7, 1.35 + k * 0.62), (0.42, 0.56, 0.48), box_kraft)

    # RIGHT WALL: Gaming laptops & desktops zone + Wholesale components + CCTV wall
    g.add_box("RightShelfUnit", (1.92, 1.15, 0.2), (0.54, 2.3, 4.8), shelf_dark)
    # Gaming laptops display row (back-right)
    for i in range(4):
        z = -1.8 + i * 0.62
        g.add_box(f"LaptopBase_{i}", (1.84, 0.94, z), (0.34, 0.03, 0.42), shelf_dark)
        g.add_box(f"LaptopScr_{i}", (1.98, 1.12, z), (0.03, 0.30, 0.40), screen_glow, rot_z=0.18)
    # Wholesale component boxes (mid-right)
    for row in range(3):
        for col in range(3):
            g.add_box(f"CompBox_{row}_{col}", (1.86, 1.48 + row * 0.28, -0.2 + col * 0.45), (0.38, 0.20, 0.34), box_blue if col == 1 else box_white)

    # CCTV Security Wall (front-right corner)
    g.add_box("CCTVPanel", (2.15, 1.65, 1.85), (0.06, 1.25, 1.35), counter_top)
    g.add_box("CCTVHeader", (2.13, 2.22, 1.85), (0.08, 0.14, 1.35), brand_green)
    for r in range(2):
        for c in range(3):
            cz = 1.42 + c * 0.42
            cy = 1.48 + r * 0.38
            g.add_cylinder(f"WallCCTV_{r}_{c}", (2.06, cy, cz), 0.06, 0.14, cctv_white, axis="x", segments=16)

    # Ceiling storefront accent rail (open top so user can look in smoothly)
    g.add_box("EntryHeader", (0, 2.65, 2.95), (4.6, 0.55, 0.18), shelf_dark)
    g.add_box("EntryLogoM", (-1.15, 2.65, 3.06), (0.46, 0.42, 0.04), brand_green)

    g.save_glb(path)


def build_desktop_pc(path: Path) -> None:
    g = GlbBuilder()
    chassis = g.material("TowerDark", (0.09, 0.12, 0.16, 1), metallic=0.65, roughness=0.35)
    interior = g.material("TowerInner", (0.05, 0.07, 0.10, 1), metallic=0.35, roughness=0.55)
    glass = g.material("TemperedGlass", (0.14, 0.22, 0.34, 0.28), metallic=0.1, roughness=0.08)
    blue_led = g.material("BlueLED", (0.14, 0.45, 0.96, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.42, 0.92))
    green_led = g.material("GreenLED", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.08, 0.58, 0.25))
    metal = g.material("BrushedMetal", (0.55, 0.58, 0.62, 1), metallic=0.85, roughness=0.25)

    g.add_box("FootFL", (-0.08, 0.015, 0.18), (0.035, 0.03, 0.05), metal)
    g.add_box("FootFR", (0.08, 0.015, 0.18), (0.035, 0.03, 0.05), metal)
    g.add_box("FootBL", (-0.08, 0.015, -0.18), (0.035, 0.03, 0.05), metal)
    g.add_box("FootBR", (0.08, 0.015, -0.18), (0.035, 0.03, 0.05), metal)
    # Main tower frame
    g.add_box("RightPanel", (0.105, 0.255, 0), (0.015, 0.45, 0.44), chassis)
    g.add_box("TopPanel", (0, 0.475, 0), (0.22, 0.02, 0.44), chassis)
    g.add_box("BotPanel", (0, 0.038, 0), (0.22, 0.02, 0.44), chassis)
    g.add_box("BackPanel", (0, 0.255, -0.212), (0.22, 0.45, 0.018), chassis)
    g.add_box("FrontBezel", (0, 0.255, 0.212), (0.22, 0.45, 0.02), chassis)
    g.add_box("FrontMesh", (0, 0.255, 0.224), (0.16, 0.37, 0.008), interior)
    g.add_box("FrontLED", (-0.085, 0.255, 0.226), (0.008, 0.36, 0.006), blue_led)
    g.add_box("PowerBtn", (0.06, 0.486, 0.17), (0.018, 0.008, 0.018), green_led)
    # Front 3 RGB fan rings
    for fy in (0.14, 0.255, 0.37):
        g.add_cylinder(f"FrontFan_{fy}", (0, fy, 0.205), 0.052, 0.016, blue_led, axis="z", segments=20)
    # Internal motherboard, GPU, RAM & PSU shroud
    g.add_box("PSUShroud", (-0.01, 0.09, -0.02), (0.19, 0.09, 0.38), interior)
    g.add_box("Motherboard", (0.082, 0.28, -0.05), (0.012, 0.28, 0.24), interior)
    g.add_box("CoolerBlock", (0.03, 0.34, -0.06), (0.09, 0.09, 0.09), metal)
    g.add_box("CoolerRing", (-0.016, 0.34, -0.06), (0.006, 0.072, 0.072), green_led)
    g.add_box("RAM1", (0.055, 0.34, 0.02), (0.036, 0.10, 0.008), blue_led)
    g.add_box("RAM2", (0.055, 0.34, 0.036), (0.036, 0.10, 0.008), blue_led)
    g.add_box("GPUCard", (0.005, 0.21, -0.03), (0.11, 0.036, 0.27), chassis)
    g.add_box("GPUEdge", (-0.051, 0.21, -0.03), (0.005, 0.012, 0.22), green_led)
    g.add_box("GlassSide", (-0.108, 0.255, 0), (0.006, 0.43, 0.42), glass)
    g.save_glb(path)


def build_business_laptop(path: Path) -> None:
    g = GlbBuilder()
    silver = g.material("AlumSilver", (0.76, 0.79, 0.82, 1), metallic=0.82, roughness=0.28)
    navy_deck = g.material("NavySlate", (0.11, 0.15, 0.22, 1), metallic=0.35, roughness=0.52)
    screen = g.material("ScreenNavy", (0.06, 0.14, 0.28, 1), metallic=0.15, roughness=0.16, emissive=(0.04, 0.15, 0.36))
    accent = g.material("BlueAccent", (0.14, 0.45, 0.96, 1), metallic=0.1, roughness=0.22, emissive=(0.10, 0.35, 0.82))
    key_mat = g.material("KeyMat", (0.16, 0.19, 0.24, 1), metallic=0.12, roughness=0.6)

    g.add_box("Base", (0, 0.012, 0.11), (0.34, 0.016, 0.23), silver)
    g.add_box("Deck", (0, 0.021, 0.11), (0.326, 0.003, 0.216), navy_deck)
    g.add_box("Trackpad", (0, 0.023, 0.175), (0.115, 0.0015, 0.068), silver)
    for r in range(5):
        for c in range(12):
            g.add_box(f"BKey_{r}_{c}", (-0.132 + c * 0.024, 0.025, 0.048 + r * 0.02), (0.019, 0.004, 0.015), key_mat)
    pivot = (0, 0.022, 0.005)
    tilt = -0.32
    g.add_cylinder("Hinge", (0, 0.021, 0.005), 0.007, 0.25, silver, axis="x")
    g.add_box("Lid", (0, 0.134, 0.001), (0.34, 0.22, 0.006), silver, rot_x=tilt, pivot=pivot)
    g.add_box("Bezel", (0, 0.134, 0.0048), (0.33, 0.21, 0.002), navy_deck, rot_x=tilt, pivot=pivot)
    g.add_box("Display", (0, 0.137, 0.0062), (0.314, 0.188, 0.0015), screen, rot_x=tilt, pivot=pivot)
    g.add_box("DisplayBar", (0, 0.137, 0.0075), (0.16, 0.014, 0.001), accent, rot_x=tilt, pivot=pivot)
    g.save_glb(path)


def build_rtx_gpu(path: Path) -> None:
    g = GlbBuilder()
    shroud = g.material("GPUShroud", (0.11, 0.14, 0.18, 1), metallic=0.62, roughness=0.34)
    metal = g.material("GPUMetal", (0.58, 0.62, 0.67, 1), metallic=0.88, roughness=0.24)
    fins = g.material("HeatsinkFins", (0.42, 0.46, 0.50, 1), metallic=0.82, roughness=0.32)
    gold = g.material("PCIeGold", (0.85, 0.68, 0.22, 1), metallic=0.92, roughness=0.2)
    pcb = g.material("PCB", (0.06, 0.14, 0.12, 1), metallic=0.2, roughness=0.65)
    blue_led = g.material("BlueStrip", (0.14, 0.45, 0.96, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.42, 0.94))
    green_led = g.material("GreenStrip", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.08, 0.58, 0.25))

    # Main triple-fan shroud & backplate
    g.add_box("Body", (0, 0.075, 0), (0.33, 0.052, 0.135), shroud)
    g.add_box("Backplate", (0, 0.104, 0), (0.328, 0.005, 0.132), metal)
    g.add_box("Heatsink", (0, 0.066, 0), (0.31, 0.03, 0.12), fins)
    g.add_box("PCB", (0, 0.096, -0.004), (0.30, 0.004, 0.12), pcb)
    g.add_box("PCIeTab", (-0.06, 0.096, -0.071), (0.11, 0.004, 0.016), gold)
    g.add_box("IOBracket", (-0.172, 0.076, -0.005), (0.014, 0.058, 0.148), metal)
    g.add_box("FrontAccent", (0, 0.076, 0.069), (0.28, 0.010, 0.004), blue_led)
    g.add_box("TopAccent", (0.08, 0.108, 0.042), (0.09, 0.004, 0.010), green_led)
    # 3 Cooling fans along bottom shroud
    for fx in (-0.105, 0.0, 0.105):
        g.add_cylinder(f"FanRing_{fx}", (fx, 0.048, 0), 0.044, 0.008, metal, segments=24)
        g.add_cylinder(f"FanHub_{fx}", (fx, 0.046, 0), 0.016, 0.010, shroud, segments=18)
    g.save_glb(path)


def build_monitor_24(path: Path) -> None:
    g = GlbBuilder()
    body = g.material("MonDark", (0.09, 0.12, 0.16, 1), metallic=0.45, roughness=0.38)
    stand = g.material("MonStand", (0.58, 0.62, 0.66, 1), metallic=0.82, roughness=0.26)
    screen = g.material("MonScreen", (0.06, 0.14, 0.28, 1), metallic=0.12, roughness=0.14, emissive=(0.05, 0.18, 0.40))
    accent = g.material("MonGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.08, 0.56, 0.24))

    g.add_box("BasePlate", (0, 0.008, 0.02), (0.24, 0.014, 0.18), stand)
    g.add_box("Neck", (0, 0.16, -0.045), (0.046, 0.30, 0.028), stand, rot_x=0.10)
    g.add_box("MountHub", (0, 0.26, -0.03), (0.11, 0.11, 0.024), body)
    g.add_box("BackShell", (0, 0.27, -0.012), (0.54, 0.315, 0.022), body)
    g.add_box("DisplayPanel", (0, 0.27, 0.001), (0.526, 0.300, 0.004), screen)
    g.add_box("ScreenAccent", (0, 0.27, 0.004), (0.26, 0.022, 0.002), accent)
    g.add_box("ChinLED", (0.22, 0.118, 0.002), (0.022, 0.004, 0.004), accent)
    g.save_glb(path)


def build_printer_ecotank(path: Path) -> None:
    g = GlbBuilder()
    body = g.material("PrinterBody", (0.11, 0.13, 0.17, 1), metallic=0.25, roughness=0.45)
    dark = g.material("PrinterDark", (0.06, 0.08, 0.10, 1), metallic=0.2, roughness=0.55)
    paper = g.material("PaperWhite", (0.96, 0.97, 0.98, 1), metallic=0.0, roughness=0.88)
    cyan = g.material("TankCyan", (0.08, 0.58, 0.88, 1), metallic=0.1, roughness=0.25)
    mag = g.material("TankMagenta", (0.86, 0.16, 0.48, 1), metallic=0.1, roughness=0.25)
    yel = g.material("TankYellow", (0.95, 0.78, 0.12, 1), metallic=0.1, roughness=0.25)
    led = g.material("PowerGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.74, 0.32))

    g.add_box("MainBody", (0, 0.085, 0), (0.37, 0.17, 0.31), body)
    g.add_box("ScannerLid", (0, 0.178, -0.005), (0.372, 0.026, 0.312), dark)
    g.add_box("ControlPanel", (0.0, 0.145, 0.162), (0.21, 0.055, 0.024), dark, rot_x=-0.38)
    g.add_box("StatusLED", (0.075, 0.148, 0.176), (0.014, 0.008, 0.006), led)
    g.add_box("OutputTray", (0, 0.052, 0.175), (0.22, 0.012, 0.11), dark)
    g.add_box("PaperOut", (0, 0.062, 0.18), (0.19, 0.010, 0.10), paper)
    g.add_box("RearPaperFeed", (0, 0.23, -0.135), (0.22, 0.12, 0.015), dark, rot_x=-0.22)
    g.add_box("PaperIn", (0, 0.24, -0.122), (0.195, 0.11, 0.010), paper, rot_x=-0.22)
    # Integrated right-front EcoTank windows
    g.add_box("TankHousing", (0.145, 0.068, 0.158), (0.088, 0.095, 0.024), dark)
    g.add_box("TankK", (0.115, 0.068, 0.171), (0.013, 0.065, 0.004), body)
    g.add_box("TankC", (0.135, 0.068, 0.171), (0.013, 0.065, 0.004), cyan)
    g.add_box("TankM", (0.155, 0.068, 0.171), (0.013, 0.065, 0.004), mag)
    g.add_box("TankY", (0.175, 0.068, 0.171), (0.013, 0.065, 0.004), yel)
    g.save_glb(path)


def build_printer_laser(path: Path) -> None:
    g = GlbBuilder()
    shell = g.material("LaserShell", (0.22, 0.25, 0.29, 1), metallic=0.22, roughness=0.45)
    trim = g.material("LaserDark", (0.09, 0.11, 0.14, 1), metallic=0.2, roughness=0.52)
    paper = g.material("Paper", (0.96, 0.97, 0.98, 1), metallic=0.0, roughness=0.88)
    led = g.material("ReadyGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.75, 0.34))

    g.add_box("Chassis", (0, 0.095, 0), (0.36, 0.19, 0.27), shell)
    g.add_box("TopRecess", (0, 0.193, -0.01), (0.25, 0.014, 0.18), trim)
    g.add_box("PaperStack", (0, 0.038, 0.145), (0.21, 0.035, 0.14), paper)
    g.add_box("InputTray", (0, 0.014, 0.145), (0.24, 0.016, 0.16), trim)
    g.add_box("BtnStrip", (-0.08, 0.194, 0.105), (0.10, 0.012, 0.036), trim)
    g.add_box("ReadyLED", (-0.115, 0.201, 0.105), (0.012, 0.005, 0.012), led)
    g.save_glb(path)


def build_toner_cartridge(path: Path) -> None:
    g = GlbBuilder()
    body = g.material("CartridgeDark", (0.09, 0.11, 0.14, 1), metallic=0.35, roughness=0.45)
    drum = g.material("OPCDrumCyan", (0.08, 0.56, 0.68, 1), metallic=0.82, roughness=0.16)
    gear = g.material("GearWhite", (0.85, 0.87, 0.89, 1), metallic=0.15, roughness=0.55)
    cap = g.material("AccentCap", (0.14, 0.45, 0.96, 1), metallic=0.15, roughness=0.35)

    g.add_box("Hopper", (0, 0.052, -0.025), (0.31, 0.068, 0.088), body)
    g.add_box("TopHandle", (0, 0.092, -0.02), (0.14, 0.016, 0.032), body)
    g.add_cylinder("OPCDrum", (0, 0.044, 0.036), 0.022, 0.295, drum, axis="x", segments=28)
    g.add_cylinder("LeftEnd", (-0.158, 0.05, 0.0), 0.042, 0.024, body, axis="x", segments=20)
    g.add_cylinder("RightEnd", (0.158, 0.05, 0.0), 0.042, 0.024, cap, axis="x", segments=20)
    g.add_cylinder("Gear1", (-0.174, 0.044, 0.036), 0.024, 0.012, gear, axis="x", segments=16)
    g.add_cylinder("Gear2", (-0.174, 0.062, -0.022), 0.018, 0.012, gear, axis="x", segments=14)
    g.save_glb(path)


def build_ink_bottles(path: Path) -> None:
    g = GlbBuilder()
    plinth = g.material("Plinth", (0.90, 0.93, 0.91, 1), metallic=0.05, roughness=0.6)
    colors = [
        ("Cyan", (0.06, 0.62, 0.92, 1)),
        ("Magenta", (0.86, 0.14, 0.50, 1)),
        ("Yellow", (0.95, 0.78, 0.10, 1)),
        ("Black", (0.09, 0.11, 0.13, 1)),
    ]
    g.add_box("Base", (0, 0.01, 0), (0.38, 0.02, 0.14), plinth)
    for i, (cname, rgba) in enumerate(colors):
        x = -0.125 + i * 0.083
        mat = g.material(f"Ink_{cname}", rgba, metallic=0.1, roughness=0.22)
        g.add_cylinder(f"Bottle_{cname}", (x, 0.085, 0), 0.031, 0.13, mat, segments=22)
        g.add_cylinder(f"Shoulder_{cname}", (x, 0.16, 0), 0.031, 0.024, mat, radius_top=0.017, segments=22)
        g.add_cylinder(f"Cap_{cname}", (x, 0.185, 0), 0.018, 0.028, mat, segments=20)
        g.add_cylinder(f"Tip_{cname}", (x, 0.21, 0), 0.010, 0.024, mat, radius_top=0.004, segments=16)
    g.save_glb(path)


def build_usb_hub_ssd(path: Path) -> None:
    g = GlbBuilder()
    alum = g.material("AlumHub", (0.62, 0.65, 0.69, 1), metallic=0.86, roughness=0.26)
    dark = g.material("SSDCase", (0.10, 0.12, 0.15, 1), metallic=0.58, roughness=0.38)
    port = g.material("PortBlue", (0.14, 0.45, 0.96, 1), metallic=0.3, roughness=0.3)
    led = g.material("LEDGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.78, 0.34))

    g.add_box("USBHubBody", (-0.06, 0.018, 0.04), (0.13, 0.022, 0.056), alum)
    for px in (-0.10, -0.07, -0.04, -0.01):
        g.add_box(f"Port_{px}", (px, 0.018, 0.069), (0.016, 0.009, 0.004), port)
    g.add_cylinder("Cable", (-0.15, 0.016, 0.04), 0.004, 0.06, dark, axis="x", segments=12)
    g.add_box("USBPlug", (-0.188, 0.016, 0.04), (0.024, 0.010, 0.014), alum)

    g.add_box("SSDEnclosure", (0.065, 0.016, -0.045), (0.13, 0.020, 0.054), dark)
    for rx in (-0.04, -0.02, 0.0, 0.02, 0.04):
        g.add_box(f"Rib_{rx}", (0.065 + rx, 0.028, -0.045), (0.007, 0.005, 0.046), alum)
    g.add_box("SSDLED", (0.12, 0.016, -0.017), (0.012, 0.005, 0.004), led)
    g.save_glb(path)


def build_wifi_router(path: Path) -> None:
    g = GlbBuilder()
    body = g.material("RouterNavy", (0.09, 0.13, 0.20, 1), metallic=0.35, roughness=0.40)
    ant = g.material("AntennaMat", (0.12, 0.15, 0.20, 1), metallic=0.25, roughness=0.52)
    blue_led = g.material("NetBlue", (0.14, 0.45, 0.96, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.46, 0.95))
    green_led = g.material("NetGreen", (0.09, 0.64, 0.29, 1), metallic=0.1, roughness=0.2, emissive=(0.12, 0.72, 0.30))

    g.add_box("Body", (0, 0.026, 0), (0.28, 0.036, 0.17), body)
    g.add_box("TopVent", (0, 0.046, -0.01), (0.24, 0.006, 0.12), ant)
    for lx in (-0.06, -0.03, 0.0, 0.03, 0.06):
        mat = blue_led if lx <= 0 else green_led
        g.add_box(f"LED_{lx}", (lx, 0.026, 0.087), (0.014, 0.005, 0.004), mat)
    # 4 Dual-band antennas along rear edge
    for ax in (-0.115, -0.04, 0.04, 0.115):
        g.add_cylinder(f"AntBase_{ax}", (ax, 0.032, -0.092), 0.010, 0.028, ant, segments=14)
        g.add_box(f"AntBlade_{ax}", (ax, 0.135, -0.098), (0.014, 0.20, 0.008), ant)
    g.save_glb(path)


def main() -> int:
    build_store_showroom(OUT_DIR / "mark-make-store.glb")
    build_gaming_laptop(OUT_DIR / "gaming-laptop.glb")
    build_business_laptop(OUT_DIR / "business-laptop.glb")
    build_desktop_pc(OUT_DIR / "desktop-pc.glb")
    build_rtx_gpu(OUT_DIR / "rtx-gpu.glb")
    build_monitor_24(OUT_DIR / "monitor-24.glb")
    build_printer_ecotank(OUT_DIR / "printer-ecotank.glb")
    build_printer_laser(OUT_DIR / "printer-laser.glb")
    build_toner_cartridge(OUT_DIR / "toner-cartridge.glb")
    build_ink_bottles(OUT_DIR / "ink-bottles.glb")
    build_mechanical_keyboard(OUT_DIR / "mechanical-keyboard.glb")
    build_gaming_mouse(OUT_DIR / "gaming-mouse.glb")
    build_cctv_camera(OUT_DIR / "cctv-camera.glb")
    build_usb_hub_ssd(OUT_DIR / "usb-hub-ssd.glb")
    build_wifi_router(OUT_DIR / "wifi-router.glb")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
