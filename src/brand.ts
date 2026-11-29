// ─── Brand settings: edit this file once, every video follows it. ───
export const brand = {
  name: 'حازم',
  // Your social handle, e.g. '@hazem.fit'. Leave '' to hide it.
  handle: '',
  // Optional logo in public/brand/, e.g. 'brand/logo.png'. null = text badge.
  logo: null as string | null,
  colors: {
    primary: '#FFD60A', // active caption word, hook highlight, progress bar
    emphasis: '#4ADE80', // keywords in captions
    dark: '#111111',
    endCard: '#7C3AED',
  },
  // Background music in public/music/, e.g. 'music/track.mp3'. null = none.
  // A video can override it with "music" in its edit file.
  music: null as string | null,
  musicVolume: 0.16, // while you are silent
  musicDuckedVolume: 0.045, // while you speak
  sfx: {
    sticker: 'sfx/whoosh.wav',
    transition: 'sfx/whip.wav',
    hook: 'sfx/ding.wav',
    end: 'sfx/switch.wav',
  },
  // Color grade applied to the footage.
  grade: {
    exposure: 0.05,
    temperature: -0.04,
    shadows: -0.05,
    highlights: -0.12,
    contrast: 1.12,
    saturation: 1.02,
    vibrance: 0.18,
  },
};
