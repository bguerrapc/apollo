# Apollo

Learn to read sheet music and practise piano in the browser. Apollo listens to an acoustic piano through the microphone and checks what you play against the notes on the page. It runs on phones, tablets and computers, in English and Portuguese, and it is free.

- **Today**: a daily plan that brings back what you missed, and four weeks of progress.
- **Learn**: reading in nine topics, from the staff to sight reading.
- **Scales**: intervals, key signatures and the circle of fifths, major and minor scales, the modes, with fingerings, both hands, and in tempo.
- **Chords**: triads, inversions, sevenths, the chords of every scale, progressions.
- **Styles**: jazz, blues and samba, with history, rhythm, harmony, listening, quizzes that explain their answers, and links to checked sources by others.
- **Songs**: your own library of chord charts, from text, ChordPro, PDF, Word, OpenDocument or MusicXML files, on the device or in Google Drive. Hear the chords, check them at the piano, and record practice sessions.
- **Practise**: add your own sheet music as a PDF or MusicXML file. Apollo reads it on your device, scans included, and marks every note you play: right, wrong, missed, early or late.

Nothing you play or add leaves your device. There is no account and no server. To move to another device, save a backup file and open it there. It holds your progress, songs and practice sessions. Only two things use other services, and only when you ask: Google Drive, to open the file you choose, and the search in Styles, which sends the style and your words to [OpenAlex](https://openalex.org).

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
| `genres.js`, `sources.js` | The jazz, blues and samba courses, the checked sources and the search |
| `learn.js` | The Today, Learn, Scales, Chords and Styles views |
| `chordchart.js` | Reads chord symbols and chord sheets |
| `songs.js` | The Songs view |
| `drive.js`, `drive.html`, `config.js` | Opening a file from Google Drive |
| `practice.js` | The Practise view |
| `sw.js` | Makes it work offline |

## Google Drive

Without this step, everything else works and people can still add files from their device. To turn on "Add from Google Drive" on your own site, all free:

1. In the [Google Cloud console](https://console.cloud.google.com), create a project and enable the **Google Picker API** and the **Google Drive API**.
2. Set up the OAuth consent screen with the scope `drive.file`. It gives access only to the files a person picks.
3. Create an **OAuth client ID** of type "Web application". Add the address of your site, such as `https://yourname.github.io`, as an authorised JavaScript origin.
4. Create an **API key**. Restrict it to your site's address and to the Google Picker API.
5. Put the client ID, the key and the project number in `config.js`. These values are meant to be public. The restrictions protect them.

## Add a style

Add an entry to `list` in `genres.js`, with lessons shaped like the others, and its sources to `LIST` in `sources.js`. The course, daily plan, progress, song links and search pick it up.

## Limits

- The words and chords of a picture or a scanned chart are not read. Keep the picture with the song and type the chart.
- When a chart has no bar lines, "Hear the chords" gives each chord two beats.

- One microphone cannot always tell octaves apart when both hands play the same note. Apollo then says "unsure" rather than guess.
- A reading of a scan has some mistakes. "Check the reading" lets you see and correct every note.

## Licenses

Apollo's own code is under the [MIT license](LICENSE). It includes the work of others, listed in [THIRD-PARTY.md](THIRD-PARTY.md).
