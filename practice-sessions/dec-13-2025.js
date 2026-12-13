setCps(125/60/4)
await import('https://glossing.dev/scripts.js')

// ten even steps per cycle, grouped 1 + 2 + 3 + 4 = 10.

$: n(`<
    [4@1 2@2 1@3 -1@4]
    [6@1 4@2 2@3  0@4]
    [5@1 4@2 2@3  1@4]
    [4@1 1@2 0@3 -3@4]
    [2@1 4@2 5@3  7@4]
    [9@1 7@2 5@3  3@4]
    [8@1 5@2 3@3  1@4]
    [2@1 3@2 1@3 -1@4]
  >`)
  .scale("F4:major")
  .layer(
    x => x.s("piano"),
    x => x.s("sine").adsr(".02:.3:.5:.4").gain(.5)
  )
  .velocity(".6@1 .45@2 .5@3 .4@4")
  .glide(perlin.range(.01, .015))
  .room(.7).roomsize(4)
  .gain(.8)

$: n(`<
    [ 0@4  2@3  4@2  5@1]
    [ 2@4  4@3  6@2  5@1]
    [ 3@4  5@3  4@2  2@1]
    [-1@4  1@3  4@2  3@1]
    [ 2@4  0@3 -2@2 -3@1]
    [-4@4 -2@3  0@2  2@1]
    [ 1@4  3@3  5@2  4@1]
    [-1@4  1@3  3@2  4@1]
  >`)
  .scale("F3:major")
  .s("gm_acoustic_bass")
  .transpose(-12)
  .velocity(".42@4 .35@3 .38@2 .3@1".add(rand.range(-.05, .05)))
  .nudge(rand.range(0, .012))
  // .pan(sine.range(.35, .6).slow(8).early(4))
  // .room(.75).roomsize(4)
  // .delay(.3).delaytime(.4).delayfeedback(.2)
  .gain(1)

// Strings pad: one chord per bar, kept under the melody and above the bass
$: chord("<Fmaj7 Am7 Bbmaj7 C Dm7 Bbmaj7 Gm7 C7>")
  .voicing()
  .anchor("e4")
  .orbit(2)
  .layer(
    x => x.s("gm_string_ensemble_1"),
    x => x.s("gm_synth_strings_1").gain(.4)
  )
  .attack(.6).release(1.5)
  .velocity(perlin.range(.3, .4).slow(4))
  .lpf(sine.range(1200, 2800).slow(16))
  .room(.8).roomsize(5)
  .gain(.35)