import {colorCorrection} from '@remotion/effects/color-correction';
import {vignette} from '@remotion/effects/vignette';
import {Video} from '@remotion/media';
import type React from 'react';
import {Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import type {EditData} from '../types';

// Footage for one shot. Must sit inside a Sequence with trimBefore, so the frame is the source clock.
export const ShotVideo: React.FC<{
  readonly src: string;
  readonly zoom: number;
  readonly trimBefore: number;
  readonly transition?: 'zoom';
  readonly punches: EditData['punches'];
  readonly videoTop: number;
  readonly muted?: boolean;
}> = ({src, zoom, trimBefore, transition, punches, videoTop, muted}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const local = frame - trimBefore;

  const punch = punches.reduce((acc, p) => {
    const inT = interpolate(ms, [p.atMs - 120, p.atMs + 130], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.2, 0.9, 0.3, 1),
    });
    const outT = interpolate(ms, [p.atMs + p.holdMs, p.atMs + p.holdMs + 350], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    return acc + p.amount * Math.min(inT, outT);
  }, 0);

  // Zoom-blur entrance for flagged cuts.
  const tr = transition === 'zoom' ? interpolate(local, [0, 7], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: videoTop,
        width,
        height: (width * 16) / 9,
        transformOrigin: '50% 32%',
        scale: String(zoom + punch + tr * 0.25),
        filter: tr > 0.01 ? `blur(${tr * 14}px)` : undefined,
      }}
    >
      <Video
        src={staticFile(src)}
        objectFit="cover"
        muted={muted}
        style={{width: '100%', height: '100%'}}
        effects={[colorCorrection(brand.grade), vignette({})]}
      />
    </div>
  );
};
