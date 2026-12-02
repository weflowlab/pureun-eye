#!/usr/bin/env python3
"""질환 페이지 시야 비교 이미지(public/images/vision)를 병원 외관 사진으로 만든다.

  python3 scripts/make-vision.py [원본 폴더]

기준 사진: 병원 촬영 외관(가을 은행나무, JJPREYE_061). 16:10(1200×750)으로 잘라 증상별 효과를 입힌다.
예전 판은 Pexels 도시 사진 기반이었고, 야간 운전 계열(glare · night-dim · night-normal)과 암슬러 격자는 그대로 둔다.
"""
import math
import os
import random
import sys
import unicodedata

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/Desktop/pureun-photos")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "images", "vision")
W, H = 1200, 750
random.seed(7)


def find_base() -> str:
    for root, _d, files in os.walk(SRC):
        for f in files:
            if unicodedata.normalize("NFC", f) == "JJPREYE_061.jpg":
                return os.path.join(root, f)
    sys.exit("원본 JJPREYE_061.jpg 를 찾지 못함")


def base_image() -> Image.Image:
    im = Image.open(find_base()).convert("RGB")
    w, h = im.size
    ch = int(w * 10 / 16)
    top = 0  # 맨 위 간판이 잘리지 않게 위쪽 끝부터
    return im.crop((0, top, w, top + ch)).resize((W, H), Image.LANCZOS)


def overlay(im: Image.Image, layer: Image.Image) -> Image.Image:
    return Image.alpha_composite(im.convert("RGBA"), layer).convert("RGB")


def soft_mask(draw_fn, blur: int) -> Image.Image:
    m = Image.new("L", (W, H), 0)
    draw_fn(ImageDraw.Draw(m))
    return m.filter(ImageFilter.GaussianBlur(blur))


def tint(im: Image.Image, color, amount: float) -> Image.Image:
    return Image.blend(im, Image.new("RGB", im.size, color), amount)


def double(im: Image.Image, dx=22, a=0.45) -> Image.Image:
    shifted = ImageChops.offset(im, dx, 0)
    return Image.blend(im, shifted, a)


def floaters(im: Image.Image) -> Image.Image:
    """비문증: 가늘고 반투명한 곡선 실(부드러운 S·고리 모양)이 화면 전체에 흩어져 떠 있고, 작은 점이 드문드문.
    예전(도시 사진) 판과 같은 느낌으로 — 진하거나 각지면 오히려 어색하다"""
    rnd = random.Random(11)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # 잘 보이는 하늘(위쪽 45%) 위주로 흩뿌리고, 아래쪽엔 몇 가닥만
    spots = [(0.18, 0.1), (0.4, 0.26), (0.62, 0.06), (0.82, 0.24), (0.5, 0.58)]
    for fx, fy in spots:
        x0, y0 = fx * W, fy * H
        length = rnd.uniform(60, 120)
        amp = rnd.uniform(6, 16)
        freq = rnd.uniform(1.2, 2.4)
        ang = rnd.uniform(-1.2, 1.2) + math.pi / 2  # 대체로 세로로 늘어진 실
        pts = []
        for i in range(60):
            t = i / 59
            along = t * length
            side = amp * math.sin(t * math.pi * freq)
            pts.append((x0 + along * math.cos(ang) - side * math.sin(ang), y0 + along * math.sin(ang) + side * math.cos(ang)))
        d.line(pts, fill=(40, 42, 48, 100), width=2, joint="curve")
    # 점: 동그란 원이 아니라 흐릿하고 모양이 불규칙한 얼룩 (작은 타원 여러 개를 겹쳐 따로 흐리게)
    dots = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    for _ in range(12):
        cx, cy = rnd.uniform(0.03, 0.97) * W, rnd.uniform(0.03, 0.5) * H
        for _k in range(rnd.randint(2, 4)):
            ox, oy = rnd.uniform(-4, 4), rnd.uniform(-3, 3)
            rx, ry = rnd.uniform(2, 5), rnd.uniform(1.5, 4)
            dd.ellipse((cx + ox - rx, cy + oy - ry, cx + ox + rx, cy + oy + ry), fill=(40, 42, 48, 95))
    layer = Image.alpha_composite(layer, dots.filter(ImageFilter.GaussianBlur(2.2)))
    return overlay(im, layer.filter(ImageFilter.GaussianBlur(0.7)))


def wavy(im: Image.Image) -> Image.Image:
    """가운데 영역만 세로 띠를 사인파로 흔들어 휘어 보이게 (변시증)"""
    warped = im.copy()
    strip = 4
    for x in range(0, W, strip):
        dy = int(18 * math.sin(x / 38))
        col = im.crop((x, 0, x + strip, H))
        warped.paste(col, (x, dy))
    mask = soft_mask(lambda d: d.ellipse((W * 0.28, H * 0.18, W * 0.72, H * 0.82), fill=255), 60)
    return Image.composite(warped, im, mask)


def make(base: Image.Image) -> dict:
    out = {"normal": base}
    out["blur"] = base.filter(ImageFilter.GaussianBlur(4))
    out["blur-strong"] = base.filter(ImageFilter.GaussianBlur(10))
    cat = ImageEnhance.Contrast(base.filter(ImageFilter.GaussianBlur(3.5))).enhance(0.6)
    out["cataract"] = tint(cat, (238, 228, 205), 0.38)
    gray = ImageOps.grayscale(base)
    out["yellow"] = Image.blend(base, ImageOps.colorize(gray, "#3a2a10", "#f3e2b0"), 0.85)
    out["low-contrast"] = tint(ImageEnhance.Contrast(base).enhance(0.45), (255, 255, 255), 0.22)
    out["color-contrast"] = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(base).enhance(0.2)).enhance(0.55)).enhance(1.08)
    out["double"] = double(base)
    out["double-blur"] = double(base).filter(ImageFilter.GaussianBlur(2.5))
    out["floaters"] = floaters(base)
    out["floaters-blur"] = floaters(base).filter(ImageFilter.GaussianBlur(2.5))

    # 커튼: 위·왼쪽부터 어둡게 가려짐 (망막박리)
    m = soft_mask(lambda d: d.polygon([(0, 0), (W * 0.85, 0), (W * 0.45, H * 0.55), (0, H * 0.75)], fill=235), 70)
    out["curtain"] = Image.composite(Image.new("RGB", (W, H), (12, 14, 20)), base, m)

    # 시야 일부 가림: 위쪽 절반이 흐릿하게 어두움 (혈관 폐쇄)
    grad = Image.linear_gradient("L").resize((W, H)).point(lambda v: max(0, 200 - int(v * 1.6)))
    out["occlusion"] = Image.composite(Image.new("RGB", (W, H), (20, 22, 28)), base.filter(ImageFilter.GaussianBlur(2)), grad)

    # 중심 암점 (황반변성)
    m = soft_mask(lambda d: d.ellipse((W * 0.36, H * 0.22, W * 0.64, H * 0.78), fill=225), 55)
    out["scotoma"] = Image.composite(Image.new("RGB", (W, H), (35, 32, 30)), base.filter(ImageFilter.GaussianBlur(6)), m)
    m = soft_mask(lambda d: d.ellipse((W * 0.34, H * 0.2, W * 0.66, H * 0.8), fill=255), 60)
    out["center-blur"] = Image.composite(base.filter(ImageFilter.GaussianBlur(9)), base, m)

    # 얼룩 (당뇨망막병증 출혈)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x, y, r in [(330, 240, 46), (520, 400, 34), (760, 210, 40), (880, 470, 52), (420, 560, 30), (640, 300, 26)]:
        d.ellipse((x - r, y - r, x + r, y + r), fill=(70, 36, 26, 235))
    out["blots"] = overlay(base, layer.filter(ImageFilter.GaussianBlur(18)))

    out["wavy"] = wavy(base)

    # 번쩍임 (광시증): 오른쪽 가장자리 밝은 호
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.arc((W * 0.55, -H * 0.2, W * 1.15, H * 1.2), 150, 210, fill=(255, 255, 255, 235), width=7)
    glow = layer.filter(ImageFilter.GaussianBlur(14))
    out["flash"] = overlay(overlay(ImageEnhance.Brightness(base).enhance(0.85), glow), layer.filter(ImageFilter.GaussianBlur(2)))

    # 렌즈 가장자리 (인공수정체 탈구): 시야를 가로지르는 얇은 호
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.arc((-W * 0.2, H * 0.35, W * 1.2, H * 1.9), 200, 340, fill=(255, 255, 255, 215), width=4)
    d.arc((-W * 0.15, H * 0.42, W * 1.15, H * 1.95), 205, 335, fill=(255, 255, 255, 110), width=2)
    out["lens-edge"] = overlay(base, layer.filter(ImageFilter.GaussianBlur(1)))
    return out


def main() -> None:
    base = base_image()
    for name, im in make(base).items():
        im.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=82, method=6)
        print("ok", name)


if __name__ == "__main__":
    main()
