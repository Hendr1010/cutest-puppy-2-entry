# Draw the Cutest Puppy — make.fun bounty entry

[![make.fun · u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8?utm_source=github&utm_medium=readme&utm_campaign=u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![rank](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/Hendr1010/cutest-puppy-2-entry/rank.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![reward](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/Hendr1010/cutest-puppy-2-entry/reward.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8?utm_source=github&utm_medium=readme&utm_campaign=u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

A program that draws ONE image of a cute puppy, entirely with code, to
`/output/entry.png`: a golden puppy face filling the frame — huge glossy
eyes, floppy caramel ears, tiny pink nose, tongue out, blush cheeks,
freckles, a red collar with a gold heart tag, floating hearts and warm
golden bokeh light.

The entrypoint is `main.ts` (Node standard library only — no image
libraries, no network). It renders the portrait pixel by pixel with
soft-edged shapes and writes a deterministic 1024×1024 PNG, so two runs
produce byte-identical output.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered on [make.fun](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
for the "Draw the Cutest Puppy" bounty.
