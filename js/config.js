// Everything personal lives here — edit freely.
window.MEMORY_CONFIG = {
  // Paste the Web app URL from Apps Script here (see README, "Google Drive setup").
  scriptUrl: 'https://script.google.com/macros/s/AKfycbzUrljkwnBTbfT36Ni4VhIHVtOgjexbxWp9uC7nbjXkOemQ_3VJn-vF2evj5VpifMsP/exec',

  // The day it all began (YYYY-MM-DD) — drives the live "together for" counter.
  since: '2022-12-31',

  // Shown on the gift box before it is opened.
  giftTo: 'For you, my love',

  // Optional: put an mp3 in /audio and set e.g. 'audio/our-song.mp3' to get a music toggle.
  music: '',

  // "Our 4 years" pages: one line per year, in order. Add a line when a new year has its photo.
  // note: the small line under the photo.  focus: which part stays in view when cropped (left% top%).
  years: [
    { photo: 'images/years/year-1.jpg', note: 'Your smile next to mine is my favourite view.', focus: '50% 16%' },
    { photo: 'images/years/year-2.jpg', note: 'One look at each other says it all.', focus: '50% 55%' },
    { photo: 'images/years/year-3.jpg', note: 'A little space between us, and our eyes still found each other.', focus: '50% 100%' },
    { photo: 'images/years/year-4.jpg', note: 'My favourite place is right here, close to you.', focus: '50% 50%' },
  ],

  // Milestones shown under each year's photo. Add one line per milestone, in any order: the date
  // decides which year it shows under (Year 1 = 31 Dec 2022 to 30 Dec 2023, and so on).
  // photo: put the image in images/milestones/ and write its file name here. Leave '' for no photo.
  milestones: [
    { date: '2022-12-31', title: 'The day it all began', note: 'The night everything changed for us.', photo: '' },
    { date: '2023-02-14', title: 'Our first Valentine\'s Day', note: '', photo: '' },
    { date: '2023-12-31', title: 'Our first anniversary', note: 'One whole year of us.', photo: '' },
    { date: '2026-02-28', title: 'Munnar trip', note: 'Our trip to the hills.', photo: '' },
    { date: '2026-08-29', title: 'Vaganam', note: '', photo: '' },
  ],
};
