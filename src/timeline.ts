import type {EditData} from './types';

export type Shot = {
  key: string;
  from: number; // output frame
  dur: number;
  trimBefore: number; // source frame
  zoom: number;
  transition?: 'zoom';
  isHook: boolean;
};

export type Timeline = {
  shots: Shot[];
  total: number;
  storyStart: number;
  srcMsAt: (outFrame: number) => number | null;
  // Output frame where a source moment plays in the story (not the hook).
  outFrameAt: (srcMs: number) => number;
};

const toF = (ms: number, fps: number) => Math.round((ms / 1000) * fps);

export const buildTimeline = (edit: EditData, fps: number): Timeline => {
  const shots: Shot[] = [];
  let t = 0;
  const add = (startMs: number, endMs: number, zoom: number, isHook: boolean, transition?: 'zoom') => {
    const trimBefore = toF(startMs, fps);
    const dur = toF(endMs, fps) - trimBefore;
    if (dur <= 0) return;
    shots.push({key: `${isHook ? 'h' : 's'}${shots.length}`, from: t, dur, trimBefore, zoom, transition, isHook});
    t += dur;
  };
  if (edit.hook?.clip) add(edit.hook.clip.startMs, edit.hook.clip.endMs, 1.1, true);
  const storyStart = t;
  edit.segments.forEach((s) => add(s.startMs, s.endMs, s.zoom, false, s.transition));

  const srcMsAt = (f: number) => {
    const s = shots.find((x) => f >= x.from && f < x.from + x.dur);
    return s ? ((s.trimBefore + (f - s.from)) / fps) * 1000 : null;
  };
  const outFrameAt = (ms: number) => {
    const sf = (ms / 1000) * fps;
    const story = shots.filter((s) => !s.isHook);
    const hit = story.find((s) => sf >= s.trimBefore && sf < s.trimBefore + s.dur);
    if (hit) return Math.round(hit.from + (sf - hit.trimBefore));
    // Moment was cut out: snap to the next shot that starts after it.
    const next = story.find((s) => s.trimBefore >= sf);
    return next ? next.from : t - 1;
  };
  return {shots, total: t, storyStart, srcMsAt, outFrameAt};
};

export const layoutFor = (width: number, height: number) => {
  const square = width === height;
  return square
    ? {square, videoTop: -300, captionBottom: 60, stickerTop: 610, topSafe: 70, s: 0.78}
    : {square, videoTop: 0, captionBottom: 280, stickerTop: 1270, topSafe: 200, s: 1};
};
