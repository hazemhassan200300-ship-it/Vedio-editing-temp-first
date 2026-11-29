import type React from 'react';
import {Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {fontFamily} from '../fonts';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const pop = (frame: number, dur: number) => ({
  scale: interpolate(frame, [0, 8], [0.3, 1], {...clamp, easing: Easing.bezier(0.34, 1.7, 0.64, 1)}),
  opacity: interpolate(frame, [0, 3, dur - 5, dur], [0, 1, 1, 0], clamp),
});

const Centered: React.FC<{readonly top: number; readonly children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>{children}</div>
);

export const HookTitle: React.FC<{readonly text: string; readonly sub?: string; readonly top: number; readonly s: number}> = ({
  text,
  sub,
  top,
  s,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: 'absolute',
        top,
        left: 70,
        right: 70,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18 * s,
        fontFamily,
        textAlign: 'center',
        ...pop(frame, durationInFrames),
      }}
    >
      <div
        style={{
          background: 'white',
          color: brand.colors.dark,
          fontWeight: 900,
          fontSize: 76 * s,
          lineHeight: 1.3,
          padding: `${14 * s}px ${40 * s}px ${22 * s}px`,
          borderRadius: 28,
          boxShadow: '0 18px 50px rgba(0,0,0,0.45)',
          rotate: '-2deg',
        }}
      >
        {text}
      </div>
      {sub ? (
        <div
          style={{
            background: brand.colors.primary,
            color: brand.colors.dark,
            fontWeight: 900,
            fontSize: 52 * s,
            padding: `${6 * s}px ${28 * s}px ${12 * s}px`,
            borderRadius: 20,
            rotate: '1.5deg',
            translate: interpolate(frame, [6, 16], ['0px 40px', '0px 0px'], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)}),
            opacity: interpolate(frame, [6, 10], [0, 1], clamp),
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

export const Sticker: React.FC<{readonly emoji: string; readonly text: string; readonly color: string; readonly top: number; readonly s: number}> = ({
  emoji,
  text,
  color,
  top,
  s,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <Centered top={top}>
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18 * s,
          background: color,
          color: 'white',
          fontFamily,
          fontWeight: 900,
          fontSize: 64 * s,
          padding: `${12 * s}px ${40 * s}px ${20 * s}px`,
          borderRadius: 999,
          border: '5px solid white',
          boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
          rotate: `${interpolate(frame, [0, 10], [-8, -2], clamp)}deg`,
          ...pop(frame, durationInFrames),
        }}
      >
        <span style={{fontSize: 72 * s}}>{emoji}</span>
        <span>{text}</span>
      </div>
    </Centered>
  );
};

// Info card for numbers: "7 أيام", "3 تمارين", "2000 سعرة"...
export const StatCard: React.FC<{readonly emoji: string; readonly label: string; readonly value: string; readonly top: number; readonly s: number}> = ({
  emoji,
  label,
  value,
  top,
  s,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <Centered top={top - 120 * s}>
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 30 * s,
          background: 'rgba(17,17,17,0.88)',
          border: `4px solid ${brand.colors.primary}`,
          borderRadius: 36,
          padding: `${22 * s}px ${44 * s}px`,
          fontFamily,
          color: 'white',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          ...pop(frame, durationInFrames),
        }}
      >
        <span style={{fontSize: 110 * s}}>{emoji}</span>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <span style={{fontSize: 44 * s, fontWeight: 700, opacity: 0.8}}>{label}</span>
          <span style={{fontSize: 110 * s, fontWeight: 900, color: brand.colors.primary, lineHeight: 1.1}}>{value}</span>
        </div>
      </div>
    </Centered>
  );
};

const NameBadge: React.FC<{readonly s: number; readonly big?: boolean}> = ({s, big}) => (
  <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 14 * s, fontFamily}}>
    {brand.logo ? (
      <Img src={staticFile(brand.logo)} style={{width: (big ? 120 : 64) * s, height: (big ? 120 : 64) * s, borderRadius: '50%', objectFit: 'cover'}} />
    ) : (
      <div
        style={{
          width: (big ? 120 : 64) * s,
          height: (big ? 120 : 64) * s,
          borderRadius: '50%',
          background: brand.colors.primary,
          color: brand.colors.dark,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 900,
          fontSize: (big ? 64 : 34) * s,
        }}
      >
        {brand.name.slice(0, 1)}
      </div>
    )}
    <div style={{display: 'flex', flexDirection: 'column', lineHeight: 1.15}}>
      <span style={{fontWeight: 900, fontSize: (big ? 64 : 36) * s, color: 'white'}}>{brand.name}</span>
      {brand.handle ? (
        <span dir="ltr" style={{fontWeight: 700, fontSize: (big ? 40 : 26) * s, color: 'rgba(255,255,255,0.8)'}}>
          {brand.handle}
        </span>
      ) : null}
    </div>
  </div>
);

// Brand intro: slides in at the start of the story.
export const BrandIntro: React.FC<{readonly top: number; readonly s: number}> = ({top, s}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top,
        right: 60 * s,
        padding: `${14 * s}px ${30 * s}px ${14 * s}px ${20 * s}px`,
        borderRadius: 999,
        background: 'rgba(0,0,0,0.55)',
        translate: interpolate(frame, [0, 10, durationInFrames - 8, durationInFrames], ['400px 0px', '0px 0px', '0px 0px', '400px 0px'], {
          ...clamp,
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      <NameBadge s={s} />
    </div>
  );
};

// Small, permanent corner watermark.
export const Watermark: React.FC<{readonly s: number; readonly top: number}> = ({s, top}) => (
  <div
    dir="ltr"
    style={{
      position: 'absolute',
      top,
      left: 50 * s,
      fontFamily,
      fontWeight: 900,
      fontSize: 30 * s,
      color: 'white',
      opacity: 0.6,
      textShadow: '0 2px 8px rgba(0,0,0,0.6)',
    }}
  >
    {brand.handle || brand.name}
  </div>
);

export const EndCard: React.FC<{readonly text: string; readonly top: number; readonly s: number}> = ({text, top, s}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <Centered top={top - 330 * s}>
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18 * s,
          background: brand.colors.endCard,
          padding: `${28 * s}px ${50 * s}px ${34 * s}px`,
          borderRadius: 40,
          border: '5px solid white',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
          fontFamily,
          ...pop(frame, durationInFrames + 10),
        }}
      >
        <NameBadge s={s} big />
        <div style={{fontWeight: 900, fontSize: 60 * s, color: 'white'}}>{text}</div>
        <div
          style={{
            background: brand.colors.primary,
            color: brand.colors.dark,
            fontWeight: 900,
            fontSize: 46 * s,
            padding: `${4 * s}px ${30 * s}px ${10 * s}px`,
            borderRadius: 999,
            scale: String(1 + 0.06 * Math.sin(frame / 4)),
          }}
        >
          ➕ تابعني
        </div>
      </div>
    </Centered>
  );
};

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 12, background: 'rgba(0,0,0,0.35)'}}>
      <div style={{height: '100%', width: `${(frame / (durationInFrames - 1)) * 100}%`, background: brand.colors.primary, marginLeft: 'auto'}} />
    </div>
  );
};
