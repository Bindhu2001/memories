# 💕 Memories

A romantic landing page plus a shared photo gallery. Photos, dates and notes are stored in a Google Drive folder.

## Pages
- `index.html` – the anniversary gift: tap-to-open gift box, hero, live "together for" counter, "Our 4 years" pages, polaroid wall, a letter in an envelope and an 11:11 wish finale


- `memories.html` – gallery; **Add a Memory** uploads a photo + date + note to Drive
- `letter.html` – the original animated envelope love letter

## Our 4 years
One page per year, with page numbers, then a final "100+ pages still waiting for us" page.

Each year is one line in `years` in `js/config.js` (in order). Put the photo in `images/years/`:

```js
{ photo: 'images/years/year-5.jpg', note: 'A small line under the photo', focus: '50% 50%' },
```

`focus` sets which part of the photo stays in view when it is cropped (left% top%).

### Milestones
Milestones show under their year's photo. Each one is a line in `milestones` in `js/config.js`:

```js
{ date: '2023-02-14', title: 'Our first Valentine\'s Day', note: 'A short line', photo: 'valentine.jpg' },
```

- The date decides which year it shows under (Year 1 = 31 Dec 2022 to 30 Dec 2023, and so on). Order does not matter.
- Put the photo in `images/milestones/` and write just its file name. Leave `photo: ''` to show a heart instead.
- Use small JPGs (about 1200px wide) so the page stays fast.

## Background image
Save your photo as `images/bg.jpg`. It is used automatically.

## Google Drive setup (one time, signed in as memoriesofus.ab@gmail.com)
1. Go to <https://script.google.com> → **New project**.
2. Paste in `apps-script/Code.gs`, and change `PASSPHRASE`.
3. Press **Run** on `doGet` once and approve the Drive permission. This creates the **Memories** folder in Drive.
4. **Deploy → New deployment → Web app** → Execute as **Me**, access **Anyone** → Deploy.
5. Copy the Web app URL into `js/config.js` (`scriptUrl`).
6. In Drive, share the **Memories** folder with the email IDs you want to have direct access.

Uploading from the site needs the passphrase. Anyone can *view* the gallery, but photos are only reachable through their long Drive IDs.

## Run locally
Open `index.html` in a browser.
