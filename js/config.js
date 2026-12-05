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

  // "Our 4 years" timeline. Add one line per milestone, in any order: the date decides
  // which year it shows under (Year 1 = 31 Dec 2022 to 30 Dec 2023, and so on).
  // photo: put the image in images/milestones/ and write its file name here. Leave '' for no photo.
  milestones: [
    { date: '2022-12-31', title: 'The day it all began', note: 'The night everything changed for us.', photo: '' },
    { date: '2023-02-14', title: 'Our first Valentine\'s Day', note: '', photo: '' },
    { date: '2023-12-31', title: 'Our first anniversary', note: 'One whole year of us.', photo: '' },
    { date: '2026-02-28', title: 'Munnar trip', note: 'Our trip to the hills.', photo: '' },
    { date: '2026-08-29', title: 'Vaganam', note: '', photo: '' },
  ],
};
