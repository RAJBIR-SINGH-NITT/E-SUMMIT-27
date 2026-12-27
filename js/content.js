/* ------------------------------------------------------------------
   Everything you will want to edit lives in this file.
   Save it, refresh the page, done. No build step.
------------------------------------------------------------------- */
window.SITE = {
  // Replace each photo with a single portrait and remove panel. Switch preview off after confirmation.
  preview: true,
  guests: [
    {name:'Mira Sen', photo:'assets/guests.png', panel:0, role:'Founder, Loomline', about:'Loomline connects independent textile studios with small clothing labels.', quote:'Our first prototype was a notebook passed between three weavers.'},
    {name:'Kabir Rao', photo:'assets/guests.png', panel:1, role:'Co-founder, Relay Cart', about:'Relay Cart helps neighbourhood shops share delivery routes.', quote:'We rode along on fifty deliveries before we wrote a line of code.'},
    {name:'Tara Menon', photo:'assets/guests.png', panel:2, role:'CEO, Fieldnote Labs', about:'Fieldnote builds low-cost soil sensors for farming cooperatives.', quote:'The real test was whether someone could fix it with tools already on the farm.'}
  ],
  events: [
    {name:'Pitch Storm', type:'Pitch competition', day:1, time:'10 AM', about:'Take the stage with a three-minute pitch. Defend your numbers in a live round of questions from founders.'},
    {name:'Brand Forge', type:'Design sprint', day:1, time:'2 PM', about:'Draw a surprise brief and build a brand from scratch. Present a name, a visual identity and your first campaign.'},
    {name:'Escape VC', type:'Strategy game', day:2, time:'10 AM', about:'Step into an investor’s shoes. Follow the clues in a startup’s accounts and decide whether to sign the deal.'},
    {name:'Zero to One', type:'Workshop', day:2, time:'2 PM', about:'Bring a problem from campus. Interview a potential user and leave with a paper prototype you can test.'}
  ],

  event: {
    start: '2027-02-05T09:00:00+05:30',   // 5 Feb, 9 am. Change the time once the schedule is out.
    end:   '2027-02-06T18:00:00+05:30',
    tentative: false,
    // Paste the HTTPS Unstop event URL when it opens.
    // Until then, registration shows a coming-soon dialog.
    registerUrl: ''
  },

  // Listed smallest to largest. The flight path is drawn through them.
  reach: [
    { value: 6,      suffix: '',  label: 'competitions at E-Summit ’26',
      note: 'Pitch Storm, Escape VC, Founders War Room, AI Bubble, Brand Forge and the Structural Resilience Challenge' },
    { value: 1000,   suffix: '+', label: 'participants at E-Summit ’25', note: '' },
    { value: 1050,   suffix: '',  label: 'registrations for E-Summit ’26', note: 'on Unstop' },
    { value: 141739, suffix: '',  label: 'impressions for E-Summit ’26', note: 'on Unstop' }
  ],

  // featured: true puts a speaker in the big light bulbs at the top.
  // photo: put the picture in assets/speakers and write its path, e.g.
  // photo: 'assets/speakers/yashish-dahiya.jpg'. A portrait with the face near the
  // top works best. While it is empty, the bulb shows their initials.
  speakers: [
    { name: 'Yashish Dahiya',         role: 'Co-founder, Policybazaar',                  year: '2024', featured: true, photo: 'assets/speakers/yashish-dahiya.jpg' },
    { name: 'Satya Chakravarthy',     role: 'Co-founder, Agnikul Cosmos',                year: '2022–23', featured: true, photo: 'assets/speakers/satya-chakravarthy.jpg' },
    { name: 'Ravi Garikipati',        role: 'Former CTO, Flipkart',                      year: '2020', featured: true, photo: 'assets/speakers/ravi-garikipati.jpg' },
    { name: 'Shikhar Goel',           role: 'CTO, GeeksforGeeks',                        year: '2022–23', featured: true, photo: 'assets/speakers/shikhar-goel.jpg' },
    { name: 'Apoorv Bajaj',           role: 'Executive President, Bajaj Corporation',    year: '2020' },
    { name: 'Vivek Atray',            role: 'Ex-IAS officer, author and TEDx speaker',   year: '2020' },
    { name: 'Sandeep Das',            role: 'Consultant and bestselling business author', year: '2022–23' },
    { name: 'Pratik Shah',            role: 'CEO, Specsmakers',                          year: '2022–23' },
    { name: 'Navneet Misra',          role: 'Serial entrepreneur, NIT Trichy class of 2007', year: '2024' },
    { name: 'Srinivasan Sundarrajan', role: 'Former Director, NIT Trichy',               year: '2020, 2024' }
  ],

  // logo: put the file in assets/sponsors. tile: the colour behind it, for logos
  // that are not made for a white background. With no logo, the name is shown instead.
  sponsors: [
    { name: 'Gud Gum',               what: 'Sponsored the case competition, 2024',        logo: 'assets/sponsors/gud-gum.png', tile: '#01ac51' },
    { name: 'CEDI, NIT Trichy',      what: 'Co-sponsored E-Summit ’17',                   logo: 'assets/sponsors/cedi.png' },
    { name: 'Tezos',                 what: 'Blockchain and Web3 workshop, 2022–23',       logo: 'assets/sponsors/tezos.png', tile: '#4331f7' },
    { name: 'Campus Fund',           what: 'Pitchers hackathon partner, 2022–23',         logo: 'assets/sponsors/campus-fund.png' },
    { name: 'iCreate',               what: 'Pitchers hackathon partner, 2022–23',         logo: 'assets/sponsors/icreate.png' },
    { name: 'SCIEnT, NIT Trichy',    what: 'Co-organised E-Summit, 2022–23',              logo: 'assets/sponsors/scient.png', tile: '#1a1a1a' },
    { name: 'RECAL',                 what: 'Co-organised E-Summit ’18',                   logo: 'assets/sponsors/recal.png' },
    { name: 'Omidyar Network India', what: 'Pitchers hackathon partner, 2022–23',         logo: '' },
    { name: 'Beej Network',          what: 'Startup fundraising workshop, 2022–23',       logo: '' },
    { name: 'Netcon Technologies',   what: 'Case-study workshop, 2020',                   logo: '' },
    { name: 'YBlockchain',           what: 'Blockchain and Web3 workshop, 2022–23',       logo: '' },
    { name: '10KSI',                 what: 'Pitchers hackathon partner, 2022–23',         logo: '' }
  ],

  // Drop event photos into assets/photos and change src to the file name,
  // e.g. 'assets/photos/inauguration.jpg'. Set photosAreReal to true
  // once they are all real, and the small note under the strip goes away.
  photosAreReal: false,
  photos: [
    { src: 'assets/photos/guest-lectures.png',     caption: 'Guest lectures' },
    { src: 'assets/photos/pitch.svg',    caption: 'Breakthrough, the startup pitchfest' },
    { src: 'assets/photos/hack.svg',     caption: 'Pitchers, the 36-hour hackathon' },
    { src: 'assets/photos/workshops.jpg', caption: 'Workshops' },
    { src: 'assets/photos/opening-day.jpg',    caption: 'Opening day' },
    { src: 'assets/photos/summit-audience.png', caption: 'E-Summit audience' },
    { src: 'assets/photos/summit-group.png', caption: 'E-Summit group photograph' },
    { src: 'assets/photos/summit-panel.png', caption: 'E-Summit panel discussion' }
  ],

  // count: leave '' to show the link without a number.
  social: [
    { name: 'Instagram', handle: '@ecellnitt',       count: '4,356',   unit: 'followers', url: 'https://www.instagram.com/ecellnitt/' },
    { name: 'LinkedIn',  handle: 'ecellnitt',        count: '4,682',   unit: 'followers', url: 'https://www.linkedin.com/company/ecellnitt/' },
    { name: 'Facebook',  handle: 'ecell.nit.trichy', count: '10,000+', unit: 'followers', url: 'https://www.facebook.com/ecell.nit.trichy/' },
    { name: 'X',         handle: '@ecell_nitt',      count: '1,665',   unit: 'followers', url: 'https://twitter.com/ecell_nitt' },
    { name: 'YouTube',   handle: '@ECellNITTrichy',  count: '',        unit: '',          url: 'https://www.youtube.com/@ECellNITTrichy' }
  ]
};
