#!/usr/bin/env python3
"""Snake Menia Premium — image conversion pass (V8.0 image repair).

Reads assets/snakes/manifest.json (written by scripts/download_snake_images.js)
and converts downloaded JPEG/PNG files to WebP where the licence permits
modification (imageModification != 'not-permitted'). No-derivatives (ND)
images are NEVER re-encoded, cropped, resized or EXIF-stripped: they stay
exactly as downloaded.

Pillow drops EXIF on save (no exif= argument is passed), so converted files
carry no camera/GPS metadata; the script asserts that with getexif() and
reports how many converted files were verified EXIF-free. For the single
iNaturalist species whose medium variant 403s (aquatic-coral-snake), the
downloaded large file is downscaled to 500px wide for the thumbnail tier.

Idempotent: a file already converted to WebP (manifest format == 'webp'
and the .webp exists) is skipped. Safe to re-run after the downloader.
Run: python3 scripts/convert_images.py
"""
import json
import os
import sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
MANIFEST = os.path.join(ROOT, "assets", "snakes", "manifest.json")

try:
    from PIL import Image
except ImportError:
    print("Pillow (PIL) is not installed — cannot convert images. Install it and re-run.")
    sys.exit(0)


def convert_one(src, dst, quality=82, lossless=False, max_width=None):
    with Image.open(src) as im:
        if max_width and im.width > max_width:
            h = round(im.height * max_width / im.width)
            im = im.resize((max_width, h), Image.LANCZOS)
        if im.mode in ("RGBA", "LA", "PA"):
            im = im.convert("RGBA")
        else:
            im = im.convert("RGB")
        im.save(dst, "WEBP", quality=quality, lossless=lossless, method=6)
    # Verify: re-open, confirm it decodes and carries no EXIF.
    with Image.open(dst) as check:
        check.load()
        exif = check.getexif()
        if exif:
            raise RuntimeError(f"EXIF present after conversion: {dst}")
        return check.size, os.path.getsize(dst)


def main():
    if not os.path.exists(MANIFEST):
        print("no manifest — run scripts/download_snake_images.js first")
        return
    with open(MANIFEST, encoding="utf-8") as f:
        manifest = json.load(f)

    converted = skipped_nd = skipped_done = failed = 0
    exif_verified = 0
    for slug, e in manifest.get("species", {}).items():
        if (e.get("modification") or "") == "not-permitted":
            skipped_nd += 1
            continue
        for tier in ("thumb", "detail"):
            rel = e.get(tier)
            if not rel:
                continue
            src = os.path.join(ROOT, rel)
            if rel.endswith(".webp"):
                skipped_done += 1
                continue
            if not os.path.exists(src):
                failed += 1
                print(f"MISSING {tier} file for {slug}: {rel}")
                continue
            dst = os.path.splitext(src)[0] + ".webp"
            if os.path.exists(dst):
                # A previous conversion exists but the manifest was not
                # updated (interrupted run): adopt it.
                e[tier] = os.path.splitext(rel)[0] + ".webp"
                e["format"] = "webp"
                skipped_done += 1
                continue
            try:
                lossless = src.lower().endswith(".png")
                max_width = 500 if (tier == "thumb" and e.get("needsDownscale")) else None
                (w, h), nbytes = convert_one(src, dst, lossless=lossless, max_width=max_width)
                os.remove(src)
                e[tier] = os.path.splitext(rel)[0] + ".webp"
                if tier == "thumb":
                    e["thumbBytes"] = nbytes
                    e["thumbWidth"] = w
                else:
                    e["detailBytes"] = nbytes
                    e["detailWidth"] = w
                e["format"] = "webp"
                e["needsDownscale"] = False
                exif_verified += 1
                converted += 1
            except Exception as exc:  # noqa: BLE001 - report and continue
                failed += 1
                print(f"FAILED {tier} {slug}: {exc}")
    manifest["convertedAt"] = __import__("datetime").datetime.now(
        __import__("datetime").timezone.utc).isoformat()
    tmp = MANIFEST + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=1)
    os.replace(tmp, MANIFEST)
    print(json.dumps({
        "converted": converted,
        "skipped_no_derivatives_species": skipped_nd,
        "skipped_already_webp": skipped_done,
        "failed": failed,
        "exif_verified_clean": exif_verified,
    }, indent=1))


if __name__ == "__main__":
    main()
