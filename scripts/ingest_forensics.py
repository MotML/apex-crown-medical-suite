#!/usr/bin/env python3
"""
APEX CROWN v62.0 PLATINUM -- Forensic Slide, Balanced Plate & Audio Normalizer
Supports:
  - PDF (.pdf via PyMuPDF / fitz)
  - PowerPoint (.pptx via python-pptx)
  - Word (.docx via python-docx)
  - Audio (.mp3, .m4a, .wav, .ogg, .aac, .opus via ffprobe + ffmpeg 48kbps mono AAC < 25 MB)
  - --seed-demo: renders crisp high-resolution medical calibration plates (960x540, AR=1.78 <= 2.45)
"""

from __future__ import annotations

import argparse
import io
import json
import os
import subprocess
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SLIDES_DIR = ROOT / "public" / "slides"
AUDIO_DIR = ROOT / "public" / "audio"
FORENSICS_DIR = ROOT / "forensics"

MIN_W = 450
MIN_H = 300
MAX_AR = 2.45


def trim_whitespace_margins(img: Image.Image, pad: int = 18) -> Image.Image:
    rgb = img.convert("RGB")
    bg = Image.new("RGB", rgb.size, rgb.getpixel((0, 0)))
    diff = ImageChops.difference(rgb, bg)
    diff = ImageChops.add(diff, diff, 2.0, -18)
    bbox = diff.getbbox()
    if not bbox:
        return rgb
    x0 = max(0, bbox[0] - pad)
    y0 = max(0, bbox[1] - pad)
    x1 = min(rgb.width, bbox[2] + pad)
    y1 = min(rgb.height, bbox[3] + pad)
    cropped = rgb.crop((x0, y0, x1, y1))
    if cropped.width < 250 or cropped.height < 180:
        return rgb
    return cropped


def enforce_balanced_plate(images: list[Image.Image], bg_color=(15, 23, 42)) -> Image.Image:
    """
    Composes 1..N figures into a balanced plate guaranteed to satisfy:
    width >= 450px, height >= 300px, and Aspect Ratio (W / H) <= 2.45.
    """
    cleaned = [trim_whitespace_margins(im) for im in images if im.width >= 120 and im.height >= 120]
    if not cleaned:
        cleaned = [im.convert("RGB") for im in images]

    if len(cleaned) == 1:
        plate = cleaned[0]
    elif len(cleaned) == 2:
        # Check whether horizontal side-by-side exceeds AR 2.35; if so, stack vertically!
        target_h = 420
        resized = [
            im.resize((max(1, int(im.width * (target_h / im.height))), target_h), Image.Resampling.LANCZOS)
            for im in cleaned
        ]
        horiz_w = resized[0].width + resized[1].width + 36
        if horiz_w / (target_h + 24) <= 2.30:
            plate = Image.new("RGB", (horiz_w, target_h + 24), bg_color)
            plate.paste(resized[0], (12, 12))
            plate.paste(resized[1], (24 + resized[0].width, 12))
        else:
            target_w = 760
            v_resized = [
                im.resize((target_w, max(1, int(im.height * (target_w / im.width)))), Image.Resampling.LANCZOS)
                for im in cleaned
            ]
            total_h = v_resized[0].height + v_resized[1].height + 36
            plate = Image.new("RGB", (target_w + 24, total_h), bg_color)
            plate.paste(v_resized[0], (12, 12))
            plate.paste(v_resized[1], (12, 24 + v_resized[0].height))
    else:
        # 2x2 or 2+1 balanced grid
        cell_w, cell_h = 440, 280
        cols = 2
        rows = (len(cleaned[:4]) + 1) // 2
        plate = Image.new("RGB", (cols * cell_w + 36, rows * cell_h + 36), bg_color)
        for idx, im in enumerate(cleaned[:4]):
            fitted = ImageOps.contain(im, (cell_w - 12, cell_h - 12), Image.Resampling.LANCZOS)
            r, c = divmod(idx, 2)
            ox = 12 + c * (cell_w + 12) + (cell_w - fitted.width) // 2
            oy = 12 + r * (cell_h + 12) + (cell_h - fitted.height) // 2
            plate.paste(fitted, (ox, oy))

    # Guarantee minimum dimensions and AR <= 2.45
    w, h = plate.size
    if w / max(1, h) > MAX_AR:
        new_h = int(w / 2.15)
        padded = Image.new("RGB", (w, new_h), bg_color)
        padded.paste(plate, (0, (new_h - h) // 2))
        plate = padded
        w, h = plate.size

    if w < MIN_W or h < MIN_H:
        scale = max(MIN_W / max(1, w), MIN_H / max(1, h), 1.0)
        plate = plate.resize((int(w * scale) + 4, int(h * scale) + 4), Image.Resampling.LANCZOS)
        # Re-verify AR after scaling
        w, h = plate.size
        if w / max(1, h) > MAX_AR:
            new_h = int(w / 2.2)
            padded = Image.new("RGB", (w, new_h), bg_color)
            padded.paste(plate, (0, (new_h - h) // 2))
            plate = padded

    return plate


def ingest_pdf(pdf_path: Path, lec_id: str) -> dict[str, Any]:
    import fitz  # PyMuPDF

    SLIDES_DIR.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(str(pdf_path))
    slides_meta = []

    for idx, page in enumerate(doc):
        s_num = idx + 1
        text = page.get_text("text").strip()
        img_list = page.get_images(full=True)
        extracted_imgs: list[Image.Image] = []

        for img_info in img_list:
            xref = img_info[0]
            base = doc.extract_image(xref)
            pil_im = Image.open(io.BytesIO(base["image"])).convert("RGB")
            # Ignore tiny icons/logos < 130px
            if pil_im.width >= 130 and pil_im.height >= 130:
                extracted_imgs.append(pil_im)

        saved_jpg = None
        fallback_full = False
        if extracted_imgs:
            if all(im.width < 250 or im.height < 200 for im in extracted_imgs):
                pix = page.get_pixmap(dpi=160)
                plate = enforce_balanced_plate([Image.open(io.BytesIO(pix.tobytes("png")))])
                fallback_full = True
            else:
                plate = enforce_balanced_plate(extracted_imgs)
            out_name = f"{lec_id}_s{s_num:02d}.jpg"
            out_path = SLIDES_DIR / out_name
            plate.save(out_path, format="JPEG", quality=90, optimize=True)
            saved_jpg = f"/slides/{out_name}"

        slides_meta.append(
            {
                "slideNumber": s_num,
                "nonBlank": bool(text or extracted_imgs),
                "text": text,
                "embeddedImageCount": len(extracted_imgs),
                "savedPlate": saved_jpg,
                "fullSlideFallback": fallback_full,
            }
        )

    return {
        "sourceFile": pdf_path.name,
        "lectureId": lec_id,
        "totalSlides": len(doc),
        "slides": slides_meta,
    }


def ingest_pptx(pptx_path: Path, lec_id: str) -> dict[str, Any]:
    from pptx import Presentation
    from pptx.enum.shapes import MSO_SHAPE_TYPE

    SLIDES_DIR.mkdir(parents=True, exist_ok=True)
    prs = Presentation(str(pptx_path))
    slides_meta = []

    for idx, slide in enumerate(prs.slides):
        s_num = idx + 1
        texts: list[str] = []
        imgs: list[Image.Image] = []

        for shape in slide.shapes:
            if shape.has_text_frame:
                t = shape.text_frame.text.strip()
                if t:
                    texts.append(t)
            if shape.has_table:
                for row in shape.table.rows:
                    cells = [c.text.strip() for c in row.cells if c.text.strip()]
                    if cells:
                        texts.append(" | ".join(cells))
            if shape.shape_type == MSO_SHAPE_TYPE.PICTURE:
                pil_im = Image.open(io.BytesIO(shape.image.blob)).convert("RGB")
                if pil_im.width >= 130 and pil_im.height >= 130:
                    imgs.append(pil_im)

        notes_text = ""
        if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
            notes_text = slide.notes_slide.notes_text_frame.text.strip()

        saved_jpg = None
        if imgs:
            plate = enforce_balanced_plate(imgs)
            out_name = f"{lec_id}_s{s_num:02d}.jpg"
            plate.save(SLIDES_DIR / out_name, format="JPEG", quality=90, optimize=True)
            saved_jpg = f"/slides/{out_name}"

        joined = "\n".join(texts)
        slides_meta.append(
            {
                "slideNumber": s_num,
                "nonBlank": bool(joined or imgs or notes_text),
                "text": joined,
                "speakerNotes": notes_text,
                "embeddedImageCount": len(imgs),
                "savedPlate": saved_jpg,
            }
        )

    return {
        "sourceFile": pptx_path.name,
        "lectureId": lec_id,
        "totalSlides": len(prs.slides),
        "slides": slides_meta,
    }


def ingest_docx(docx_path: Path, lec_id: str) -> dict[str, Any]:
    import docx

    doc = docx.Document(str(docx_path))
    paras = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    tables = []
    for tbl in doc.tables:
        t_rows = []
        for r in tbl.rows:
            t_rows.append([c.text.strip() for c in r.cells])
        tables.append(t_rows)

    return {
        "sourceFile": docx_path.name,
        "lectureId": lec_id,
        "paragraphs": paras,
        "tables": tables,
    }


def ingest_audio(audio_path: Path, lec_id: str) -> dict[str, Any]:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    out_path = AUDIO_DIR / f"{lec_id}.m4a"

    # Normalize speech to mono 24 kHz 48 kbps AAC (< 21 MB/hr -> safe for Cloudflare Pages 25 MB limit)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(audio_path),
            "-vn",
            "-ac",
            "1",
            "-ar",
            "24000",
            "-c:a",
            "aac",
            "-b:a",
            "48k",
            str(out_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size",
            "-of",
            "json",
            str(out_path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    fmt = json.loads(probe.stdout)["format"]
    return {
        "sourceFile": audio_path.name,
        "lectureId": lec_id,
        "normalizedUrl": f"/audio/{lec_id}.m4a",
        "durationSec": round(float(fmt["duration"]), 2),
        "fileSizeBytes": int(fmt["size"]),
    }


def generate_calibration_demo_plates() -> None:
    """
    Renders two crisp, high-resolution medical diagram plates (960x540, AR=1.78 <= 2.45)
    for LEC-00 calibration verification.
    """
    SLIDES_DIR.mkdir(parents=True, exist_ok=True)
    ttf_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    ttf_reg = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    font_h = ImageFont.truetype(ttf_bold, 16) if os.path.exists(ttf_bold) else ImageFont.load_default()
    font = ImageFont.truetype(ttf_reg, 14) if os.path.exists(ttf_reg) else ImageFont.load_default()

    # Plate 1: lec00_s02.jpg -- Subocclusive White Platelet Plug vs Occlusive Red Fibrin Thrombus
    im1 = Image.new("RGB", (960, 540), (15, 23, 42))
    d1 = ImageDraw.Draw(im1)
    d1.rounded_rectangle((28, 24, 932, 84), radius=12, fill=(30, 41, 59), outline=(56, 189, 248), width=2)
    d1.text((46, 44), "SLIDE 2: CORONARY PLAQUE RUPTURE -- NSTEMI/UA WHITE PLUG vs. STEMI OCCLUSION", fill=(241, 245, 249), font=font_h)

    # Left panel: Subocclusive NSTEMI/UA
    d1.rounded_rectangle((36, 108, 464, 504), radius=16, fill=(23, 33, 52), outline=(245, 158, 11), width=2)
    d1.text((54, 126), "A. SUBOCCLUSIVE THROMBUS (UA / NSTEMI)", fill=(253, 224, 71), font=font_h)
    d1.ellipse((130, 175, 370, 415), fill=(127, 29, 29), outline=(248, 113, 113), width=6)
    d1.pieslice((138, 183, 362, 407), start=25, end=205, fill=(202, 138, 4))
    d1.ellipse((195, 245, 305, 335), fill=(226, 232, 240), outline=(148, 163, 184), width=2)
    d1.text((56, 438), "Residual Lumen Open -> Subendocardial ST Depr.", fill=(226, 232, 240), font=font)
    d1.text((56, 466), "GpIb + GpIIb/IIIa Plug | Fibrinolysis [!CI]", fill=(252, 165, 165), font=font)

    # Right panel: 100% Occlusive STEMI
    d1.rounded_rectangle((496, 108, 924, 504), radius=16, fill=(23, 33, 52), outline=(239, 68, 68), width=2)
    d1.text((514, 126), "B. 100% OCCLUSIVE FIBRIN MESH (STEMI)", fill=(252, 165, 165), font=font_h)
    d1.ellipse((590, 175, 830, 415), fill=(153, 27, 27), outline=(248, 113, 113), width=6)
    d1.pieslice((598, 183, 822, 407), start=30, end=200, fill=(202, 138, 4))
    d1.ellipse((620, 195, 800, 385), fill=(185, 28, 28), outline=(254, 202, 202), width=3)
    d1.text((516, 438), "Zero Distal Flow -> Transmural ST Elevation", fill=(226, 232, 240), font=font)
    d1.text((516, 466), "Primary PCI <= 90m (or Tenecteplase <= 30m)", fill=(134, 239, 172), font=font)

    im1.save(SLIDES_DIR / "lec00_s02.jpg", format="JPEG", quality=92, optimize=True)

    # Plate 2: lec00_s04.jpg -- 12-Lead Coronary Territory Map & V4R RV Infarction
    im2 = Image.new("RGB", (960, 540), (15, 23, 42))
    d2 = ImageDraw.Draw(im2)
    d2.rounded_rectangle((28, 24, 932, 84), radius=12, fill=(30, 41, 59), outline=(56, 189, 248), width=2)
    d2.text((46, 44), "SLIDE 4: CONTIGUOUS 12-LEAD ECG TERRITORY MAP & LEAD V4R PROTOCOL", fill=(241, 245, 249), font=font_h)

    boxes = [
        ((36, 112, 316, 496), (14, 165, 233), "ANTERIOR / SEPTAL", "Leads V1 - V4", "Culprit: LAD Artery", "Watch: LV Pump Shock"),
        ((340, 112, 620, 496), (20, 184, 166), "LATERAL LV WALL", "Leads I, aVL, V5 - V6", "Culprit: LCx Artery", "Reciprocal: Inf. ST Depr."),
        ((644, 112, 924, 496), (239, 68, 68), "INFERIOR + RV (V4R)", "Leads II, III, aVF + V4R", "Culprit: Proximal RCA", "STOP Nitrates! 0.9% NaCl"),
    ]
    for rect, col, title, leads, artery, pearl in boxes:
        d2.rounded_rectangle(rect, radius=16, fill=(23, 33, 52), outline=col, width=3)
        x0, y0, x1, _ = rect
        d2.text((x0 + 18, y0 + 22), title, fill=(248, 250, 252), font=font_h)
        d2.rounded_rectangle((x0 + 18, y0 + 62, x1 - 18, y0 + 112), radius=8, fill=(15, 23, 42), outline=col, width=1)
        d2.text((x0 + 28, y0 + 78), leads, fill=(125, 211, 252), font=font)
        pts = [
            (x0 + 30, y0 + 230),
            (x0 + 75, y0 + 230),
            (x0 + 92, y0 + 150),
            (x0 + 112, y0 + 178),
            (x0 + 165, y0 + 174),
            (x0 + 205, y0 + 230),
            (x1 - 30, y0 + 230),
        ]
        d2.line(pts, fill=(74, 222, 128), width=4)
        d2.text((x0 + 18, y0 + 285), artery, fill=(226, 232, 240), font=font)
        d2.text((x0 + 18, y0 + 325), pearl, fill=(253, 224, 71), font=font)

    im2.save(SLIDES_DIR / "lec00_s04.jpg", format="JPEG", quality=92, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="APEX CROWN v62.0 Forensic Extractor")
    parser.add_argument("files", nargs="*", help="Uploaded lecture/audio files to ingest")
    parser.add_argument("--lec-prefix", default="lec", help="Lecture ID prefix")
    parser.add_argument("--start-index", type=int, default=1, help="Starting lecture index")
    parser.add_argument("--seed-demo", action="store_true", help="Generate LEC-00 calibration plates")
    args = parser.parse_args()

    if args.seed_demo:
        generate_calibration_demo_plates()
        print("Generated calibration plates: public/slides/lec00_s02.jpg & lec00_s04.jpg")
        return

    FORENSICS_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, Any] = {"documents": [], "audio": []}
    lec_counter = args.start_index

    for raw_file in args.files:
        p = Path(raw_file).resolve()
        if not p.exists():
            raise FileNotFoundError(f"Missing input file: {p}")
        ext = p.suffix.lower()
        lec_id = f"{args.lec_prefix}{lec_counter:02d}"

        if ext == ".pdf":
            manifest["documents"].append(ingest_pdf(p, lec_id))
            lec_counter += 1
        elif ext == ".pptx":
            manifest["documents"].append(ingest_pptx(p, lec_id))
            lec_counter += 1
        elif ext == ".docx":
            manifest["documents"].append(ingest_docx(p, lec_id))
            lec_counter += 1
        elif ext in {".mp3", ".m4a", ".wav", ".ogg", ".aac", ".opus", ".flac"}:
            audio_lec_id = f"{args.lec_prefix}{max(1, lec_counter - 1):02d}"
            manifest["audio"].append(ingest_audio(p, audio_lec_id))

    out_manifest = FORENSICS_DIR / "manifest.json"
    out_manifest.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote forensic manifest -> {out_manifest}")


if __name__ == "__main__":
    main()
