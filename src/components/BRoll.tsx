import {Video} from '@remotion/media';
import type React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Full-screen cutaway (image or clip) over the speaker; the voice keeps playing underneath.
export const BRoll: React.FC<{readonly src: string; readonly kind: 'image' | 'video'}> = ({src, kind}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const style: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    scale: String(interpolate(frame, [0, durationInFrames], [1.05, 1.18])),
  };
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        opacity: interpolate(frame, [0, 4, durationInFrames - 4, durationInFrames], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.quad),
        }),
      }}
    >
      {kind === 'image' ? <Img src={staticFile(src)} style={style} /> : <Video src={staticFile(src)} muted objectFit="cover" style={style} />}
    </div>
  );
};
