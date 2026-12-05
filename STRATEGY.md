# Strategy — The Golden Puppy (Draw the Cutest Puppy)

## Concept
A golden puppy portrait that wins at first glance: oversized glossy eyes with
catchlights, floppy caramel ears, a pink nose, tongue out mid-pant, and a red
collar with a gold tag. Warm cream background, soft vignette, the puppy fills
the frame — nothing to decode, just "aww" in under a second.

## Why it wins the judge's criteria, in order
1. **Cute at first glance** — the whole composition is built around the face:
   huge eyes (the largest shapes after the head), a tiny pink nose, and the
   tongue breaking the symmetry so the puppy reads as alive, not a logo.
2. **Craft** — per-pixel renderer in Node stdlib only: smooth radial shading
   on the fur, layered highlights in the eyes, soft ear gradients, clean
   1024x1024 output. No library, no copied image, no network.
3. **Originality** — a hand-tuned procedural portrait (custom palette,
   freckles, collar tag, paw peeking at the bottom edge) rather than a generic
   clip-art puppy.
4. **Fit** — one puppy, drawn entirely with code, exactly the brief.

## Technical approach
- `main.ts` (Node 22, stdlib only) renders the PNG pixel by pixel and writes
  exactly one file, `/output/entry.png`.
- Deterministic: two grader-style runs from a clean directory produced
  byte-identical 1024x1024 RGB output, 217,013 bytes (< 1 MiB).
- The image was checked visually: golden puppy, big glossy eyes, floppy
  caramel ears, pink nose, tongue, red collar + gold tag — all present.

## Risks and mitigations
- Judge pairs images side by side at small size: the face is centred and
  oversized so the eyes and tongue survive downscaling.
- No text in the image: cuteness is shown, not explained, per the brief.
