"""Step 2: turn the hand-curated edits/<id>/edit.source.json into src/edits/<id>.json.

edit.source.json holds the corrected words (with "filler"/"emphasis" flags) and the creative plan
(hook, stickers, cards, ...). This script computes the cut list: it keeps [storyStartMs, storyEndMs],
removes pauses and filler words, and alternates zoom levels between cuts.

Usage:  python3 scripts/build_edit.py <video-id>
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vid = sys.argv[1]
edir = os.path.join(ROOT, 'edits', vid)
spec = json.load(open(os.path.join(edir, 'edit.source.json')))
silences = json.load(open(os.path.join(edir, 'silences.json')))
words = spec['words']
PAD = 70          # ms of breathing room kept around speech
MIN_SEG = 160     # ms; drop slivers shorter than this
s0, s1 = spec['storyStartMs'], spec['storyEndMs']

cuts = []
for a, b in silences:
    a, b = a + PAD, b - PAD
    if b - a > 120:
        cuts.append([a, b])
i = 0
while i < len(words):
    if words[i].get('filler'):
        j = i
        while j + 1 < len(words) and words[j + 1].get('filler'):
            j += 1
        start = words[i]['startMs']
        end = words[j + 1]['startMs'] if j + 1 < len(words) else words[j]['endMs']
        cuts.append([start, end - 30])
        i = j + 1
    else:
        i += 1
cuts.sort()

segments, cur = [], s0
for a, b in cuts:
    if b <= cur or a >= s1:
        continue
    if a > cur:
        segments.append([cur, min(a, s1)])
    cur = max(cur, b)
if cur < s1:
    segments.append([cur, s1])
segments = [s for s in segments if s[1] - s[0] >= MIN_SEG]

# Split long takes into ~3s sub-shots (at word starts) so the zoom keeps changing.
SHOT = spec.get('maxShotMs', 3200)
split = []
for a, b in segments:
    while b - a > SHOT * 1.4:
        starts = [w['startMs'] for w in words if a + SHOT * 0.7 < w['startMs'] < min(b - 800, a + SHOT * 1.3)]
        if not starts:
            break
        cut = min(starts, key=lambda t: abs(t - (a + SHOT)))
        split.append([a, cut])
        a = cut
    split.append([a, b])
segments = split

zooms = spec.get('zoomCycle', [1.0, 1.12])
out_segments = [{'startMs': a, 'endMs': b, 'zoom': zooms[k % len(zooms)]} for k, (a, b) in enumerate(segments)]
for t in spec.get('zoomTransitionsAtMs', []):
    seg = next((s for s in out_segments if s['startMs'] >= t - 400), None)
    if seg:
        seg['transition'] = 'zoom'
if out_segments:
    out_segments[0]['transition'] = 'zoom'

captions = [{'text': ' ' + w['text'], 'startMs': w['startMs'], 'endMs': w['endMs'],
             'timestampMs': (w['startMs'] + w['endMs']) // 2, 'confidence': None,
             **({'emphasis': True} if w.get('emphasis') else {})}
            for w in words if not w.get('filler')]

edit = {k: v for k, v in spec.items() if k not in ('words', 'storyStartMs', 'storyEndMs', 'zoomCycle', 'zoomTransitionsAtMs')}
edit.update(id=vid, segments=out_segments, captions=captions)

# Voice track: one continuous audio file for the whole cut, with a short fade at every real cut.
# Playing each shot's own audio gives hard cuts, and a hard cut in the middle of a waveform makes an
# audible pop/click. Contiguous sub-shots are merged so only real jumps get a fade.
FPS = 30
F = lambda ms: round(ms / 1000 * FPS)
pieces = []
if spec.get('hook', {}).get('clip'):
    pieces.append([F(spec['hook']['clip']['startMs']), F(spec['hook']['clip']['endMs'])])
for s in out_segments:
    a, b = F(s['startMs']), F(s['endMs'])
    if b <= a:
        continue
    if len(pieces) > (1 if spec.get('hook', {}).get('clip') else 0) and pieces[-1][1] == a:
        pieces[-1][1] = b
    else:
        pieces.append([a, b])
FADE_IN, FADE_OUT = 0.015, 0.025  # seconds; micro-fades remove the click without being heard
parts = []
for k, (a, b) in enumerate(pieces):
    st, en = a / FPS, b / FPS
    d = en - st
    parts.append(f'[0:a]atrim=start={st:.4f}:end={en:.4f},asetpts=PTS-STARTPTS,'
                 f'afade=t=in:st=0:d={min(FADE_IN, d / 3):.4f},afade=t=out:st={max(0, d - FADE_OUT):.4f}:d={min(FADE_OUT, d / 3):.4f}[a{k}]')
graph = ';'.join(parts) + ';' + ''.join(f'[a{k}]' for k in range(len(pieces))) + f'concat=n={len(pieces)}:v=0:a=1[out]'
voice_rel = f'audio/{vid}.wav'
os.makedirs(os.path.join(ROOT, 'public', 'audio'), exist_ok=True)
import subprocess
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ROOT, 'public', spec['source']), '-filter_complex', graph,
                '-map', '[out]', '-ar', '48000', '-ac', '2', os.path.join(ROOT, 'public', voice_rel)], check=True)
edit['voice'] = voice_rel
dst = os.path.join(ROOT, 'src', 'edits', f'{vid}.json')
json.dump(edit, open(dst, 'w'), ensure_ascii=False, indent=1)
story = sum(b - a for a, b in segments)
print(f'{len(segments)} segments, story {story/1000:.1f}s (from {(s1-s0)/1000:.1f}s) -> {dst}')
