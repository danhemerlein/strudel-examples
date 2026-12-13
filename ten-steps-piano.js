setCps(125/60/4)
await import('https://glossing.dev/scripts.js')

// 10 even steps per bar, grouped 1 + 2 + 3 + 4 = 10, in both sections.
// Each section is 8 bars; the song plays A then B and loops.

// ---------- Melody ----------

const melodyA = n(`<
    [4@1 2@2 1@3 -1@4]
    [6@1 4@2 2@3  0@4]
    [5@1 4@2 2@3  1@4]
    [4@1 1@2 0@3 -3@4]
    [2@1 4@2 5@3  7@4]
    [9@1 7@2 5@3  3@4]
    [8@1 5@2 3@3  1@4]
    [2@1 3@2 1@3 -1@4]
  >`)
  .velocity(".6@1 .45@2 .5@3 .4@4")

// B: the melody arches up instead of falling, and moves towards D minor
const melodyB = n(`<
    [2@1 4@2 5@3  4@4]
    [3@1 5@2 7@3  6@4]
    [5@1 3@2 1@3  3@4]
    [2@1 1@2 -1@3 -5@4]
    [5@1 7@2 9@3  7@4]
    [8@1 7@2 5@3  3@4]
    [2@1 3@2 5@3  2@4]
    [6@1 4@2 3@3  1@4]
  >`)
  .velocity(".55@1 .45@2 .5@3 .4@4")

$: arrange([8, melodyA], [8, melodyB])
  .scale("F4:major")
  .layer(
    x => x.s("piano"),
    x => x.s("sine").adsr(".02:.3:.5:.4").gain(.5)
  )
  .glide(perlin.range(.01, .015))
  .room(.7).roomsize(4)
  .gain(.8)

// ---------- Bass ----------

const bassA = n(`<
    [ 0@4  2@3  4@2  5@1]
    [ 2@4  4@3  6@2  5@1]
    [ 3@4  5@3  4@2  2@1]
    [-1@4  1@3  4@2  3@1]
    [ 2@4  0@3 -2@2 -3@1]
    [-4@4 -2@3  0@2  2@1]
    [ 1@4  3@3  5@2  4@1]
    [-1@4  1@3  3@2  4@1]
  >`)
  .velocity(".42@4 .35@3 .38@2 .3@1".add(rand.range(-.05, .05)))

// B: starts each bar on the chord's root
const bassB = n(`<
    [-2@4  2@3  0@2 -1@1]
    [-4@4  0@3 -2@2 -3@1]
    [-6@4 -4@3 -2@2 -3@1]
    [-5@4 -1@3  1@2 -1@1]
    [-2@4  0@3  2@2  0@1]
    [-6@4 -2@3 -4@2 -5@1]
    [-4@4 -2@3  0@2  2@1]
    [-3@4  1@3  3@2 -1@1]
  >`)
  .velocity(".42@4 .35@3 .38@2 .3@1".add(rand.range(-.05, .05)))

$: arrange([8, bassA], [8, bassB])
  .scale("F3:major")
  .s("gm_acoustic_bass")
  .transpose(-12)
  .nudge(rand.range(0, .012))
  // .pan(sine.range(.35, .6).slow(8).early(4))
  // .room(.75).roomsize(4)
  // .delay(.3).delaytime(.4).delayfeedback(.2)
  .gain(1)

// ---------- Strings pad ----------
// One chord per bar, kept under the melody and above the bass

$: chord(`<
    Fmaj7 Am7 Bbmaj7 C Dm7 Bbmaj7 Gm7 C7
    Dm7 Bbmaj7 Gm7 A7 Dm7 Gm7 Bbmaj7 C7
  >`)
  .anchor("e4") // must come before voicing() to take effect
  .voicing()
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

// ---------- iwrzwr visualizer bridge ----------
// Sends what's playing, plus the next two cycles, to the visualizer's Piano Roll and
// Bar Clock. Needs the visualizer running (npm start in iwrzwr-visualizer).

let __iwrzwr = { t: 0, at: 0 }
all(x => x.onPaint((_, time, haps) => {
  const now = performance.now()
  if (now - __iwrzwr.at < 100) return
  const cps = __iwrzwr.at ? (time - __iwrzwr.t) / ((now - __iwrzwr.at) / 1000) : 0
  __iwrzwr = { t: time, at: now }
  const keep = ({ note, n, s, freq, gain, velocity, bank }) => ({ note, n, s, freq, gain, velocity, bank })
  fetch('http://127.0.0.1:5174/strudel', {
    method: 'POST', mode: 'no-cors',
    body: JSON.stringify({ time, cps, haps: haps.filter(h => h.whole).map(h => [+h.whole.begin, +h.whole.end, keep(h.value || {})]) }),
  }).catch(() => {})
}))
