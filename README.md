# Apollo

Learn to read sheet music and practise piano in the browser. Apollo listens to an acoustic piano through the microphone and checks what you play against the notes on the page. It runs on phones, tablets and computers, in English and Portuguese, and it is free.

- **Today**: your level, week and course at a glance, and a daily plan, for the days and minutes you choose, that brings back what you missed.
- **Piano Academy**: a course in seven modules and 56 lessons (reading, rhythm, the piano score, the keyboard, theory, technique, interpretation), with a repertoire, a library for your own method books, and achievements.
- **Scales**: intervals, key signatures and the circle of fifths, major and minor scales, the modes, with fingerings, both hands, and in tempo.
- **Chords**: triads, inversions, sevenths, the chords of every scale, progressions.
- **Styles**: jazz, blues and samba, with history, rhythm, harmony, listening, quizzes that explain their answers, and links to checked sources by others.
- **Songs**: your own library of chord charts, from text, ChordPro, PDF, Word, OpenDocument or MusicXML files, on the device or in Google Drive. Hear the chords, check them at the piano, and record practice sessions.
- **Practise**: add your own sheet music as a PDF, MusicXML or MIDI file. Play on an acoustic piano, a MIDI keyboard or the keys on the screen. Tap a note to see what it is, and write notes on the bars. Apollo reads it on your device, scans included, and marks every note you play: right, wrong, missed, early or late.

There is no server. Your sheet music, songs, practice sessions and progress stay on your device and, if you sign in with Google, in one file in your own Google Drive, which Apollo opens on any device you sign in on. On the way out it asks "Save your progress?", and yes writes that file and saves a copy on the device. Without signing in, save a backup file and open it on the other device. Other services are used only when you ask: Google, to sign in and to open files from Drive, and the search in Styles, which sends the style and your words to [OpenAlex](https://openalex.org).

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
| `learn.js` | The Today, Piano Academy, Scales, Chords and Styles views, the exercises, reviews and the daily plan |
| `academy-lessons.js`, `academy-course.js` | The lessons of the Piano Academy and the order of its modules. The course reuses the reading, scales and chords lessons, so progress is shared |
| `academy.js` | Repertoire, library, achievements, the teacher and the study plan |
| `library-data.js` | The catalogue of pieces and books: facts only, never their pages |
| `score.js` | Turns Apollo's own engravings and MIDI files into MusicXML |
| `chordchart.js` | Reads chord symbols and chord sheets |
| `songs.js` | The Songs view |
| `drive.js`, `drive.html`, `config.js` | Opening a file from Google Drive |
| `gate.js`, `login.html`, `account.js` | Signing in with Google, and the learner's file in Drive |
| `practice.js` | The Practise view |
| `sw.js` | Makes it work offline |

## Sign-in and Google Drive

Without this step there is no sign-in page, and everything else works. To turn it on for your own site, all free:

1. In the [Google Cloud console](https://console.cloud.google.com), create a project and enable the **Google Drive API**.
2. Set up the OAuth consent screen for **external** users, with the scope `drive.file`. It gives access only to files Apollo makes and files a person picks. Then publish the app ("In production"), or only the test users you list can sign in.
3. Create an **OAuth client ID** of type "Web application". Add the address of your site without a path, such as `https://yourname.github.io`, as an authorised JavaScript origin.
4. Put the client ID in `config.js`. The sign-in works from then on.

To also turn on "Add from Google Drive" in Songs, enable the **Google Picker API**, create an **API key** restricted to your site's address and to that API, and put the key and the project number in `config.js`. All these values are meant to be public. The restrictions protect them. Do not put a client secret there: Apollo does not need one.

How it behaves:

- The file is called `Apollo backup.json` and starts in the root of My Drive. It can be renamed or moved, because Apollo finds it by a mark of its own.
- If two devices changed something, their work is joined, and the newer version of each item wins.
- Browsers do not let a page ask its own question when a tab is closed. They show their standard warning if something is unsaved, and Apollo's question waits behind it. Phones often show nothing, so unsaved changes stay on the device and Apollo offers to save them the next time.

## Piano Academy

**Lessons.** Each has goals, pages with scores, and exercises of several kinds: naming and recognising, by ear, reading, rhythm, theory, building on the keys, echo from memory, and technique with the metronome. Each skill is counted over many answers, never from one. What is secure comes back after 1, 3, 7, 14, 30 and then 60 days, and returns to the start of that list when it is missed. A module ends with a 12-question exam, passed at 80%.

**Points.** They come from right answers, secure skills, exams, technique at its target speed and pieces. Opening a page or leaving it open earns nothing. Two rest days in seven do not break a streak.

**Teacher.** On a public site there is no AI service, because that would need a paid key. Questions are answered with passages from Apollo's own lessons, and a link opens Claude in another tab, with the question and the lesson, only when it is pressed. As an artifact inside Claude, the teacher answers on the page.

**Library and rights.** Files people add stay in their browser, and in their own backup. The catalogue lists titles, authors and the page where a subject begins. Do not add book pages, scans or text to this folder unless you have the right to publish them. The pieces that come with Apollo are in the public domain and engraved for it in `score.js`.

**Add a lesson.** Add it to `academy-lessons.js` or `academy-course.js`, shaped like the others, and name it in a unit of `modules`. Exams, reviews, the plan and the teacher pick it up.

## Add a style

Add an entry to `list` in `genres.js`, with lessons shaped like the others, and its sources to `LIST` in `sources.js`. The course, daily plan, progress, song links and search pick it up.

## Limits

- The words and chords of a picture or a scanned chart are not read. Keep the picture with the song and type the chart.
- When a chart has no bar lines, "Hear the chords" gives each chord two beats.
- Files over 8 MB, and library files beyond 40 MB in total, are left out of the backup. Apollo names them, and you add them again on the other device.
- A MIDI file says which keys go down and when. The notation, hands and note lengths Apollo writes from it are an estimate.
- The level of each piece is Apollo's own estimate.
- Safari does not offer MIDI to web pages. The microphone and the screen keys work there.
- One microphone cannot always tell octaves apart when both hands play the same note. Apollo then says "unsure" rather than guess.
- A reading of a scan has some mistakes. "Check the reading" lets you see and correct every note.

## Licenses

Apollo's own code is under the [MIT license](LICENSE). It includes the work of others, listed in [THIRD-PARTY.md](THIRD-PARTY.md).
