#!/usr/bin/env python3
"""
Builds small WebP variants (640w / 960w) of every catalog image and uploads
them to the Supabase Storage bucket next to the originals:

    variants/640/<name>.webp
    variants/960/<name>.webp

The site picks them up automatically through lib/images.ts imgVariant().
The small versions are what the collages, cards and the canvas marquee draw,
so phones no longer download multi-megapixel originals for a 300px thumbnail.

Usage (needs .env.local with the Supabase vars):
    python3 scripts/make-variants.py
"""
import base64
import io
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZES = [(640, 82), (960, 82)]


def load_env() -> dict:
    env = {}
    for line in (ROOT / ".env.local").read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip()
    return env


def upload(url: str, key: str, bucket: str, path: str, data: bytes) -> None:
    req = urllib.request.Request(
        f"{url}/storage/v1/object/{bucket}/{path}",
        data=data,
        method="PUT",
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "image/webp",
            "x-upsert": "true",
            "cache-control": "max-age=31536000",
        },
    )
    with urllib.request.urlopen(req, timeout=60) as res:
        if res.status not in (200, 201):
            raise RuntimeError(f"upload failed {path}: {res.status}")


def main() -> None:
    env = load_env()
    url = env["NEXT_PUBLIC_SUPABASE_URL"]
    key = env["SUPABASE_SERVICE_ROLE_KEY"]
    bucket = env.get("NEXT_PUBLIC_SUPABASE_BUCKET", "images")
    catalog = json.loads((ROOT / "data" / "images.json").read_text())
    src_root = ROOT / "public" / "Images"

    done = 0
    for entry in catalog:
        name = entry["file"]
        src = src_root / name
        if not src.exists():
            print("missing locally:", name, file=sys.stderr)
            continue
        stem = os.path.splitext(name)[0]
        with Image.open(src) as im:
            im = im.convert("RGB")
            for width, quality in SIZES:
                if im.width <= width:
                    variant = im
                else:
                    h = round(im.height * width / im.width)
                    variant = im.resize((width, h), Image.LANCZOS)
                buf = io.BytesIO()
                variant.save(buf, "WEBP", quality=quality, method=4)
                upload(url, key, bucket, f"variants/{width}/{stem}.webp", buf.getvalue())
        done += 1
        if done % 40 == 0:
            print(f"{done}/{len(catalog)} variants uploaded", flush=True)
    print(f"done: variants for {done} images")


if __name__ == "__main__":
    main()
