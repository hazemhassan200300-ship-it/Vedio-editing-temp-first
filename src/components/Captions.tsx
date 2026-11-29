import {createTikTokStyleCaptions} from '@remotion/captions';
import type React from 'react';
import {useMemo} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {fontFamily} from '../fonts';
import type {Timeline} from '../timeline';
import type {EditCaption} from '../types';

// Word-by-word Arabic captions on the source clock (works across jump cuts).
export const Captions: React.FC<{
  readonly captions: EditCaption[];
  readonly timeline: Timeline;
  readonly bottom: number;
  readonly s: number;
}> = ({captions, timeline, bottom, s}) => {
  const frame = useCurrentFrame();
  const {pages, emphasis} = useMemo(() => {
    const res = createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: 900});
    return {pages: res.pages, emphasis: new Set(captions.filter((c) => c.emphasis).map((c) => c.startMs))};
  }, [captions]);

  const ms = timeline.srcMsAt(frame);
  if (ms === null) return null;
  const idx = pages.findIndex((p, i) => ms >= p.startMs && ms < (pages[i + 1]?.startMs ?? Infinity));
  const page = pages[idx];
  if (!page || ms > page.startMs + page.durationMs + 350) return null;
  const age = ms - page.startMs;

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: 'absolute',
        bottom,
        left: 80 * s,
        right: 80 * s,
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: `0 ${30 * s}px`,
        fontFamily,
        fontWeight: 900,
        fontSize: 92 * s,
        lineHeight: 1.35,
        color: 'white',
        scale: interpolate(age, [0, 200], [0.85, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.34, 1.56, 0.64, 1),
        }),
        opacity: interpolate(age, [0, 100], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
      }}
    >
      {page.tokens.map((t) => {
        const active = ms >= t.fromMs && ms < t.toMs;
        const key = emphasis.has(t.fromMs);
        return (
          <span
            key={t.fromMs}
            style={{
              display: 'inline-block',
              color: key ? brand.colors.emphasis : active ? brand.colors.primary : 'white',
              opacity: ms >= t.fromMs ? 1 : 0.55,
              scale: active ? (key ? '1.15' : '1.07') : '1',
              WebkitTextStroke: `${14 * s}px black`,
              paintOrder: 'stroke fill',
              textShadow: '0 8px 24px rgba(0,0,0,0.55)',
            }}
          >
            {t.text.trim()}
          </span>
        );
      })}
    </div>
  );
};
