// Everything personal lives here — edit freely.
window.MEMORY_CONFIG = {
  // Paste the Web app URL from Apps Script here (see README, "Google Drive setup").
  scriptUrl: 'https://script.google.com/macros/s/AKfycbzUrljkwnBTbfT36Ni4VhIHVtOgjexbxWp9uC7nbjXkOemQ_3VJn-vF2evj5VpifMsP/exec',

  // The day it all began (YYYY-MM-DD) — drives the live "together for" counter.
  since: '2022-11-28',

  // Shown on the gift box before it is opened.
  giftTo: 'For you, my love',

  // Optional: put an mp3 in /audio and set e.g. 'audio/our-song.mp3' to get a music toggle.
  music: '',

  // Flip cards in "Reasons I love you". Front = short title, back = the reason.
  reasons: [
    { front: 'Your smile', back: 'It still makes my whole day feel lighter, every single time.' },
    { front: 'Your heart', back: 'You care so deeply — about me, about everyone you love.' },
    { front: 'Our laughs', back: 'The silly jokes nobody else would ever understand.' },
    { front: 'Your patience', back: 'You love me even on the days I am hard to love.' },
    { front: 'Us', back: 'Two imperfect hearts that fit perfectly together.' },
    { front: '11:11', back: 'Because every wish I make is still you.' },
  ],

  // The letter inside the envelope. Each string is a paragraph.
  letter: {
    greeting: 'My dearest love,',
    paragraphs: [
      'Four years ago, I did not know that one person could become my favourite place, my calm, and my home.',
      'Through every flaw, every laugh and every little moment, we kept choosing us — and I would choose you again, every single day.',
      'Thank you for every memory on this page, and for all the ones we have not made yet.',
    ],
    signoff: 'Forever yours',
  },
};
