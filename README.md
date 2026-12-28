# Apollo

Learn to read sheet music and practise piano in the browser. Apollo listens to an acoustic piano through the microphone and checks what you play against the notes on the page. It runs on phones, tablets and computers, in English and Portuguese, and it is free.

- **Today**: a daily plan that brings back what you missed, and four weeks of progress.
- **Learn**: reading in nine topics, from the staff to sight reading.
- **Scales**: intervals, key signatures and the circle of fifths, major and minor scales, the modes, with fingerings, both hands, and in tempo.
- **Chords**: triads, inversions, sevenths, the chords of every scale, progressions.
- **Practise**: add your own sheet music as a PDF or MusicXML file. Apollo reads it on your device, scans included, and marks every note you play: right, wrong, missed, early or late.

Nothing you play or add leaves your device. There is no account and no server.

## Run it

It is a plain static site with no build step. Serve the folder with any web server, for example `python3 -m http.server`, and open it over `https` or on `localhost`, because browsers only allow the microphone there.

After changing one of the large files listed under `FIXED` in `sw.js`, change the name in `CACHE`, so that devices fetch it again.

## How it is put together

| File | What it does |
| --- | --- |
| `listen.js` | Finds each strike in the sound, works out which notes were played, and lines them up with the score |
| `reader.js` | Reads PDFs exported from music software (Sibelius, Finale, MuseScore, Dorico, LilyPond) |
| `scan.js`, `scan/` | Reads scanned pages with a neural network that runs in the browser |
| `core.js` | Staff drawing, the piano sound, the keyboard, the microphone |
| `lessons.js`, `scales.js`, `chords.js` | The courses and the music theory behind them |
| `learn.js` | The Today, Learn, Scales and Chords views |
| `practice.js` | The Practise view |
| `sw.js` | Makes it work offline |

## Limits

- One microphone cannot always tell octaves apart when both hands play the same note. Apollo then says "unsure" rather than guess.
- A reading of a scan has some mistakes. "Check the reading" lets you see and correct every note.

## Licenses

Apollo's own code is under the [MIT license](LICENSE). It includes the work of others, listed in [THIRD-PARTY.md](THIRD-PARTY.md).
