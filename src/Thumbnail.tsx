import {Video} from '@remotion/media';
import type React from 'react';
import {AbsoluteFill, Sequence, staticFile, useVideoConfig} from 'remotion';
import {colorCorrection} from '@remotion/effects/color-correction';
import {brand} from './brand';
import {edits} from './edits';
import {fontFamily} from './fonts';
import type {EditProps} from './Edit';

// Cover image: a frame from the video + big title.
export const Thumbnail: React.FC<EditProps> = ({editId}) => {
  const edit = edits[editId];
  const {fps, width, height} = useVideoConfig();
  const {frameMs, lines, highlight} = edit.thumbnail;
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence trimBefore={Math.round((frameMs / 1000) * fps)}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 30%', scale: '1.12'}}>
          <Video
            src={staticFile(edit.source)}
            muted
            objectFit="cover"
            style={{width, height}}
            effects={[colorCorrection({...brand.grade, contrast: 1.2, vibrance: 0.3})]}
          />
        </div>
      </Sequence>
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 45%, transparent 60%)'}} />
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: 'absolute',
          bottom: height * 0.14,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          fontFamily,
          fontWeight: 900,
          textAlign: 'center',
        }}
      >
        {lines.map((l, i) => (
          <div
            key={l}
            style={{
              fontSize: i === highlight ? 118 : 120,
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
              color: i === highlight ? brand.colors.dark : 'white',
              background: i === highlight ? brand.colors.primary : 'transparent',
              padding: i === highlight ? '0px 36px 18px' : 0,
              borderRadius: 24,
              rotate: i === highlight ? '-2deg' : '0deg',
              WebkitTextStroke: i === highlight ? undefined : '14px black',
              paintOrder: 'stroke fill',
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
