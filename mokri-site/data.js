// Every piece in the shop. Photos live in img/<id>-480|900|1500.webp, with a second "<id>-close" photo.
// focus: which part of the photo stays visible when it is cropped.
const PIECES = [
  { id: 'ruffle-coat', name: 'Ruffle-front coat', dept: 'coats', who: 'women', price: 420, focus: '50% 22%', text: 'A straight black coat with a ruffle running collar to hem and a row of pearl buttons beside it. Ruffled cuffs, side pockets.' },
  { id: 'camel-coat', name: 'Camel wrap coat', dept: 'coats', who: 'women', price: 460, focus: '50% 20%', text: 'Wide lapels, stitched edges and a self-tie belt. No buttons: wrap it and knot it.' },
  { id: 'rose-overcoat', name: 'Long rose overcoat', dept: 'coats', who: 'men', price: 480, focus: '50% 30%', text: 'A long, easy overcoat in dusty rose with notch lapels and three dark buttons. Cut roomy enough for a jumper underneath.' },
  { id: 'evening-jacket', name: 'Black evening jacket', dept: 'tailoring', who: 'men', price: 390, focus: '50% 30%', text: 'One button, a satin peak lapel and a close waist. Black on black, worn with an open collar.' },
  { id: 'trouser-suit', name: 'Double-breasted trouser suit', dept: 'tailoring', who: 'women', price: 520, focus: '50% 35%', text: 'A nipped, double-breasted jacket over straight, full-length trousers. Sold as a set.' },
  { id: 'ivory-suit', name: 'Ivory satin-lapel suit', dept: 'tailoring', who: 'women', price: 540, focus: '50% 40%', text: 'A crossover jacket with a satin lapel and matching trousers, in warm ivory. Sold as a set.' },
  { id: 'dark-suit', name: 'Two-button dark suit', dept: 'tailoring', who: 'men', price: 590, focus: '55% 35%', text: 'The suit to own first. Two buttons, notch lapels, a chest pocket that takes a square. Sold as a set.' },
  { id: 'shawl-jumper', name: 'Shawl-collar jumper', dept: 'knitwear', who: 'men', price: 180, focus: '50% 40%', text: 'A heavy rib in flecked charcoal, with a deep shawl collar that closes on two buttons.' },
  { id: 'roll-neck', name: 'Black roll-neck', dept: 'knitwear', who: 'women', price: 140, focus: '50% 15%', text: 'A fine, close roll-neck with long sleeves. It tucks in flat and goes under everything else here.' },
  { id: 'ivory-shirt', name: 'Full-sleeve ivory shirt', dept: 'knitwear', who: 'women', price: 160, focus: '50% 50%', text: 'A soft shirt with a round neck and a wide sleeve gathered into the cuff.' },
  { id: 'biker-jacket', name: 'Black biker jacket', dept: 'leather', who: 'men', price: 620, focus: '50% 45%', second: 'biker-worn', text: 'Asymmetric zip, snap lapels and three zipped pockets. Stiff at first, then yours.' },
  { id: 'lace-boots', name: 'Brown lace-up boots', dept: 'leather', who: 'men', price: 310, focus: '50% 62%', shoe: 1, text: 'An ankle boot with a stitched toe cap, metal eyelets and a low heel.' },
  { id: 'tan-shoes', name: 'Tan lace-up shoes', dept: 'leather', who: 'men', price: 270, focus: '62% 50%', shoe: 1, text: 'A slim lace-up in polished tan with a punched pattern across the side.' },
  { id: 'lace-dress', name: 'Gold lace dress', dept: 'evening', who: 'women', price: 680, focus: '50% 40%', text: 'A fitted, sleeveless bodice and a full gathered skirt, in gold lace from neck to hem.' },
  { id: 'sheer-blouse', name: 'Sheer black blouse', dept: 'evening', who: 'women', price: 150, focus: '50% 45%', text: 'Sheer black sleeves on a loose body. Wear it over a slip or a fine black vest.' },
  { id: 'chain-necklace', name: 'Layered chain necklace', dept: 'evening', who: 'women', price: 120, focus: '50% 60%', one: 1, text: 'Three chains on one clasp: a fine curb, a row of leaves and a long drop with pale beads.' }
];

// The five doors. Each letter of the name opens one department.
const DEPTS = [
  { id: 'coats', name: 'Coats', img: 'ruffle-coat', focus: '50% 30%', wide: '50% 16%', line: 'Long lines, one good closure.' },
  { id: 'tailoring', name: 'Tailoring', img: 'evening-jacket', focus: '48% 30%', wide: '50% 24%', line: 'Suits and jackets, cut close.' },
  { id: 'knitwear', name: 'Knitwear', img: 'shawl-jumper-close', focus: '45% 60%', wide: '50% 48%', line: 'Jumpers, and shirts to go under them.' },
  { id: 'leather', name: 'Leather', img: 'biker-jacket', focus: '52% 45%', wide: '50% 52%', line: 'A jacket, a boot, a shoe.' },
  { id: 'evening', name: 'Evening', img: 'lace-dress', focus: '50% 40%', wide: '50% 24%', line: 'For after eight.' }
];

const LETTERS = [
  { box: '0 -3 128 106', d: 'M4.4 0L16.4 0L64.6 84.9L110.9 1.4C110.9 1 110.8 0.5 110.8 0L128 0C126.4 18 126.4 40 126.4 50C126.4 60 126.4 82 128 100L110.8 100C112.4 82 112.4 60 112.4 50C112.4 41.9 112.4 26.1 111.6 10.8L61.9 100L61.5 99.7L61.4 100L61 99.4L57.9 97L58.8 95.4L9.2 8.5L5.2 100L0 100Z' },
  { box: '149 -3 146 106', d: 'M295 50C295 78.4 262.3 101.5 222 101.5C181.7 101.5 149 78.4 149 50C149 21.6 181.7 -1.5 222 -1.5C262.3 -1.5 295 21.6 295 50ZM277.9 50C277.9 24 252.9 2.9 222 2.9C191.1 2.9 166.1 24 166.1 50C166.1 76 191.1 97.1 222 97.1C252.9 97.1 277.9 76 277.9 50Z' },
  { box: '316 -3 97.6 106', d: 'M316 0L333.2 0C331.6 18 331.6 40 331.6 50C331.6 51.4 331.6 53 331.6 54.7L393.2 0L402 0L358.6 37.9L362.3 36C378.6 67 387.6 97 413.6 98.4L413.6 100L393.6 100C376.2 98.1 363.4 70.8 349.9 45.5L331.6 61.5C331.7 72.5 332.1 87.3 333.2 100L316 100C317.6 82 317.6 60 317.6 50C317.6 40 317.6 18 316 0Z' },
  { box: '426.6 -3 101.6 106', d: 'M426.6 0L464.2 0C490.2 0 502.2 11 502.2 26.5C502.2 39.6 493.7 49.8 475.4 52.7C491.4 76.4 502.4 97 528.2 98.4L528.2 100L508.2 100C490.5 98 475.8 78.8 462 53.5L442.2 53.5C442.2 64.5 442.4 83.9 443.8 100L426.6 100C428.2 82 428.2 60 428.2 50C428.2 40 428.2 18 426.6 0ZM443.4 4.6C442.2 21 442.2 39.3 442.2 48.9L462.2 48.9C480.2 48.9 485.1 42 485.1 26.5C485.1 11 480.2 4.6 462.2 4.6Z' },
  { box: '545.2 -3 17.2 106', d: 'M545.2 0L562.4 0C560.8 18 560.8 40 560.8 50C560.8 60 560.8 82 562.4 100L545.2 100C546.8 82 546.8 60 546.8 50C546.8 40 546.8 18 545.2 0Z' }
];
