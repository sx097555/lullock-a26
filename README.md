# Lantern Wheel — Lullock

Turn the lantern wheel until every little lantern hangs above its moth.

A slow bedtime puzzle for one tired adult: turn the three rings until they
settle, and the wood grows darker and quieter as they do. When every ring is
settled, a short breathing cue closes the session. There is no score, no
timer, no fail state and no fast action.

## How to open it

Serve the `game/` folder with any static server, then open `index.html` in
desktop Chrome. For example:

```sh
cd game && python3 -m http.server 8000
```

then open http://localhost:8000/index.html

## How to play

- **Drag** left or right to turn the chosen ring; **click a ring** to choose it.
- **← / →** nudge the chosen ring; **1 2 3** pick a ring; **R** begins again.
- A ring settles when its marks line up with home, with a soft chime.
- When all three rings are settled, follow the breathing circle: breathe in
  as it grows, breathe out as it shrinks. Then sleep well.

All art is drawn in code and all sound is synthesised live with WebAudio.
Nothing is loaded over the network.
