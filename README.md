# Our Little Scrapbook — Andre & My Love

A warm, vintage-paper digital scrapbook made with plain HTML, CSS, and JavaScript.
No frameworks, no build step, no coding experience needed to personalize it.

Double-click **`index.html`** to open it in any browser. Everything works offline —
only the handwritten Google Fonts (Caveat, Dancing Script, Quicksand) need an internet
connection; without one, the page falls back to friendly system fonts.

---

## Make it yours

### 1. Names, date, month count, song & date plan — `script.js`

Open **`script.js`** and edit the `SETTINGS` block at the very top:

```js
const SETTINGS = {
  girlfriendName: "My Love",                 // her name
  yourName: "Andre",                         // your name
  startDate: "2022-04-21T00:00:00",          // the day your story began
  monthsaryCount: "auto",                    // "auto" counts the months since startDate
  songSrc: "assets/music/with-a-smile-instrumental.mp3",      // your song
  datePlan: "Dinner & coffee this weekend"   // what you have planned for your date
};
```

- **Names** are filled in everywhere automatically (envelope cover, hero, letter,
  date ticket, closing note, postcard address).
- **Start date** drives the live “Together for…” counter, the “Est.” text, and (with
  `"auto"`) the monthsary count.
- **Month count** updates the “55th”, “Fifty-five months”, the stamp, the postmark,
  the date-ticket stub and question, the seal, and the browser tab title. With
  `"auto"` it counts the whole months since `startDate` automatically, so it turns
  over to the next monthsary on the 21st of each month. If you ever want to pin a
  specific number, replace `"auto"` with a number such as `56`. The postmark date is
  calculated as `startDate + months`, so it is always correct.
- **Date plan** is shown on the “Will you go on a date with me?” ticket, both on the
  question and on the “Date Approved!” card.
- Use the format `"YYYY-MM-DDTHH:MM:SS"` for the start date.
- Further down in `script.js` (section 11, search for `NO_TEXTS`) are two small lists
  that power the playful **No** button on the date ticket: `NO_TEXTS` (the funny
  replies the button cycles through before it shrinks away — add as many as you like)
  and `NO_REACTIONS` (the teasing line shown above the buttons for each reply).

### 2. Your words — `index.html`

Open **`index.html`** in any text editor (Notepad, VS Code…) and search for `✏️` to
jump between the editable spots:

| What | Where in `index.html` |
|---|---|
| Opening cover title | search for `intro__title` |
| Hero intro paragraph | `<p class="hero__lead">` |
| The letter on the postcard back | `.postcard__message` (inside `postcardBack`) |
| Polaroid captions, dates & longer notes | each block marked `PHOTO 1` … `PHOTO 6` |
| The six “Reasons I love you” | each note marked `REASON 1` … `REASON 6` (edit `.reason__text`) |
| Date-ticket question & “Date Approved!” card | section marked `GO ON A DATE WITH ME?` (search for `date-ask` and `date-approved`) |
| Closing note & signature | blocks marked `EDIT: closing note` |

The names and numbers written as `data-fill="..."` are replaced from `SETTINGS`,
so you do not need to edit them by hand.

### 3. Your photos — `assets/photos/`

The six Polaroids currently use hand-drawn SVG illustrations
(`photo-1.svg` … `photo-6.svg`) so the scrapbook looks complete right away.

To use your own pictures:

1. Put six **square** photos in `assets/photos/` (for example `photo-1.jpg` … `photo-6.jpg`,
   ideally around 800 × 800 px or larger).
2. For each block marked `PHOTO 1` … `PHOTO 6` in `index.html`:
   - change the `<img src="...">` to your new file,
   - update the `alt` text to describe the photo,
   - update the caption (`.polaroid__caption`), the date (`.polaroid__date`),
     and the longer note further down inside `.polaroid__details`.
3. The lightbox title comes from the caption, its date from `.polaroid__details-date`,
   and its paragraph from `.polaroid__details-note`.

The front of the flip postcard has one optional photo in `.mini-polaroid`
(marked `OPTIONAL` in `index.html`). It uses `assets/photos/photo-2.svg` by default;
swap its `src` and `alt` if you want a different picture there. It is hidden on
small phones where the postcard front is a single centered column.

### 4. Your song — `assets/music/with-a-smile-instrumental.mp3`

- The scrapbook is set to play **"With a Smile" by Eraserheads (instrumental, no lyrics)** from
  `assets/music/with-a-smile-instrumental.mp3`, so the corner music button works out of the box.
- To use your own song, simply replace that file with your MP3 **keeping the same
  filename** — or change `songSrc` in `SETTINGS` to another path.
- The song never autoplays. The corner button plays/pauses it on loop at a gentle
  volume. If the file is missing, a friendly note appears instead.

---

## Change the look (optional)

All colours, fonts, and effects live at the top of **`style.css`** in the `:root`
block (`--paper`, `--ink`, `--rose`, `--sage`, `--honey`, and the font variables).
The file is split into numbered sections that follow the page from top to bottom.

- Washi tape colours: `.tape--rose`, `.tape--sage`, `.tape--honey`, `.tape--sky`,
  `.tape--berry`, `.tape--peach`.
- Sticky-note colours: `.reason--rose`, `.reason--honey`, `.reason--sage`,
  `.reason--peach`, `.reason--lavender`, `.reason--sky`.

---

## What’s inside

| File | Purpose |
|---|---|
| `index.html` | All page content: opening envelope, hero, counter, postcard letter, gallery, sticky notes, date ticket, closing, lightbox, music button |
| `style.css` | Theme colours, layout, animations, responsive/mobile styles |
| `script.js` | `SETTINGS`, live counter, envelope intro, postcard & note flips, memory lightbox, date-ticket game, music toggle, hearts & confetti |
| `assets/photos/photo-1.svg` … `photo-6.svg` | Placeholder illustrations — swap for your own photos |
| `assets/music/with-a-smile-instrumental.mp3` | "With a Smile" (Eraserheads) instrumental — swap for your own song |
| `README.md` | This guide |

### Interactive features

1. **Opening envelope** — “Open Card” lifts the flap, the letter slides out, and the
   scrapbook fades in.
2. **Live “Together for…” counter** — years, months, days, and hours since your start
   date, updated every second, with the total days underneath.
3. **Flip postcard** — click/tap or press Enter to turn it over. The front has a
   postcard-style title and a little optional photo; the back holds your letter plus a
   postage stamp and postmark showing your month count and calculated date.
4. **Polaroid gallery** — six tilted photos with washi tape; click any one to open a
   larger view with the date and a longer memory note (Esc, the × button, the backdrop,
   or “Back to the scrapbook” closes it).
5. **Reasons I love you** — six coloured sticky notes; tap a note to flip it over and
   read the reason, tap again to fold it back.
6. **“Will you go on a date with me?” ticket** — a perforated “Admit Two” ticket asks
   the big question. Every time she taps **No**, the button cycles through a funny reply
   (with a teasing reaction line above it) while **Yes!** grows bigger and bigger. After
   the last reply, **No** melts away. Clicking **Yes!** swaps the question for a stamped
   **“Date Approved!”** card showing your `datePlan` and releases a burst of hearts and
   confetti (the “Celebrate again” button replays the fun).
7. **Music toggle** — bottom-right button plays/pauses your song; a dotted ring spins
   while it is playing.
8. **Send a little love** — the closing button releases gentle floating hearts, blooms,
   and confetti.
9. **Touch of polish** — elements fade in as you scroll, and the page respects the
   “reduce motion” accessibility setting.

### Good to know

- **Sharing it:** upload the whole folder to any free static host (Netlify Drop,
  GitHub Pages, Vercel) or send it as a zip. On a phone, opening it from a host is
  smoother than opening a local file.
- **Accessibility:** everything is reachable by keyboard (Tab / Enter / Space), the
  lightbox traps focus and closes with Esc, and the page works without JavaScript
  (the cover is skipped and the text remains readable).
- **Troubleshooting the music:** browsers only allow audio after a click, which is
  why the song waits for the corner button. Make sure the file is a real MP3 and the
  path in `SETTINGS.songSrc` is correct.
