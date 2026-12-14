import { useEffect, useState } from 'react';

// Counts from 0 to `target` each time `active` turns on.
export function useCountUp(target, active, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    let raf;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return active ? value : 0;
}

// Types and deletes each word in turn.
export function useTypewriter(words, { type = 70, erase = 35, hold = 1600 } = {}) {
  const [state, setState] = useState({ word: 0, chars: 0, deleting: false });

  useEffect(() => {
    const full = words[state.word];
    let delay = state.deleting ? erase : type;
    if (!state.deleting && state.chars === full.length) delay = hold;

    const id = setTimeout(() => {
      setState((s) => {
        const w = words[s.word];
        if (!s.deleting && s.chars === w.length) return { ...s, deleting: true };
        if (s.deleting && s.chars === 0) return { word: (s.word + 1) % words.length, chars: 0, deleting: false };
        return { ...s, chars: s.chars + (s.deleting ? -1 : 1) };
      });
    }, delay);
    return () => clearTimeout(id);
  }, [state, words, type, erase, hold]);

  return words[state.word].slice(0, state.chars);
}
