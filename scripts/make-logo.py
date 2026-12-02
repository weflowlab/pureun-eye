#!/usr/bin/env python3
"""새 로고(2026-12-01 수령, ~/Desktop/푸른안과_로고 원본 파일) 에서 사이트용 로고·파비콘·공유 이미지를 만든다.

  python3 scripts/make-logo.py [로고 원본 폴더]

원본 png/3x: Asset 7 = 컬러 가로형, Asset 5 = 흰색 가로형, Asset 3 = 검정 가로형 (모두 1911×592 투명 배경)
- public/images/logo/logo.webp(.png) : 컬러 가로형 (헤더·푸터·관리자)
- public/images/logo/logo-white.webp  : 흰색 가로형 (웹블로그 남색 헤더)
- public/images/logo/symbol.png       : 원형 심볼만 (퀵메뉴 등)
- app/favicon.ico, app/icon.png, app/apple-icon.png : 원형 심볼
- public/og.png : 1200×630 공유 이미지 (흰 바탕 + 컬러 로고)
"""
import os
import sys

from PIL import Image

SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/Desktop/푸른안과_로고 원본 파일")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LOGO_DIR = os.path.join(ROOT, "public", "images", "logo")
APP_DIR = os.path.join(ROOT, "app")


def asset(n: int) -> Image.Image:
    return Image.open(os.path.join(SRC, "png", "3x", f"Asset {n}@3x.png")).convert("RGBA")


def trim(im: Image.Image) -> Image.Image:
    return im.crop(im.split()[3].getbbox())


def fit_height(im: Image.Image, h: int) -> Image.Image:
    w = round(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS)


def symbol(im: Image.Image) -> Image.Image:
    """왼쪽 원형 심볼만: 원 오른쪽 끝(알파가 비는 첫 세로줄) 까지 자른다"""
    alpha = im.split()[3]
    w, h = im.size
    cut = w
    for x in range(int(h * 0.8), w):
        if alpha.crop((x, 0, x + 1, h)).getbbox() is None:
            cut = x
            break
    sym = trim(im.crop((0, 0, cut, h)))
    # 정사각 캔버스 가운데에
    side = max(sym.size)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(sym, ((side - sym.width) // 2, (side - sym.height) // 2), sym)
    return canvas


def on_white(im: Image.Image, pad: float = 0.0) -> Image.Image:
    side = round(im.width * (1 + pad * 2))
    bg = Image.new("RGBA", (side, side), (255, 255, 255, 255))
    bg.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
    return bg


def main() -> None:
    os.makedirs(LOGO_DIR, exist_ok=True)
    color, white = trim(asset(7)), trim(asset(5))

    # 가로형 로고: 표시 높이 60px 기준 4배(240px) 로 충분히 선명하게
    logo = fit_height(color, 240)
    logo.save(os.path.join(LOGO_DIR, "logo.webp"), "WEBP", quality=92, method=6)
    logo.save(os.path.join(LOGO_DIR, "logo.png"), "PNG", optimize=True)
    fit_height(white, 240).save(os.path.join(LOGO_DIR, "logo-white.webp"), "WEBP", quality=92, method=6)
    print("logo", logo.size)

    # 심볼 (파비콘·앱 아이콘)
    sym = symbol(color)
    sym.resize((512, 512), Image.LANCZOS).save(os.path.join(APP_DIR, "icon.png"), "PNG", optimize=True)
    sym.resize((256, 256), Image.LANCZOS).save(os.path.join(LOGO_DIR, "symbol.png"), "PNG", optimize=True)
    on_white(sym, 0.08).resize((180, 180), Image.LANCZOS).convert("RGB").save(os.path.join(APP_DIR, "apple-icon.png"), "PNG", optimize=True)
    sym.resize((64, 64), Image.LANCZOS).save(os.path.join(APP_DIR, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print("symbol", sym.size)

    # 공유(OG) 이미지
    og = Image.new("RGBA", (1200, 630), (255, 255, 255, 255))
    mark = color.resize((760, round(color.height * 760 / color.width)), Image.LANCZOS)
    og.paste(mark, ((1200 - mark.width) // 2, (630 - mark.height) // 2), mark)
    og.convert("RGB").save(os.path.join(ROOT, "public", "og.png"), "PNG", optimize=True)
    print("og 1200x630")


if __name__ == "__main__":
    main()
