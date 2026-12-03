# 안구 3D 설명 이미지 프롬프트 (2026-12-02)

병원 사진으로 채울 수 없는 자리(질환 설명 그림)를 AI 이미지로 만들 때 쓰는 프롬프트 모음.
만든 파일은 `public/images/photo/` 에 아래 **파일명**으로 저장하고 `lib/photos.ts` 에 라벨 규칙을 한 줄 추가하면 자리에 들어간다.
(1600px 가로, webp. 같은 이름 뒤에 `-800` 붙인 800px 변형도 함께 — `scripts/convert-photos.py` 방식 참고)

## 공통 스타일 (모든 프롬프트 앞에 붙이기)

```
Clean medical 3D render for an ophthalmology clinic website, photorealistic CGI, soft studio lighting,
plain white background with a subtle light-blue gradient, minimal and elegant, no text, no labels, no watermark,
centered composition with generous margins, color palette: natural eye tones with a navy-blue accent (#152c6b)
```

같은 묶음(예: 정상 / 질환 비교)은 **같은 카메라 각도·같은 눈 크기**로 뽑아야 나란히 놓았을 때 비교가 된다.
한 묶음은 한 세션에서 첫 장을 뽑고 "same eye, same angle, same lighting, only change: …" 로 이어서 뽑는 게 좋다.

## 비율

| 자리 | 비율 | 권장 크기 |
|---|---|---|
| 질환 페이지 정의 그림(figures), 스마일 수술 원리, 정상 눈의 단면 | 16:10 | 1600×1000 |
| 증상 카드 | 3:2 | 1500×1000 |
| 백내장 동공 확대 | 1:1 | 1200×1200 |

---

## 1. 눈 단면 (공통)

**파일명** `eye-cross-section.webp` — 라벨 `정상 눈의 단면 이미지`

```
Cross-section (sagittal cut) of a healthy human eye, showing cornea, iris, pupil, crystalline lens, vitreous, retina
and optic nerve, anatomically accurate, translucent glass-like cornea, soft orange-pink retina, side view at a 3/4 angle,
16:10
```

## 2. 스마일라식 수술 원리

**파일명** `smile-lenticule.webp` — 라벨 `스마일라식 수술 원리 이미지`

```
Extreme close-up 3D render of a human cornea during SMILE laser vision correction: a thin disc-shaped lenticule
being gently extracted through a tiny 2 mm side incision with fine forceps, cornea surface intact, no flap,
translucent blue-tinted cornea, macro medical illustration style, 16:10
```

## 3. 백내장 (`/cataract/about`)

**파일명** `lens-normal.webp` / `lens-cataract.webp` / `pupil-dilated.webp`
라벨 `정상 수정체` / `백내장 수정체` / `동공 확대`

```
Cross-section of a human eye focusing on the crystalline lens: perfectly clear, transparent lens, light rays passing
through and focusing sharply on the retina, 16:10
```
```
Same eye, same angle and lighting, only change: the crystalline lens is cloudy and yellowish-white (cataract),
light rays scattered and blurred before reaching the retina, 16:10
```
```
Front view of a human eye with a widely dilated pupil after mydriatic eye drops, large dark pupil, thin iris ring,
natural skin and eyelashes, soft clinical lighting, square 1:1
```

## 4. 인공수정체 탈구 (`/cataract/iol`)

**파일명** `iol-normal.webp` / `iol-dislocated.webp` — 라벨 `정상 위치의 인공수정체` / `탈구된 인공수정체`

```
Cross-section of a human eye after cataract surgery: a thin transparent artificial intraocular lens (IOL) with two
curved haptics sitting perfectly centered inside the capsular bag behind the iris, 16:10
```
```
Same eye, same angle and lighting, only change: the artificial intraocular lens has slipped downward and tilted,
dislocated out of the capsular bag toward the vitreous, 16:10
```

## 5. 비문증 (`/retina/floaters`)

**파일명** `vitreous-normal.webp` / `vitreous-liquefied.webp` / `pvd-weiss-ring.webp`
라벨 `정상 유리체` / `유리체 액화 · 혼탁` / `후유리체박리 · 바이스링`

```
Cross-section of a human eye showing a clear, uniform gel-like vitreous body filling the eye, attached smoothly to the
retina, 16:10
```
```
Same eye, same angle and lighting, only change: the vitreous gel is partially liquefied with small floating fibrous
clumps and strands (floaters) casting faint shadows toward the retina, 16:10
```
```
Same eye, same angle and lighting, only change: the back surface of the vitreous has peeled away from the retina
(posterior vitreous detachment) leaving a small ring-shaped opacity (Weiss ring) floating in front of the optic nerve, 16:10
```

## 6. 망막박리 (`/retina/detachment`)

**파일명** `rd-rhegmatogenous.webp` / `rd-tractional.webp` / `rd-exudative.webp`
라벨 `열공성 망막박리` / `견인성 망막박리` / `삼출성 망막박리`

```
Cross-section of a human eye showing rhegmatogenous retinal detachment: a small tear in the peripheral retina with
fluid passing through it and the retina lifting away from the back wall like loose wallpaper, 16:10
```
```
Same eye, same angle and lighting, only change: tractional retinal detachment — fibrous scar membranes on the vitreous
pulling the retina inward into a tent shape, no tear, 16:10
```
```
Same eye, same angle and lighting, only change: exudative retinal detachment — smooth dome-shaped retina lifted by
yellowish fluid accumulating underneath, no tear and no traction, 16:10
```

## 7. 망막혈관질환 (`/retina/vascular`) — 안저(망막 정면) 그림

**파일명** `fundus-normal.webp` / `fundus-arterial-occlusion.webp` / `fundus-venous-occlusion.webp`
라벨 `정상 망막 혈관` / `망막동맥폐쇄` / `망막정맥폐쇄`

```
Fundus view (looking straight at the retina through the pupil) of a healthy human eye: warm orange-red retina,
bright optic disc on one side, healthy branching arteries and veins, dark macula at the center, medical illustration
style, 16:10
```
```
Same fundus, same angle, only change: central retinal artery occlusion — retina pale and milky-white with a cherry-red
spot at the macula, arteries thin and narrowed, 16:10
```
```
Same fundus, same angle, only change: central retinal vein occlusion — veins swollen and tortuous, widespread
flame-shaped hemorrhages across the retina, swollen optic disc, 16:10
```

## 8. 당뇨망막병증 (`/retina/diabetic`) — 안저 그림

**파일명** `fundus-normal.webp` (7번과 같은 파일 재사용) / `fundus-npdr.webp` / `fundus-pdr.webp`
라벨 `정상 망막` / `비증식성 당뇨망막병증` / `증식성 당뇨망막병증`

```
Same healthy fundus as before, only change: non-proliferative diabetic retinopathy — scattered small dot and blot
hemorrhages, tiny microaneurysms and a few yellow hard exudates near the macula, 16:10
```
```
Same fundus, only change: proliferative diabetic retinopathy — abnormal fragile new blood vessels growing on the optic
disc and retina, a patch of vitreous hemorrhage, fibrous tissue, 16:10
```

## 9. 황반변성 (`/retina/macular`) — 안저 그림

**파일명** `macula-normal.webp` / `macula-dry.webp` / `macula-wet.webp`
라벨 `정상 황반` / `건성 황반변성` / `습성 황반변성`

```
Close-up fundus view centered on a healthy macula: smooth even orange-red retina with a slightly darker center (fovea),
fine healthy vessels around it, 16:10
```
```
Same macula, same angle, only change: dry age-related macular degeneration — many small yellow drusen deposits
scattered around the macula and patches of pale atrophy, 16:10
```
```
Same macula, same angle, only change: wet age-related macular degeneration — abnormal new vessels under the macula
with a grayish-green membrane, hemorrhage and swelling at the center, 16:10
```

## 10. 포도막염 (`/retina/uveitis`)

**파일명** `uveitis-anterior.webp` / `uveitis-intermediate.webp` / `uveitis-posterior.webp`
라벨 `앞포도막염` / `중간포도막염` / `뒤포도막염`
증상 카드: `symptom-eye-pain.webp` / `symptom-red-eye.webp` — 라벨 `눈 통증 이미지` / `충혈 이미지`

```
Cross-section of a human eye highlighting inflammation of the front uvea (iris and ciliary body) in a soft red glow,
rest of the eye normal, 16:10
```
```
Same eye, same angle and lighting, only change: the inflammation glow is in the middle part of the eye — the vitreous
near the ciliary body, with faint floating inflammatory cells, 16:10
```
```
Same eye, same angle and lighting, only change: the inflammation glow is at the back of the eye — the choroid and retina,
16:10
```
```
Close-up photo-style render of a person's eye area with eyes gently squinted and a hand pressed near the brow,
conveying eye pain, neutral soft lighting, no blood, 3:2
```
```
Close-up photo-style render of a human eye with a visibly red, bloodshot sclera (conjunctival redness), watery,
natural skin tones, 3:2
```

## 11. 인공수정체 탈구 치료 (`/cataract/iol` 치료 카드) — 1~6번과 같은 단면 눈으로

지금은 수술실 사진이 들어가 있다. 치료 방법이 보이는 그림으로 바꾸려면 아래 두 장 (4-1 정상 인공수정체 그림에 이어서).

**파일명** `iol-scleral-fixation.webp` / `iol-exchange.webp` — 라벨 `인공수정체 공막 고정술` / `인공수정체 교체술`

```
Same eye, same angle and lighting, only change: the artificial intraocular lens is held in its normal position by two
fine suture threads anchored to the white sclera wall on each side (scleral fixation), no capsular bag, 16:10
```
```
Same eye, same angle and lighting, only change: a brand-new transparent intraocular lens with curved haptics sitting
centered behind the iris, with a small corneal incision at the top edge where the old lens was removed, 16:10
```

## 12. 라섹 수술 원리 (메인 TREATMENT 라섹 카드) — 2번 스마일라식 그림과 같은 느낌으로

**파일명** `lasek-surface.webp` — 라벨 `라섹` (2026-12-03 적용)

```
Extreme close-up 3D render of a human cornea during LASEK surface laser vision correction: the thin outermost
epithelial layer gently peeled aside, a soft beam of excimer laser light reshaping the exposed corneal surface
directly, no flap and no incision, translucent blue-tinted cornea, macro medical illustration style, 16:10
```

---

## 뽑은 뒤 넣는 법

1. 결과 이미지를 위 파일명으로 `~/Desktop/pureun-photos/3d/` 에 저장 (png 그대로 두어도 됨).
2. 변환·배치는 제가 합니다 (webp 1600/800 변환 + `lib/photos.ts` 규칙 추가).
3. 의학적으로 틀린 묘사가 있을 수 있으니 넣기 전에 원장님 검토를 한 번 받으면 좋습니다.
