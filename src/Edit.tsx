import {Audio} from '@remotion/media';
import type React from 'react';
import {useMemo} from 'react';
import {AbsoluteFill, Sequence, staticFile, useVideoConfig} from 'remotion';
import {brand} from './brand';
import {BRoll} from './components/BRoll';
import {Captions} from './components/Captions';
import {BrandIntro, EndCard, HookTitle, ProgressBar, StatCard, Sticker, Watermark} from './components/Overlays';
import {ShotVideo} from './components/Shot';
import {edits} from './edits';
import {buildTimeline, layoutFor} from './timeline';
import type {EditData} from './types';

export type EditProps = {editId: string};

const sec = (ms: number, fps: number) => Math.max(1, Math.round((ms / 1000) * fps));

// Music volume per frame: ducked while speaking, smoothed so it breathes naturally.
const useMusicEnvelope = (edit: EditData, total: number, srcMsAt: (f: number) => number | null) =>
  useMemo(() => {
    const speaking = new Array<number>(total).fill(0);
    for (let f = 0; f < total; f++) {
      const ms = srcMsAt(f);
      if (ms !== null && edit.captions.some((c) => ms >= c.startMs - 150 && ms <= c.endMs + 250)) speaking[f] = 1;
    }
    const env = speaking.slice();
    for (let pass = 0; pass < 2; pass++) {
      for (let f = 1; f < total; f++) env[f] = Math.max(env[f], env[f - 1] * 0.85);
      for (let f = total - 2; f >= 0; f--) env[f] = Math.max(env[f], env[f + 1] * 0.85);
    }
    return env.map((e) => brand.musicVolume + (brand.musicDuckedVolume - brand.musicVolume) * e);
  }, [edit, total, srcMsAt]);

export const Edit: React.FC<EditProps> = ({editId}) => {
  const edit = edits[editId];
  const {fps, width, height} = useVideoConfig();
  const tl = useMemo(() => buildTimeline(edit, fps), [edit, fps]);
  const L = layoutFor(width, height);
  const music = edit.music === undefined ? brand.music : edit.music;
  const envelope = useMusicEnvelope(edit, tl.total, tl.srcMsAt);
  const hookShots = tl.shots.filter((s) => s.isHook);
  const endFrom = edit.endCard ? tl.total - sec(edit.endCard.durMs, fps) : tl.total;

  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {/* Footage: hook clip (cold open) followed by the story cut list */}
      {tl.shots.map((s) => (
        <Sequence key={s.key} name={s.isHook ? 'Hook clip' : `Shot ${s.key}`} from={s.from} trimBefore={s.trimBefore} durationInFrames={s.dur}>
          <ShotVideo src={edit.source} zoom={s.zoom} trimBefore={s.trimBefore} transition={s.transition} punches={edit.punches} videoTop={L.videoTop} muted={Boolean(edit.voice)} />
        </Sequence>
      ))}

      {edit.broll.map((b) => (
        <Sequence key={`b${b.atMs}`} name="B-roll" from={tl.outFrameAt(b.atMs)} durationInFrames={sec(b.durMs, fps)}>
          <BRoll src={b.src} kind={b.kind} />
        </Sequence>
      ))}

      {/* One continuous voice track with micro-fades at the cuts (no pops). */}
      {edit.voice ? <Audio name="Voice" src={staticFile(edit.voice)} /> : null}

      <Captions captions={edit.captions} timeline={tl} bottom={L.captionBottom} s={L.s} />

      {edit.hook && hookShots.length ? (
        <Sequence name="Hook title" from={0} durationInFrames={tl.storyStart}>
          <HookTitle text={edit.hook.text} sub={edit.hook.sub} top={L.topSafe} s={L.s} />
        </Sequence>
      ) : null}
      <Sequence name="Brand intro" from={tl.storyStart} durationInFrames={Math.round(1.6 * fps)}>
        <BrandIntro top={L.topSafe} s={L.s} />
      </Sequence>

      {edit.stickers.map((st) => {
        const from = tl.outFrameAt(st.atMs);
        return (
          <Sequence key={`st${st.atMs}`} name={`Sticker ${st.text}`} from={from} durationInFrames={Math.min(sec(st.durMs, fps), endFrom - from)}>
            <Sticker emoji={st.emoji} text={st.text} color={st.color} top={L.stickerTop} s={L.s} />
            <Audio src={staticFile(brand.sfx.sticker)} volume={0.6} />
          </Sequence>
        );
      })}
      {edit.cards.map((c) => (
        <Sequence key={`c${c.atMs}`} name={`Card ${c.label}`} from={tl.outFrameAt(c.atMs)} durationInFrames={sec(c.durMs, fps)}>
          <StatCard emoji={c.emoji} label={c.label} value={c.value} top={L.stickerTop} s={L.s} />
          <Audio src={staticFile(brand.sfx.sticker)} volume={0.6} />
        </Sequence>
      ))}
      {tl.shots
        .filter((s) => s.transition && s.from > 0)
        .map((s) => (
          <Sequence key={`tr${s.key}`} name="Transition sound" from={s.from - 2} durationInFrames={Math.round(0.5 * fps)}>
            <Audio src={staticFile(brand.sfx.transition)} volume={0.35} />
          </Sequence>
        ))}

      {edit.endCard ? (
        <Sequence name="End card" from={endFrom} durationInFrames={tl.total - endFrom}>
          <EndCard text={edit.endCard.text} top={L.stickerTop} s={L.s} />
          <Audio src={staticFile(brand.sfx.end)} volume={0.5} />
        </Sequence>
      ) : null}

      <Sequence name="Hook sound" durationInFrames={Math.round(1.5 * fps)}>
        <Audio src={staticFile(brand.sfx.hook)} volume={0.3} />
      </Sequence>
      {music ? <Audio name="Music" src={staticFile(music)} loop volume={(f) => envelope[Math.max(0, Math.min(Math.round(f), envelope.length - 1))]} /> : null}

      <Watermark s={L.s} top={L.square ? 24 : 70} />
      <ProgressBar />
    </AbsoluteFill>
  );
};

export const editDuration = (editId: string, fps: number) => buildTimeline(edits[editId], fps).total;
