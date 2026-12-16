# only-souvlaki

A quiet, dedicated listening room built exclusively for Slowdive's *Souvlaki* (1993) — spanning all 19 tracks across the original album, single versions, and the *5 EP* remixes.

**Listen live:** https://only-souvlaki.vercel.app

## What's Inside

- **Three-Pane Listening Space:** Swipe or switch between **Psychedelic** (song-matched CRT ASCII and generative canvases with floating lyrics), **Tracklist** (both discs alongside the album sleeve and a pop-up bottom mini-player), and **Player** (animated cover art, waveform seeker, Up Next preview, and full synced lyrics).
- **Build Your Queue:** Tap the Add-to-Queue icon next to any song in the Tracklist, then open the **Queue** button on the bottom player bar to view, jump to, remove, or clear upcoming tracks.
- **Synced Lyrics:** Lyrics automatically appear and highlight line by line as each song plays — click any line to jump straight to that moment.
- **Shifting Weather:** After every track, the backdrop cycles between **Snowfall** — where snow gently piles up along the bottom as the song progresses — and **Stargazing** — a starry night sky with drizzle that gradually melts the snow away.
- **Fullscreen Cover Visuals:** Expand into a distraction-free fullscreen mode with looping album cover visuals (*Tape Drift* and *Film Strip*) and auto-hiding controls.
- **Keyboard Shortcuts:** Use `Space` to play or pause, `N` / `P` to skip tracks, `[` / `]` to switch views, `L` for lyrics, `F` for fullscreen, `S` / `R` for shuffle and repeat, or `?` to see every shortcut.

## Playing Locally

Audio and lyric source files are kept out of this repository. To run with local audio, place your *Souvlaki* `.mp3` files in `assets/audio/`, start a static server in this folder:

```bash
npx serve .
```

or

```bash
python -m http.server 8001
```

and open the printed address in your browser.
