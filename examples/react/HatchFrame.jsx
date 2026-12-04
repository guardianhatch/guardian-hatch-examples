// HatchFrame: a React component that hosts Guardian Hatch Lite in an iframe.
//
// Get hatch_rooster_lite.html for free from https://guardianhatch.itch.io/guardian-hatch-lite
// (no account needed). With Vite, put it in public/ and use src="/hatch_rooster_lite.html".
//
// Usage:
//   const hatch = useRef(null);
//   <HatchFrame ref={hatch}
//               onReady={() => hatch.current.play({ grade: 'common' })}
//               onCue={c => c.cue === 'break' && playMySound()}
//               onEnd={m => showMyResult(m.grade)} />
//   <button onClick={() => hatch.current.skip()}>Skip</button>
//
// Example code: MIT License (see LICENSE in the top folder of these examples).
// hatch_rooster_lite.html is not part of these examples and has its own license.

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const HatchFrame = forwardRef(function HatchFrame(
  {
    src = '/hatch_rooster_lite.html',
    query = 'ui=0&autoplay=0', // ui=0 hides the demo buttons, autoplay=0 waits for play()
    onReady,                   // () => void, once the cutscene can play
    onCue,                     // (cue) => void, { type: 'hatch:cue', cue, t, real, i }
    onEnd,                     // (end) => void, { type: 'hatch:end', grade, beast, length, model, ... }
    onModel,                   // (answer) => void, hatch:model:ready or hatch:model:error
    title = 'Hatch cutscene',
    style,
    ...rest
  },
  ref,
) {
  const frameRef = useRef(null);
  const readyRef = useRef(false);
  const handlers = useRef({});
  handlers.current = { onReady, onCue, onEnd, onModel };

  const url = query ? src + (src.includes('?') ? '&' : '?') + query : src;

  // A new src loads a new cutscene, which sends hatch:ready again.
  useEffect(() => { readyRef.current = false; }, [url]);

  useEffect(() => {
    function onMessage(e) {
      const frame = frameRef.current;
      if (!frame || e.source !== frame.contentWindow) return; // only our iframe
      const m = e.data;
      if (!m || typeof m !== 'object' || typeof m.type !== 'string') return;
      const h = handlers.current;
      if (m.type === 'hatch:ready') { readyRef.current = true; h.onReady && h.onReady(); }
      else if (m.type === 'hatch:cue') h.onCue && h.onCue(m);
      else if (m.type === 'hatch:end') h.onEnd && h.onEnd(m);
      else if (m.type === 'hatch:model:ready' || m.type === 'hatch:model:error') h.onModel && h.onModel(m);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useImperativeHandle(ref, () => {
    // Messages sent before hatch:ready are ignored by the cutscene, so send() returns false then.
    const send = msg => {
      const w = frameRef.current && frameRef.current.contentWindow;
      if (!w || !readyRef.current) return false;
      w.postMessage(msg, '*');
      return true;
    };
    return {
      play: (options = {}) => send({ type: 'hatch:play', ...options }), // { grade: 'junk' | 'common', spin, model }
      skip: () => send({ type: 'hatch:skip' }),
      setModel: (options = {}) => send({ type: 'hatch:model', ...options }), // { url, height, footY, gloss, yaw }; no url = back to the rooster
      get ready() { return readyRef.current; },
    };
  }, []);

  return (
    <iframe
      ref={frameRef}
      src={url}
      title={title}
      style={{ width: '100%', aspectRatio: '16 / 9', border: 0, display: 'block', ...style }}
      {...rest}
    />
  );
});

export default HatchFrame;
