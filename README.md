# Guardian Hatch: examples

Guardian Hatch Lite is a free, real-time egg-hatch (gacha reveal) cutscene pack for web games: one 3.7 MB HTML file with three.js r160 inside, played through an iframe, with skip, an end event and sound cues. Commercial use is allowed.

These examples show how to host it: a plain HTML page, a React component and TypeScript types for the messages. The cutscene file itself is not included. You download it for free from itch.io: https://guardianhatch.itch.io/guardian-hatch-lite

![Guardian Hatch Lite, Common grade: the egg glows on the magic circle, breaks in soft light, and the rooster appears](media/lite_common.gif)

*Guardian Hatch Lite, Common grade.*

## Quick facts

| | |
|---|---|
| What it is | A ready-made egg-hatch (gacha reveal) cutscene for web games, drawn in real time with three.js |
| Cutscenes | 2: Dud (5.3 s) and Common (6.0 s) |
| File | One HTML file, 3.7 MB, three.js r160 inside, no network requests |
| How you use it | An iframe and four messages: `hatch:ready`, `hatch:play`, `hatch:skip`, `hatch:end`. No build step |
| Sound | None included. Timed cues tell your game when to play its own sounds |
| Your own model | A static GLB can take the rooster's place (beta) |
| Price and license | Free. Commercial use allowed. Not open source, and not for re-upload as an asset |
| Not included | Unity, Godot or Unreal files · gacha logic (odds, pity) · audio · video files |
| Made with AI | Yes: Gemini (pictures), Meshy (3D models), Claude (code and text) |
| Version | Checked with Lite 1.0 and 1.0.1 |

## How do I put it in my game?

1. **Get the free Lite file.** Download Guardian Hatch Lite from https://guardianhatch.itch.io/guardian-hatch-lite. No account is needed. Unzip it and copy `hatch_rooster_lite.html` into your game's web folder.

2. **Add an iframe.** `ui=0` hides the demo buttons and `autoplay=0` makes the cutscene wait for you.

   ```html
   <iframe id="hatch" src="hatch_rooster_lite.html?ui=0&autoplay=0"
           style="width:100%;aspect-ratio:16/9;border:0"></iframe>
   ```

3. **Play a grade and wait for the end.**

   ```js
   const frame = document.getElementById('hatch');
   const send = msg => frame.contentWindow.postMessage(msg, '*');

   window.addEventListener('message', e => {
     if (e.source !== frame.contentWindow || !e.data) return;
     const m = e.data;
     if (m.type === 'hatch:ready') send({ type: 'hatch:play', grade: 'common' });  // loaded
     if (m.type === 'hatch:end') showMyResultScreen(m);                            // finished or skipped (your own function)
   });

   mySkipButton.onclick = () => send({ type: 'hatch:skip' });   // mySkipButton: your own button
   ```

Wait for `hatch:ready` before you send anything. Messages sent earlier are ignored. Add your `message` listener before the iframe loads, or you can miss `hatch:ready`.

The page has to be served by a web server (for a quick test: `python -m http.server 8000`), not opened as a `file://` address.

### The examples

| Folder | What it is | How to run it |
|---|---|---|
| [`examples/vanilla/`](examples/vanilla/) | One HTML host page: Dud, Common and Skip buttons, a message log and a result window | Put `hatch_rooster_lite.html` next to `index.html`, serve the folder, open `index.html` |
| [`examples/react/`](examples/react/) | `HatchFrame.jsx`, a React component that wraps the iframe and its messages | Copy it into your project. With Vite, put `hatch_rooster_lite.html` in `public/` |
| [`types/`](types/) | `hatch-messages.d.ts`, TypeScript types for every message | Copy it into your project, or reference it from your `tsconfig.json` |

React in short:

```jsx
import { useRef } from 'react';
import HatchFrame from './HatchFrame.jsx';

export default function Pull() {
  const hatch = useRef(null);
  return (
    <>
      <HatchFrame
        ref={hatch}
        src="/hatch_rooster_lite.html"
        onReady={() => hatch.current.play({ grade: 'common' })}
        onEnd={m => console.log('show the result for', m.grade)}
      />
      <button onClick={() => hatch.current.skip()}>Skip</button>
    </>
  );
}
```

## Messages

| Direction | Message | Meaning |
|---|---|---|
| you → cutscene | `{ type: 'hatch:play', grade, spin, model }` | Play. `grade` is `'junk'` (Dud) or `'common'`. |
| you → cutscene | `{ type: 'hatch:skip' }` | Jump to the end pose. The end signal is still sent once. |
| you → cutscene | `{ type: 'hatch:model', url, height, footY, gloss, yaw }` | Use your own model (beta). |
| cutscene → you | `{ type: 'hatch:ready' }` | Loaded and ready to play. Sent once. |
| cutscene → you | `{ type: 'hatch:cue', cue, t, real, i }` | A moment for your sound. |
| cutscene → you | `{ type: 'hatch:end', … }` | The cutscene finished or was skipped. Sent once per play. |
| cutscene → you | `{ type: 'hatch:model:ready' }` or `{ type: 'hatch:model:error', message }` | Answer to `hatch:model`. |

`{ type: 'hatch:play' }` with no other fields replays the last cutscene. Dud's key is `'junk'`, and `'dud'` works too.

### What does `hatch:end` carry?

| Field | Value |
|---|---|
| `grade` | The grade that played: `'junk'` or `'common'`. |
| `beast` | Always `0` in Lite. |
| `length` | Always `'short'` in Lite. |
| `model` | `'custom'` if your own model played, `'default'` for the rooster. |
| `requested` | The grade you asked for, when Lite had to play Common instead. |
| `requestedLength` | `'tease'`, when you asked for the tease together with a grade that is not in Lite. |
| `lite` | `true`. |

Grades that are not in Lite still play. If you send `'rare'`, `'legend'` or `'mythic'`, Lite plays Common, prints one line in the console and reports `requested` in the end signal. So you can wire up every tier now. With the full version's file in place, the same messages play the real Rare and Legendary cutscenes.

### When do I play my sounds?

Lite has no audio. Each `hatch:cue` carries `cue` (the name) and `real` (seconds after play started, at normal speed).

| Cue | What happens | Dud | Common |
|---|---|---|---|
| `break` | The egg breaks. | 2.14 | 2.90 |
| `appear` | The rooster appears. | 2.34 | 3.85 |
| `crow` | The rooster crows. | 3.53 | – |
| `end` | The end signal. | 5.30 | 6.00 |

Start your sounds from the cue messages, not from your own timers: when the device is slow or the tab is in the background, the cutscene clock slows down or pauses, and the cues stay in step with the picture. `hatch:skip` passes the remaining cues silently and then sends the end. The `end` cue arrives right after `hatch:end`, also after a skip. Use one of the two.

### URL options

| Option | What it does |
|---|---|
| `ui=0` | Hides the demo buttons. |
| `autoplay=0` | Does not play on load. The cutscene waits for `hatch:play`. |
| `q=low` | Lower quality for weaker devices: pixel ratio 1 and a lighter glow. |
| `spin=1` | Turns the end spin on by default. |
| `grade=junk` or `grade=common` | The grade that plays on load. |
| `mymodel=…` | Your own model. See the README in the download. |

The cutscene keeps drawing after it ends: the rooster stands on the magic circle and keeps breathing. When you move on to your result screen, hide or remove the iframe. Removing it is the sure way to stop the drawing.

## FAQ

**Is there a ready-made gacha or egg-hatch cutscene for three.js web games?**
Yes. That is what Guardian Hatch is. Lite is the free part: two cutscenes in one HTML file that you load in an iframe. The full version adds a Rare tier and five Legendary themes.

**Can I use it in a commercial game?**
Yes. Lite is free for commercial and non-commercial projects, with no fee and no royalty. You can't sell it or re-upload it as an asset. The full text is in `LICENSE.txt` in the download.

**Does it work with my engine or framework?**
It runs inside an iframe, so it does not depend on what your game is built with. Any game that runs in a web page can host it. So far we have tested it from plain HTML and React. It is not a Unity, Godot or Unreal package and can't be imported into those editors.

**Is it a loot box or chest opening animation?**
It does the same job, the moment the player learns what they got, but the container is an egg on a magic circle. The egg can't be swapped for a chest in this version.

**Can my own character come out of the egg?**
Yes (beta). Send `hatch:model` with the address of your GLB file and it is revealed the same way: light, then a pale statue, then colour. Static pose only. The README in the download lists the limits.

**How heavy is it, and does it run on phones?**
The whole pack is one 3.7 MB file. `q=low` lowers the quality for weaker devices. We do not publish frame-rate numbers: run the demo on the itch.io page on the devices you care about.

**Does it roll the gacha (odds, pity, inventory)?**
No. Your game decides the result. Guardian Hatch plays the reveal, lets the player skip it, and sends one end event (`hatch:end`) so your code can show the result screen.

**Was it made with AI?**
Yes. Pictures: Gemini. 3D models: Meshy. Code and documents: written by Claude under a person's direction. The download includes `AI-DISCLOSURE.txt`.

**Why is the cutscene file not in these examples?**
Its license does not allow re-uploading or redistributing it. Download it from itch.io instead. It is free and needs no account.

## Build it yourself, or use a kit?

| | Build it yourself in three.js | Guardian Hatch | A gacha kit for Unity or Godot |
|---|---|---|---|
| Runs in a plain web page | Yes | Yes | Only through that engine's web export |
| What you write | Shaders, particles, camera moves, timing, skip handling | An iframe and four messages | Depends on the kit |
| The look | Yours | Ours: an egg, a magic circle and (full version) a giant guardian. Your own GLB can be the result (beta) | The kit's |
| Tiers | As many as you build | Lite: 2 · Full: 4 tiers, 8 cutscenes | Depends on the kit |
| Gacha logic (odds, pity) | Yours | Not included | Often included |
| Good fit when | You want a look nobody else has, or you want to learn | You want a reveal working in a web game today | Your game is made in that engine |

## License and AI

- **The example code in these examples** (`examples/`, `types/`) is under the MIT License. See [`LICENSE`](LICENSE).
- **The cutscene file** (`hatch_rooster_lite.html`) is not part of these examples and is not MIT. It comes from itch.io under the Guardian Hatch Lite license (`LICENSE.txt` in the download): free for your own free or commercial projects, not for re-upload or resale as a file or asset.
- **The preview GIF** (`media/lite_common.gif`) is recorded from the Lite cutscene and is not under the MIT License.
- **three.js** (r160, MIT) is inside the cutscene file. Its notice is in `THIRD-PARTY-NOTICES.txt` in the download.
- **AI:** Made with AI tools (Gemini pictures, Meshy models, Claude code). This README and the examples were written by Claude too, under the developer's direction. `AI-DISCLOSURE.txt` in the download lists each part.

## Get it

- Guardian Hatch Lite (free): https://guardianhatch.itch.io/guardian-hatch-lite
- Guardian Hatch, the paid full version (adds Rare and five Legendary themes with a giant guardian, 8 cutscenes in all, and answers the same messages): https://guardianhatch.itch.io/guardian-hatch
- Questions and bug reports, about the examples or the cutscene: the comments on the itch.io page.
