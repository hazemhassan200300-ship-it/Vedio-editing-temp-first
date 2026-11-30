# Talking-head video editing template (Remotion)

Arabic (Egyptian) short-form videos for TikTok / Reels / Shorts. Every video uses the same look,
defined in `src/brand.ts`. One video = one edit file.

## Workflow for a new video

1. **Prepare** (audio cleanup + Whisper transcription + pause detection):
   ```bash
   pip install faster-whisper   # once per session
   python3 scripts/prepare.py <uploaded.mp4> <video-id>
   ```
   Needs network access to huggingface.co, us.aws.cdn.hf.co (Whisper large-v3, ~3 GB, first run only).
   Writes `public/videos/<id>/clean.mp4`, `edits/<id>/words.raw.json`, `edits/<id>/silences.json`.

2. **Write `edits/<id>/edit.source.json`** (this is the creative part; see `edits/hazem-beach/edit.source.json`):
   - `words`: copy from `words.raw.json`, fix the spelling to proper Egyptian Arabic (keep timings).
     Flag filler words with `"filler": true` (يعني، آه، ومش عارف، وبتاع، كده وكده...) — they get cut.
     Flag keywords with `"emphasis": true` — shown in the emphasis color.
     If Whisper merges/splits words, keep the same number of entries as the raw file.
   - `storyStartMs` / `storyEndMs`: drop half-sentences at the start/end.
   - `hook`: cold open — the strongest 2–3 s line (`clip`) + title text shown on top. Plays first, then the story starts.
   - `punches`: quick zoom-ins on punchlines (`atMs` source time).
   - `stickers` (emoji + short text pills), `cards` (numbers: label + value), `broll` (files in `public/`).
   - `zoomTransitionsAtMs`: cuts that get a zoom-blur + whip sound (2–3 per video max).
   - `endCard`, `thumbnail` (`frameMs` with eyes open and a good expression, `lines`, `highlight` index).
   - `music` (optional): overrides `brand.music`; `null` disables it.
   All times are in **source milliseconds** (the uploaded file's clock).

3. **Build the cut list**: `python3 scripts/build_edit.py <id>` → `src/edits/<id>.json`
   (removes pauses + fillers, splits long takes into ~3 s sub-shots with alternating zoom).
   It also writes `public/audio/<id>.wav`: one continuous voice track with micro-fades at every cut
   (see "Audio cuts" below). Register the new JSON in `src/edits/index.ts`.

4. **Check** a few frames (hook, each sticker/card, end card) with
   `npx remotion still Vertical out/check.png --frame=N --props='{"editId":"<id>"}' --scale=0.4`.
   Captions must not cover the face; stickers must not overlap captions.

5. **Render**: test runs / first review → `scripts/render.sh <id> --draft` (9:16 only, half resolution, a few minutes).
   Final: `scripts/render.sh <id>` → `out/<id>-vertical.mp4` (9:16), `out/<id>-square.mp4` (1:1),
   `out/<id>-thumbnail.png`.

## Rendering environment notes
- Remotion needs its own Chrome Headless Shell (H.264 decoding): `NODE_USE_ENV_PROXY=1 npx remotion browser ensure`
  (needs remotion.media allowed). Playwright's Chromium cannot decode the footage.
- Fonts are local (`public/fonts`, Cairo) because the render browser does not trust the proxy CA for Google Fonts.
- If remotion.media is blocked, point `REMOTION_BROWSER` at an installed Chrome for Testing (same major version as
  Remotion's headless shell). It cannot decode H.264/HEVC: re-encode the source to VP9 WebM and use that as `source`.
  Its WebGL effects may fail too (blank footage); check one still before a full render.
- If huggingface.co is blocked, any faster-whisper CTranslate2 model works with `prepare.py` (quality drops with
  smaller models: proofread every word).
- `remotion.config.ts` uses the `swangle` (software) WebGL renderer for the color-grade effects; there is no GPU.

## Audio cuts (no pops / clicks)
- A **hard cut** in the middle of the waveform makes an audible **pop/click**. Never let each shot play its own
  audio: the footage is muted and the voice comes from `public/audio/<id>.wav`, built by `build_edit.py`
  with a micro-fade (15 ms in, 25 ms out) on every real cut; contiguous sub-shots are merged so they get no fade.
- Keep `PAD` (breathing room around speech) at >= 70 ms so cuts land in silence, not inside a word.
- If you change the cut list by hand, re-run `build_edit.py` so the voice track matches the video.

## Podcast / long horizontal footage
- The template is for 9:16 shorts. For a long horizontal podcast, pick 30–60 s clips (one edit id per clip),
  cut each clip out of `clean.mp4` and crop it to 9:16 around the speaker's face before writing the edit file.
- Keep source time = clip time (each clip gets its own `public/videos/<clip-id>/clean.mp4`).
- Avoid clips that give drug dosages or medical instructions; platforms take them down.

## Layout rules
- 1080x1920: captions `bottom: 280`, stickers/cards around y=1270, top safe area 200 px.
- Square format crops the 9:16 footage (`videoTop: -300`); sizes scale by `s` (see `layoutFor` in `src/timeline.ts`).
- Arabic text: always `dir="rtl"`, animate per word, never per letter.
