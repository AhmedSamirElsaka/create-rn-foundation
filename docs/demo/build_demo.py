#!/usr/bin/env python3
"""Build create-rn-foundation demo video frames and assemble with ffmpeg."""

from __future__ import annotations

import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
FRAMES = ROOT / "frames"
OUT_DIR = ROOT
W, H = 1920, 1080
BG = (7, 17, 31)
CARD = (16, 28, 44)
PRIMARY = (0, 91, 180)
PRIMARY_SOFT = (215, 233, 255)
TEXT = (249, 249, 255)
MUTED = (154, 167, 182)
ACCENT = (122, 184, 255)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
        "/System/Library/Fonts/SFNS.ttf",
    ]
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def new_slide() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    # subtle top accent bar
    draw.rectangle((0, 0, W, 8), fill=PRIMARY)
    return img, draw


def center_text(
    draw: ImageDraw.ImageDraw,
    text: str,
    y: int,
    fnt: ImageFont.ImageFont,
    fill=TEXT,
) -> None:
    bbox = draw.textbbox((0, 0), text, font=fnt)
    tw = bbox[2] - bbox[0]
    draw.text(((W - tw) / 2, y), text, font=fnt, fill=fill)


def fit_phone(src: Path, max_h: int = 860) -> Image.Image:
    phone = Image.open(src).convert("RGBA")
    # crop bottom debugger banner if present (~90px on @3x can vary) — trim 4% bottom
    w, h = phone.size
    phone = phone.crop((0, 0, w, int(h * 0.88)))
    ratio = max_h / phone.size[1]
    size = (int(phone.size[0] * ratio), int(phone.size[1] * ratio))
    phone = phone.resize(size, Image.Resampling.LANCZOS)
    # rounded device frame
    frame_pad = 18
    frame = Image.new(
        "RGBA",
        (phone.size[0] + frame_pad * 2, phone.size[1] + frame_pad * 2),
        (0, 0, 0, 0),
    )
    mask = Image.new("L", phone.size, 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle((0, 0, phone.size[0], phone.size[1]), 48, fill=255)
    rounded = Image.new("RGBA", phone.size, (0, 0, 0, 0))
    rounded.paste(phone, (0, 0))
    rounded.putalpha(mask)
    frame_draw = ImageDraw.Draw(frame)
    frame_draw.rounded_rectangle(
        (0, 0, frame.size[0] - 1, frame.size[1] - 1),
        56,
        fill=(20, 32, 48, 255),
        outline=(40, 58, 82, 255),
        width=3,
    )
    frame.paste(rounded, (frame_pad, frame_pad), rounded)
    return frame


def paste_center(base: Image.Image, overlay: Image.Image, y: int | None = None) -> None:
    x = (W - overlay.size[0]) // 2
    yy = y if y is not None else (H - overlay.size[1]) // 2
    if overlay.mode == "RGBA":
        base.paste(overlay, (x, yy), overlay)
    else:
        base.paste(overlay, (x, yy))


def slide_title() -> Image.Image:
    img, draw = new_slide()
    center_text(draw, "create-rn-foundation", 320, font(72, True))
    center_text(
        draw,
        "Production-minded React Native scaffolding",
        420,
        font(36),
        MUTED,
    )
    center_text(draw, "TypeScript  ·  AR/EN RTL  ·  JSON themes  ·  AI rules", 500, font(28), ACCENT)
    center_text(draw, "by Ahmed Samir Elsaka", 920, font(24), MUTED)
    return img


def slide_command() -> Image.Image:
    img, draw = new_slide()
    center_text(draw, "One command to start", 140, font(48, True))
    box = (160, 320, W - 160, 620)
    draw.rounded_rectangle(box, 24, fill=CARD, outline=(40, 58, 82), width=2)
    cmd = "npx github:AhmedSamirElsaka/create-rn-foundation MyApp ~/work --lang ar"
    draw.text((220, 420), "$  " + cmd, font=font(28), fill=PRIMARY_SOFT)
    center_text(draw, "Fresh native RN + foundation overlay — not a fake product app", 720, font(28), MUTED)
    return img


def slide_features() -> Image.Image:
    img, draw = new_slide()
    center_text(draw, "What you get", 120, font(48, True))
    items = [
        ("Architecture", "Feature folders, shared UI, typed theme"),
        ("Navigation", "Root stack + Home/Settings nested tabs"),
        ("RTL / i18n", "Confirm → restart → apply language safely"),
        ("Theming", "Light/dark tokens from a JSON color scheme"),
        ("Native polish", "BootSplash, adaptive icons, allowRTL"),
        ("DX", "Tests, Cursor rules, CLAUDE.md"),
    ]
    cols = 2
    card_w, card_h = 780, 140
    start_x, start_y = 160, 240
    gap = 40
    for i, (title, body) in enumerate(items):
        col = i % cols
        row = i // cols
        x = start_x + col * (card_w + gap)
        y = start_y + row * (card_h + gap)
        draw.rounded_rectangle((x, y, x + card_w, y + card_h), 20, fill=CARD)
        draw.text((x + 28, y + 28), title, font=font(28, True), fill=ACCENT)
        draw.text((x + 28, y + 72), body, font=font(22), fill=MUTED)
    return img


def slide_phone(title: str, screenshot: Path, subtitle: str = "") -> Image.Image:
    img, draw = new_slide()
    center_text(draw, title, 60, font(44, True))
    if subtitle:
        center_text(draw, subtitle, 120, font(24), MUTED)
    phone = fit_phone(screenshot, max_h=820 if not subtitle else 780)
    paste_center(img, phone, y=160 if subtitle else 140)
    return img


def slide_end() -> Image.Image:
    img, draw = new_slide()
    center_text(draw, "Start building features — not infrastructure", 360, font(44, True))
    center_text(
        draw,
        "github.com/AhmedSamirElsaka/create-rn-foundation",
        460,
        font(32),
        ACCENT,
    )
    center_text(draw, "MIT  ·  v1.0.0", 560, font(26), MUTED)
    return img


def write_sequence(images: list[tuple[Image.Image, float]], prefix: str) -> list[Path]:
    paths: list[Path] = []
    FRAMES.mkdir(parents=True, exist_ok=True)
    for index, (image, _duration) in enumerate(images):
        path = FRAMES / f"{prefix}-{index:02d}.png"
        image.save(path, "PNG")
        paths.append(path)
    return paths


def build_video() -> None:
    onboarding = FRAMES / "02-onboarding.png"
    home = FRAMES / "03-home-ready.png"
    android = FRAMES / "10-android-ui.png"
    settings = FRAMES / "11-settings.png"
    alert = FRAMES / "12-language-alert.png"

    slides: list[tuple[Image.Image, float]] = [
        (slide_title(), 3.0),
        (slide_command(), 4.0),
        (slide_features(), 5.0),
    ]
    if onboarding.exists():
        slides.append(
            (
                slide_phone("Onboarding + language switcher", onboarding, "Arabic & English from day one"),
                3.5,
            )
        )
    if home.exists():
        slides.append(
            (
                slide_phone("Ready shell", home, "Home / Settings tabs — replace with your product"),
                3.5,
            )
        )
    if android.exists() and android.stat().st_size > 80000:
        slides.append((slide_phone("Android too", android), 3.0))
    if settings.exists():
        slides.append((slide_phone("Settings", settings, "Language & appearance"), 3.0))
    if alert.exists():
        slides.append(
            (
                slide_phone("Safe language change", alert, "Confirm → restart → apply after relaunch"),
                3.5,
            )
        )
    slides.append((slide_end(), 4.0))

    # concat demuxer with durations
    list_file = OUT_DIR / "concat.txt"
    frame_paths = write_sequence(slides, "slide")
    with list_file.open("w", encoding="utf-8") as handle:
        for path, (_, duration) in zip(frame_paths, slides):
            handle.write(f"file '{path}'\n")
            handle.write(f"duration {duration}\n")
        # last frame needs to be repeated for concat demuxer
        handle.write(f"file '{frame_paths[-1]}'\n")

    mp4 = OUT_DIR / "create-rn-foundation-demo.mp4"
    gif = OUT_DIR / "create-rn-foundation-demo.gif"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-vf",
            "fps=30,format=yuv420p",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-preset",
            "medium",
            "-movflags",
            "+faststart",
            str(mp4),
        ],
        check=True,
    )
    # lighter gif for README
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(mp4),
            "-vf",
            "fps=10,scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
            "-loop",
            "0",
            str(gif),
        ],
        check=True,
    )
    print(f"Wrote {mp4}")
    print(f"Wrote {gif}")


if __name__ == "__main__":
    build_video()
