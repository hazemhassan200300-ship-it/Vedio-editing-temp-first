import type {Caption} from '@remotion/captions';

export type EditCaption = Caption & {emphasis?: boolean};

export type Segment = {startMs: number; endMs: number; zoom: number; transition?: 'zoom'};

export type EditData = {
  id: string;
  title: string;
  source: string; // path inside public/
  voice?: string; // pre-cut voice track with micro-fades at every cut (built by build_edit.py)
  hook?: {text: string; sub?: string; clip?: {startMs: number; endMs: number}};
  segments: Segment[];
  captions: EditCaption[];
  punches: {atMs: number; holdMs: number; amount: number}[];
  stickers: {atMs: number; durMs: number; emoji: string; text: string; color: string}[];
  cards: {atMs: number; durMs: number; label: string; value: string; emoji: string}[];
  broll: {atMs: number; durMs: number; src: string; kind: 'image' | 'video'}[];
  endCard?: {text: string; durMs: number};
  music?: string | null;
  thumbnail: {frameMs: number; lines: string[]; highlight: number};
};

export type Format = 'vertical' | 'square';
