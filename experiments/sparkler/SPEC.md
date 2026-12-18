# Sparkler (experimental)

Experimental spec. Ignores `DESIGN.md` on purpose. Not for apps unless promoted. Refs #24.

Mood: a toy at night with one bright light. Celebrating at dusk.

**Hero is 3D.** The main subject is a real-time 3D toy (three.js, glossy vinyl, bloom). See `scene.js`: built from rounded primitives (no catalogue model fitted the toy look).

## Rules

1. **Night field.** Backgrounds are deep indigo, darker at the top, with a hint of violet at the horizon.
2. **Toy surfaces.** Things look like soft vinyl: rounded, chunky and glossy. Use one highlight at the top-left and a darker shade at the bottom-right. No outlines.
3. **One light source per view.** It's the spark: white-gold, with glow and falling particles. Everything else is lit warm from that side.
4. **Hero is yellow.** The main element (main button, hero card) is duck-yellow. Red-orange is for its parts: caps, tips and the action edge.
5. **Bokeh depth.** Secondary content sits behind a blur, with soft out-of-focus dots of light. Only the hero is sharp.
6. **Cool attitude.** Dark glass (the sunglasses) for overlays and sheets: near-black, translucent, with a rim highlight.
7. **Motion = ignition.** Things appear with a short flare (scale 0.9→1, glow 0→1→0.4, 300 ms). Particles may drift down slowly.
8. **Type.** Rounded and heavy for headings (Fredoka, 600). Body text in Nunito. Body text is warm white, never pure white.

9. **Full skeuomorphism.** Every control is a physical object with thickness:
   - Raised parts (buttons, cards, chips) show a visible side wall under them, a glossy highlight at the top, and shade at the bottom.
   - Pressing a part sinks it into its wall. Nothing just changes colour.
   - Wells (inputs, toggle tracks, slider grooves) are cut into the surface, with an inner shadow.
   - Knobs and slider thumbs are lit balls. A toggle that is on glows with spark light.
   - Panels are smoked lenses in a black rim, with a diagonal glare across them.
   - Cards tilt toward the pointer.

## Tokens

See `tokens.css`. Preview: `specimen.html`.
