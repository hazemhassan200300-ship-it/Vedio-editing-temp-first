"""Step 1 for a new video: clean audio, transcribe (Whisper large-v3), detect pauses.

Usage:  python3 scripts/prepare.py <input.mp4> <video-id>
Writes: public/videos/<id>/clean.mp4, edits/<id>/words.raw.json, edits/<id>/silences.json
"""
import json, os, subprocess, sys, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, vid = sys.argv[1], sys.argv[2]
vdir = os.path.join(ROOT, 'public', 'videos', vid)
edir = os.path.join(ROOT, 'edits', vid)
os.makedirs(vdir, exist_ok=True)
os.makedirs(edir, exist_ok=True)
clean = os.path.join(vdir, 'clean.mp4')

# 1) Audio cleanup: rumble cut, denoise, compression, loudness to -14 LUFS (TikTok/Reels standard).
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'copy', '-af',
                'highpass=f=80,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,'
                'loudnorm=I=-14:TP=-1.5:LRA=9', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', clean], check=True)

# 2) Pauses
out = subprocess.run(['ffmpeg', '-i', clean, '-af', 'silencedetect=noise=-38dB:d=0.25', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
ends = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
json.dump([[round(a * 1000), round(b * 1000)] for a, b in zip(starts, ends)],
          open(os.path.join(edir, 'silences.json'), 'w'))

# 3) Transcription with word timestamps (Arabic). Raw PCM avoids PyAV version issues.
import numpy as np
from faster_whisper import WhisperModel
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', clean, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                     capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
model = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
segs, _ = model.transcribe(audio, language='ar', word_timestamps=True, beam_size=5)
words = [{'text': w.word.strip(), 'startMs': round(w.start * 1000), 'endMs': round(w.end * 1000),
          'confidence': round(w.probability, 3)} for s in segs for w in s.words]
json.dump(words, open(os.path.join(edir, 'words.raw.json'), 'w'), ensure_ascii=False, indent=1)
print(f'{len(words)} words ->', os.path.join(edir, 'words.raw.json'))
for w in words:
    print(f"{w['startMs']/1000:6.2f} {w['confidence']:.2f} {w['text']}")
