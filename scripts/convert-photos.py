#!/usr/bin/env python3
"""병원 촬영 원본(~/Desktop/pureun-photos, 4500×3000 JPG)을 웹용 webp 로 변환해 public/images/photo/ 에 넣는다.

  python3 scripts/convert-photos.py [원본 폴더]

- {이름}.webp      : 긴 변 1600px (Placeholder 의 srcset 1600w)
- {이름}-800.webp  : 긴 변 800px  (srcset 800w, 모바일·작은 칸)
라벨 → 사진 연결은 lib/photos.ts. 원본은 저장소에 넣지 않는다 (306MB).
"""
import os
import sys
import unicodedata

from PIL import Image, ImageOps

SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/Desktop/pureun-photos")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "images", "photo")

# 원장 폴더명(한글) → 사이트 slug (lib/doctors.ts)
DOCTOR_SLUG = {
    "유태영": "yoo-tae-young",
    "김한규": "kim-han-gyu",
    "윤상원": "yoon-sang-won",
    "차동민": "cha-dong-min",
    "강행구": "kang-haeng-ku",
    "박영명": "park-young-myoung",
    "은준수": "eun-jun-soo",
    "정현진": "jeong-hyun-jin",
}

# 출력 이름 → 원본 파일 번호 (JJPREYE_###). 고른 기준은 lib/photos.ts 주석 참고
PICKS = {
    # 외관·공간·단체
    "exterior-autumn": "061",
    "exterior-sign": "062",
    "exterior-front": "063",
    "team-sofa": "059",
    "team-desk": "060",
    "room-visiontest": "057",
    "device-autoref": "058",
    "or-wide-1": "027",
    "or-wide-2": "039",
    # 검안·상담
    "exam-01": "035",
    "exam-02": "038",
    "consult-01": "036",
    "consult-02": "037",
    # 원장별 진료·수술 장면
    "doctor-kang-haeng-ku-clinic": "012",
    "doctor-kang-haeng-ku-surgery": "028",
    "doctor-kim-han-gyu-clinic": "026",
    "doctor-kim-han-gyu-clinic-2": "024",
    "doctor-kim-han-gyu-surgery": "041",
    "doctor-park-young-myoung-clinic": "054",
    "doctor-park-young-myoung-consult": "056",
    "doctor-park-young-myoung-surgery": "052",
    "doctor-yoo-tae-young-clinic": "017",
    "doctor-yoo-tae-young-consult": "015",
    "doctor-yoo-tae-young-surgery": "044",
    "doctor-yoon-sang-won-clinic": "011",
    "doctor-yoon-sang-won-clinic-2": "010",
    "doctor-yoon-sang-won-surgery": "047",
    "doctor-eun-jun-soo-clinic": "018",
    "doctor-eun-jun-soo-clinic-2": "020",
    "doctor-eun-jun-soo-surgery": "031",
    "doctor-cha-dong-min-clinic": "021",
    "doctor-cha-dong-min-clinic-2": "034",
    "doctor-cha-dong-min-clinic-3": "023",
    "doctor-cha-dong-min-surgery": "049",
    "doctor-cha-dong-min-surgery-2": "048",
}


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def save(im: Image.Image, name: str) -> None:
    im = ImageOps.exif_transpose(im).convert("RGB")
    for suffix, box, q in (("", 1600, 82), ("-800", 800, 80)):
        t = im.copy()
        t.thumbnail((box, box), Image.LANCZOS)
        t.save(os.path.join(OUT, f"{name}{suffix}.webp"), "WEBP", quality=q, method=6)


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    by_num: dict[str, str] = {}
    profiles: dict[str, str] = {}
    for root, _dirs, files in os.walk(SRC):
        for f in files:
            p = os.path.join(root, f)
            fn = nfc(f)
            if fn.startswith("JJPREYE_") and fn.endswith(".jpg"):
                by_num[fn[8:11]] = p
            elif fn.endswith("원장님.jpg"):
                slug = DOCTOR_SLUG.get(fn[:-len("원장님.jpg")])
                if slug:
                    profiles[slug] = p

    missing = [n for n, num in PICKS.items() if num not in by_num]
    if missing:
        sys.exit(f"원본을 못 찾음: {missing}")

    for name, num in PICKS.items():
        with Image.open(by_num[num]) as im:
            save(im, name)
        print("ok", name)
    for slug, p in sorted(profiles.items()):
        with Image.open(p) as im:
            save(im, f"doctor-{slug}")
        print("ok", f"doctor-{slug}")
    print(f"{len(PICKS) + len(profiles)}장 → {os.path.relpath(OUT)}")


if __name__ == "__main__":
    main()
