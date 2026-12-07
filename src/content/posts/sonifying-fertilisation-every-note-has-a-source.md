---
title: "Sonifying fertilisation: every note says how it is known"
description: "Genesis is five minutes of music from sperm to the embryo's heartbeat, rebuilt in Rust so that every note names its data, its model or its assumption."
pubDate: 2026-12-08
tags: [sonification, rust, lean4, music]
repo: fertilization-sonification
series: "Frequencies of Life"
draft: true
---

With eight cells, the embryo in my piece sounds eight harmonics of a low C; with sixteen it sounds sixteen, and the top of the stack is exactly one octave higher. I did not choose that octave by ear: it follows from the mapping, and a Lean proof says so.

The piece is called Genesis: five minutes of music in four movements, from the beating of sperm tails to the embryo's heartbeat. It began as a Python script. This post is about rebuilding it so that every note in it answers one question: how is this known?

## The idea: three kinds of sound, all labelled

Nothing in Genesis is a recording. Fertilisation makes no sound we could hear; the piece translates numbers into sound. So each sound has to say where its numbers come from, and there are three honest answers.

**Measured.** In the third movement a struck bar marks the 8-cell stage at 61.51 hours after insemination. That is the mean time for human embryos in a time-lapse study (Lorenzo Rodríguez et al. 2026, *JBRA Assisted Reproduction* 30(2):258–267, [doi:10.5935/1518-0557.20260005](https://doi.org/10.5935/1518-0557.20260005)). The piece reads it from the project's dataset, which carries the DOI.

**Modelled.** The second movement follows a model of the egg's calcium oscillations. Its spike times are outputs of that model, not measurements, and the score marks them `(model)`.

**Assumed.** A few sounds carry no data at all: a faint tick at every real hour, a second and slower heartbeat at 72 beats a minute, the random notes inside a burst of chimes. Each has its own entry in the claims ledger, as an assumption or as ornament. In the manifest the ticks and the burst's chimes cite those entries; the score marks the second heartbeat `(assumed)` and calls the tick a context cue. A swell, a noise bed and a held chord carry no data either; the README lists them, and their layers cite no claim. The score is finer still: it marks a random draw `(drawn)` and a heart rate between two measured medians `(interpolated)`.

The discrete notes go through sonification-core, the library from the last post, so each one gets an entry in a manifest. Sustained sounds (a drone, a pad, a held chord) have no place in that manifest format yet. They are kept as render settings in a second file, with the claim ids of the data that drives them.

## The code

`compose` makes no audio. It returns the notes, the render settings and the score as data; `render` turns them into files, and `check` compares the files with each other. This is from the README, in Python:

```python
import fertilization_sonification as fs

piece = fs.compose({"species": "mouse", "seed": 7})  # any of the options; fs.compose() is the released piece
print(piece["info"]["title"], len(fs.events(piece)))  # Genesis (mouse egg activation) 255

brief = {"approach_seconds": 6, "activation_seconds": 6, "cleavage_seconds": 6, "heart_seconds": 6, "sample_rate": 2000}
out = fs.render(fs.compose(brief))  # a dict: "manifest", "manifest_json", "stem_wav", "wav" and "record"
print(fs.check(out["record"], out["manifest_json"], out["stem_wav"], out["wav"])["pass"])  # True
```

And this is the 8-cell chime as the manifest of the released piece records it:

```json
{
  "real_s": 221436.0,
  "value": 8.0,
  "claim": "bio:HUMAN-EMBRYO-T8",
  "audio_s": 197.17810485978052,
  "hz": 1046.5022612023945,
  "gain_db": -18.416375079047505,
  "pan": 0.0,
  "dur_s": 2.0,
  "instrument": {
    "kind": "modal_chime",
    "brightness": 0.8
  }
}
```

221,436 seconds is 61.51 hours. The value is the cell count. And 1046.5 Hz is the sixteenth harmonic of C2: the chime of a stage sounds one octave above that stage's top harmonic.

A command-line tool, `genesis`, writes five files: the full mix, the notes alone, the manifest, the record of the render settings, and the score. `genesis check` then confirms that they belong together. On the build that rendered them, the manifest's notes render to the stem byte for byte, and the settings plus the notes render to the full mix byte for byte.

## The proof

The climb through the harmonic series is where a proof pays off, because it is the claim a listener hears. In Lean 4:

```lean
theorem harmonic_ladder {f0 : ℝ} (hf0 : 0 < f0) :
    (∀ m n : ℕ, 0 < n → ratio (harmonic f0 m) (harmonic f0 n) = (m : ℝ) / n) ∧
      ∀ n : ℕ, 0 < n → cents (harmonic f0 n) (harmonic f0 (2 * n)) = 1200
```

In plain English: for any base frequency above zero and any harmonic number n of at least 1, harmonics m and n stand in the ratio m to n, and harmonic 2n lies exactly 1200 cents, one octave, above harmonic n. The piece sounds harmonics 1 to N for N cells (my choice, not a theorem), so each doubling of the cell count puts the top of the stack an octave higher, whichever note I had picked for one cell. The proof calls pitch-math's `cents_octave` rather than proving the octave again.

Five more theorems cover other formulas of the mapping: where the time compression of the second and third movements puts every real time; that a note timed in seconds and a harmonic timed in hours start together; that a stage's chime sounds harmonic 2n; that heartbeats are 60/bpm seconds apart, closer for a faster heart; and that the gestational age in the last movement never leaves the two weeks it runs between, which the piece sets to the first and last weeks the dataset covers. All six build in CI with Mathlib, with no `sorry` and only Lean's standard axioms. The rest of the mapping, such as how calcium sets the pad's brightness, is written down as assumptions and tested, not proved.

## The evidence: is it still the same piece?

The oracle for the test vectors is the earlier Python script, kept in its own shape but changed in the ways the README lists: SplitMix64 in place of numpy's random generator, the dataset's values, and a separate Python version of the part of sonification-core the piece uses. It never calls the Rust code. I wrote both, so it is a second implementation, not a second opinion. The Rust crate, the Python bindings and the WebAssembly build reproduce the 13 cases it writes, and all three reject the same 43 invalid inputs. For four short pieces the cases include the SHA-256 of both WAV files.

Then I compared the new render with the earlier file. Same length, same peak, the same 67 rows in the score. But measured against the second movement, the first and third were about 1.9 and 2.7 dB quieter than in the earlier file. Was that a level bug in the port?

I found none: on a short piece the mix agrees with the oracle within 1e-9. The likelier reason is worth knowing. The piece is made of long steady tones, and the reverb's impulse response is random noise. Such a reverb lifts some steady tones and lowers others by a few dB, and a new generator means a new draw. Rendered with the seeds 0 to 12, on one machine and outside the tests, the third movement sat anywhere from 5.8 to 10.5 dB below the second. The earlier file's third movement sits inside that range, so it looks like another draw, and most of the difference is the reverb's. A balance I had taken for a property of the piece was partly an accident of one seed, and the README now says so, with the numbers.

## What this does not show

- **Not a recording, and not health.** The piece translates data into sound. Nothing here says that any sound is good for anyone.
- **Not all measured.** The second movement is a model of the egg, and even its human preset takes the order of the activation events and the summing of CaMKII activity from mouse experiments. After 8 cells the dataset has no division times: the 12-, 16-, 24- and 32-cell stages, the octave of my opening included, sit at times I assumed, and the score marks them `(assumed)`. The last movement begins where the data begin, at week 6 of gestation in human pregnancies (Ouyang et al. 2020, *BMC Pregnancy and Childbirth* 20:533, [doi:10.1186/s12884-020-03186-2](https://doi.org/10.1186/s12884-020-03186-2)), not at the heart's first beat. Only the five weekly medians are measured: every rate the piece plays lies between two of them and is interpolated. The second heartbeat is an artistic assumption with no record behind it.
- **Not timing from the whole sound.** sonification-core can find notes in audio and recover the data's times. For Genesis that works for each layer of notes rendered alone, with one exception: of the 33 overlapping chimes in one burst it finds 2. In the stem of all notes together, where held voices and ringing bars overlap, it finds 204 of the 256 (one full-length run on Windows, outside CI).
- **Not floating point.** The proofs are about exact real numbers. Equal bytes across builds are checked in CI on short pieces at low sample rates, not guaranteed. The full-length piece is not rendered in CI: I rendered and checked it on one Windows machine.
- **Not a finished player.** The repository has a plain example page that renders and plays the piece in the browser. At the full sample rate it needs about a gigabyte of memory.

## Try it

The crate, the `genesis` tool, the Python and WebAssembly bindings, the oracle, the golden vectors and the Lean proofs are at [github.com/chethandvg/fertilization-sonification](https://github.com/chethandvg/fertilization-sonification). The hub page lists every claim and how it is known: [/frequencies-of-life/repos/fertilization-sonification/](/frequencies-of-life/repos/fertilization-sonification/).

Next in the series: a shared design system, and a proper player for Genesis that shows the score and the claims beside the sound.
