// Curated studio sound recipes from @react-bits Sound registry
// Mapped to Alice Exam Proctor notifications, warnings, violations, and exam lifecycle events.

export const tine = {
  duration: 1.2,
  seed: 58,
  loudness: -17.5,
  lowpass: 7500,
  reverb: { mix: 0.18, decay: 0.8, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      freq: 587.33,
      at: 0,
      gain: 0,
      partials: [
        [1, 1, 1],
        [5.95, 0.14, 0.1],
        [11.6, 0.03, 0.05],
      ],
      env: { attack: 0.002, decay: 0.7, curve: 6 },
    },
    {
      type: 'tone',
      freq: 880,
      at: 0.13,
      gain: 0,
      partials: [
        [1, 1, 1],
        [5.95, 0.14, 0.1],
        [11.6, 0.03, 0.05],
      ],
      env: { attack: 0.002, decay: 0.9, curve: 6 },
    },
  ],
};

export const signal = {
  duration: 0.8,
  seed: 57,
  loudness: -17,
  lowpass: 8000,
  reverb: { mix: 0.14, decay: 0.5, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      freq: 880,
      at: 0,
      gain: 0,
      partials: [
        [1, 1, 1],
        [2, 0.096, 0.55],
        [3, 0.024, 0.35],
      ],
      env: { attack: 0.004, decay: 0.1, curve: 6 },
    },
    {
      type: 'tone',
      freq: 1318.51,
      at: 0.09,
      gain: -1,
      partials: [
        [1, 1, 1],
        [2, 0.096, 0.55],
        [3, 0.024, 0.35],
      ],
      env: { attack: 0.004, decay: 0.12, curve: 6 },
    },
    {
      type: 'tone',
      freq: 880,
      at: 0.36,
      gain: -1,
      partials: [
        [1, 1, 1],
        [2, 0.096, 0.55],
        [3, 0.024, 0.35],
      ],
      env: { attack: 0.004, decay: 0.1, curve: 6 },
    },
    {
      type: 'tone',
      freq: 1318.51,
      at: 0.45,
      gain: -2,
      partials: [
        [1, 1, 1],
        [2, 0.096, 0.55],
        [3, 0.024, 0.35],
      ],
      env: { attack: 0.004, decay: 0.2, curve: 6 },
    },
  ],
};

export const cue = {
  duration: 1.2,
  seed: 56,
  loudness: -17.5,
  lowpass: 6500,
  reverb: { mix: 0.18, decay: 0.9, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      freq: 587.33,
      at: 0,
      gain: 0,
      fm: { ratio: 1, index: { from: 1.4, to: 0.15, time: 0.25 } },
      partials: [
        [1, 1, 1],
        [2, 0.12, 0.5],
      ],
      env: { attack: 0.003, decay: 0.5, curve: 5 },
    },
    {
      type: 'tone',
      freq: 739.99,
      at: 0.11,
      gain: -1,
      fm: { ratio: 1, index: { from: 1.4, to: 0.15, time: 0.275 } },
      partials: [
        [1, 1, 1],
        [2, 0.12, 0.5],
      ],
      env: { attack: 0.003, decay: 0.55, curve: 5 },
    },
    {
      type: 'tone',
      freq: 880,
      at: 0.22,
      gain: -2,
      fm: { ratio: 1, index: { from: 1.4, to: 0.15, time: 0.4 } },
      partials: [
        [1, 1, 1],
        [2, 0.12, 0.5],
      ],
      env: { attack: 0.003, decay: 0.8, curve: 5 },
    },
  ],
};

export const ding = {
  duration: 1.6,
  seed: 143,
  loudness: -16,
  lowpass: 8500,
  reverb: { mix: 0.25, decay: 1.4, predelay: 0.01, damp: 6500 },
  layers: [
    {
      type: 'tone',
      freq: 1318.51,
      at: 0,
      gain: 0,
      partials: [
        [1, 1, 1],
        [2, 0.128, 0.55],
        [3, 0.032, 0.35],
      ],
      env: { attack: 0.004, decay: 1.4, curve: 6 },
    },
    {
      type: 'tone',
      freq: 659.26,
      at: 0,
      gain: -14,
      partials: [
        [1, 1, 1],
        [2, 0.048, 0.55],
        [3, 0.012, 0.35],
      ],
      env: { attack: 0.004, decay: 1, curve: 6 },
    },
  ],
};

export const halo = {
  duration: 0.36,
  seed: 23,
  loudness: -19,
  lowpass: 7500,
  reverb: { mix: 0.18, decay: 0.6, predelay: 0.01, damp: 5500 },
  layers: [
    {
      type: 'tone',
      freq: { from: 659.26, to: 679.0378, time: 0.08 },
      fm: { ratio: 2, index: { from: 0.35, to: 0, time: 0.12 } },
      env: { attack: 0.006, decay: 0.26, curve: 5 },
    },
    {
      type: 'tone',
      freq: 987.77,
      at: 0.014,
      gain: -17,
      env: { attack: 0.006, decay: 0.16, curve: 5 },
    },
  ],
};

export const shrug = {
  duration: 0.55,
  seed: 43,
  loudness: -18,
  lowpass: 5500,
  reverb: { mix: 0.12, decay: 0.5, predelay: 0.01, damp: 4500 },
  layers: [
    {
      type: 'tone',
      freq: 659.26,
      at: 0,
      gain: 0,
      partials: [
        [1, 1, 1],
        [2, 0.096, 0.55],
        [3, 0.024, 0.35],
      ],
      env: { attack: 0.006, decay: 0.22, curve: 6 },
    },
    {
      type: 'tone',
      freq: 523.25,
      at: 0.12,
      gain: 0,
      partials: [
        [1, 1, 1],
        [2, 0.096, 0.55],
        [3, 0.024, 0.35],
      ],
      env: { attack: 0.006, decay: 0.32, curve: 6 },
    },
  ],
};

export const wrap = {
  duration: 0.3,
  seed: 244,
  loudness: -19,
  lowpass: 7000,
  reverb: { mix: 0.08, decay: 0.25, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      freq: 880,
      partials: [
        [1, 1, 1],
        [2, 0.1, 0.6],
      ],
      env: { attack: 0.005, hold: 0.04, decay: 0.05, curve: 5 },
    },
    {
      type: 'tone',
      freq: 587.33,
      at: 0.11,
      partials: [
        [1, 1, 1],
        [2, 0.1, 0.6],
      ],
      env: { attack: 0.005, hold: 0.05, decay: 0.09, curve: 5 },
    },
  ],
};

export const nib = {
  duration: 0.08,
  seed: 13,
  loudness: -21,
  lowpass: 8000,
  reverb: { mix: 0.06, decay: 0.18, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      freq: { from: 1240, to: 980, time: 0.008, curve: 3 },
      at: 0,
      gain: 0,
      env: { attack: 0.0015, decay: 0.028, curve: 6 },
    },
    {
      type: 'tone',
      freq: { from: 620, to: 560, time: 0.006, curve: 3 },
      at: 0,
      gain: -15,
      env: { attack: 0.0015, decay: 0.02, curve: 6 },
    },
  ],
};

export const dot = {
  duration: 0.1,
  seed: 25,
  loudness: -21,
  lowpass: 7000,
  reverb: { mix: 0.08, decay: 0.25, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      freq: { from: 866.8, to: 880, time: 0.015 },
      env: { attack: 0.002, decay: 0.07, curve: 5 },
    },
  ],
};

export const dawn = {
  duration: 0.9,
  seed: 81,
  loudness: -17,
  lowpass: 7000,
  reverb: { mix: 0.22, decay: 1, predelay: 0.01, damp: 5500 },
  layers: [
    {
      type: 'tone',
      wave: 'triangle',
      freq: { from: 392, to: 523.25, time: 0.3, curve: 2 },
      filter: { type: 'lowpass', freq: { from: 900, to: 4500, time: 0.35 }, q: 0.6 },
      env: { attack: 0.12, rise: 1.4, decay: 0.6, curve: 4 },
    },
    {
      type: 'tone',
      freq: { from: 587.33, to: 783.99, time: 0.3, curve: 2 },
      gain: -9,
      env: { attack: 0.14, rise: 1.4, decay: 0.55, curve: 4 },
    },
    {
      type: 'tone',
      freq: 1046.5,
      at: 0.18,
      gain: -20,
      env: { attack: 0.08, decay: 0.5, curve: 5 },
    },
  ],
};

export const dusk = {
  duration: 0.85,
  seed: 82,
  loudness: -18,
  lowpass: 6000,
  reverb: { mix: 0.2, decay: 0.9, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'tone',
      wave: 'triangle',
      freq: { from: 523.25, to: 392, time: 0.4, curve: 2 },
      filter: { type: 'lowpass', freq: { from: 4500, to: 800, time: 0.5 }, q: 0.6 },
      env: { attack: 0.02, decay: 0.7, curve: 4 },
    },
    {
      type: 'tone',
      freq: { from: 783.99, to: 587.33, time: 0.4, curve: 2 },
      gain: -10,
      env: { attack: 0.02, decay: 0.55, curve: 4 },
    },
  ],
};

export const seal = {
  duration: 0.14,
  seed: 83,
  loudness: -19,
  lowpass: 6500,
  reverb: { mix: 0.06, decay: 0.25, predelay: 0.01, damp: 5000 },
  layers: [
    {
      type: 'noise',
      color: 'pink',
      at: 0,
      gain: -8,
      punch: true,
      filter: [
        { type: 'bandpass', freq: 1000, q: 0.8 },
        { type: 'lowpass', freq: 2600, q: 0.5 },
      ],
      env: { attack: 0.001, decay: 0.01, curve: 6 },
    },
    {
      type: 'tone',
      freq: { from: 300, to: 220, time: 0.02, curve: 3 },
      at: 0,
      gain: -4,
      env: { attack: 0.0015, decay: 0.05, curve: 6 },
    },
    {
      type: 'tone',
      freq: 783.99,
      at: 0.014,
      gain: -16,
      partials: [
        [1, 1, 1],
        [3.93, 0.16, 0.25],
        [9.2, 0.025, 0.1],
      ],
      env: { attack: 0.002, decay: 0.03, curve: 6 },
    },
  ],
};
