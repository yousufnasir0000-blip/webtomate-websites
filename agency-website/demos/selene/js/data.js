/* SÉLÈNE — product + content data. Edit freely for a real client. */
window.SITE = {
  brand: 'SÉLÈNE',
  whatsapp: '923216307395',            // change to the client's WhatsApp number (country code, no +)
  email: 'concierge@selene-parfums.com',
  rates: { USD: 1, GBP: 0.79, EUR: 0.92, CAD: 1.38 },
  symbols: { USD: '$', GBP: '£', EUR: '€', CAD: 'C$' }
};

window.INGR = {
  orange:  { img: 'img/i-orange.webp',  name: 'Sicilian Bergamot' },
  jasmine: { img: 'img/i-jasmine.webp', name: 'White Florals' },
  rose:    { img: 'img/i-rose.webp',    name: 'Damask Rose' },
  vanilla: { img: 'img/i-vanilla.webp', name: 'Bourbon Vanilla' }
};

/* c = accent, deep = dark stage, pale = light stage */
window.PRODUCTS = [
  { id:'ambre-lunaire', name:'Ambre Lunaire', fam:'Amber', img:'img/p-ambre.webp', c:'#d4922e', deep:'#1b1005', pale:'#f4e7d2', price:185, tag:'Best seller',
    top:'Bergamot, Pink Pepper', heart:'Orange Blossom, Saffron', base:'Bourbon Vanilla, Oud, Benzoin', ingr:['orange','vanilla','rose'],
    line:'Golden hour, bottled. A warm amber that glows on skin long after the light is gone.', mood:'warm', time:'night', inten:'bold', hero:true },
  { id:'rose-ecarlate', name:'Rose Écarlate', fam:'Floral', img:'img/p-rose.webp', c:'#c84a35', deep:'#1c0806', pale:'#f6e2dc', price:195, tag:'New',
    top:'Pink Pepper, Lychee', heart:'Damask Rose, Peony', base:'Patchouli, Musk', ingr:['rose','orange','jasmine'],
    line:'A velvet-red rose with a spark of pepper. Romantic, confident, unforgettable.', mood:'floral', time:'night', inten:'bold', hero:true },
  { id:'indigo-mirage', name:'Indigo Mirage', fam:'Fresh', img:'img/p-indigo.webp', c:'#3c55e0', deep:'#060a24', pale:'#e1e6fb', price:175, tag:'Limited',
    top:'Sea Salt, Bergamot', heart:'Lavender, Iris', base:'Ambergris, Cedar', ingr:['orange','jasmine','vanilla'],
    line:'Cool ocean air over warm stone. Clean, magnetic and endlessly wearable.', mood:'fresh', time:'day', inten:'soft', hero:true },
  { id:'vetiver-jade', name:'Vétiver Jade', fam:'Woody', img:'img/p-jade.webp', c:'#3f9a6c', deep:'#04140c', pale:'#dff0e6', price:180, tag:'',
    top:'Green Mandarin, Fig Leaf', heart:'Jasmine Sambac, Tea', base:'Haitian Vetiver, Moss', ingr:['jasmine','orange','vanilla'],
    line:'Rain on green leaves and smoked vetiver roots. Quietly powerful.', mood:'fresh', time:'day', inten:'bold', hero:true },
  { id:'ciel-dhiver', name:'Ciel d’Hiver', fam:'Powdery', img:'img/p-ciel.webp', c:'#86a8d6', deep:'#081120', pale:'#e5edf8', price:170, tag:'',
    top:'Aldehydes, Pear', heart:'Orris Butter, Cashmere', base:'White Musk, Sandalwood', ingr:['jasmine','vanilla','orange'],
    line:'The softness of cashmere on a frozen morning. A skin scent with a halo.', mood:'soft', time:'day', inten:'soft', hero:true },
  { id:'eau-de-verre', name:'Eau de Verre', fam:'Fresh', img:'img/p-verre.webp', c:'#9db0bd', deep:'#0b0f12', pale:'#eef2f4', price:160, tag:'',
    top:'Lemon Zest, Aldehydes', heart:'Neroli, Water Lily', base:'Clean Musk', ingr:['orange','jasmine'],
    line:'Crystal-clear and luminous — like fresh linen and cold glass.', mood:'fresh', time:'day', inten:'soft' },
  { id:'braise', name:'Braise', fam:'Smoky', img:'img/p-braise.webp', c:'#d8471f', deep:'#1a0602', pale:'#f8e1d6', price:210, tag:'Intense',
    top:'Saffron, Cardamom', heart:'Smoked Birch, Rose', base:'Leather, Labdanum', ingr:['rose','vanilla'],
    line:'Embers, leather and a curl of smoke. For evenings that last until dawn.', mood:'warm', time:'night', inten:'bold' },
  { id:'violette-nocturne', name:'Violette Nocturne', fam:'Floral', img:'img/p-violette.webp', c:'#8a52b8', deep:'#120819', pale:'#efe3f6', price:190, tag:'',
    top:'Black Plum, Violet Leaf', heart:'Violet, Heliotrope', base:'Tonka, Suede', ingr:['rose','vanilla'],
    line:'A dark, velvety violet with ripe plum. Mysterious after midnight.', mood:'floral', time:'night', inten:'bold' },
  { id:'pluie-dargent', name:'Pluie d’Argent', fam:'Fresh', img:'img/p-pluie.webp', c:'#8fa6ae', deep:'#0a0f11', pale:'#e9eff1', price:165, tag:'',
    top:'Rain Accord, Bergamot', heart:'Petrichor, Lily', base:'Driftwood, Musk', ingr:['orange','jasmine'],
    line:'The smell of silver rain on warm streets. Light, clean and calming.', mood:'fresh', time:'day', inten:'soft' },
  { id:'blanc-absolu', name:'Blanc Absolu', fam:'Floral', img:'img/p-blanc.webp', c:'#cdbfa3', deep:'#14110c', pale:'#f5f0e6', price:185, tag:'',
    top:'Mandarin, Neroli', heart:'Jasmine, Tuberose', base:'Sandalwood, Musk', ingr:['jasmine','orange'],
    line:'A cloud of white flowers on sun-warmed skin. Pure and radiant.', mood:'floral', time:'day', inten:'soft' },
  { id:'minuit-saphir', name:'Minuit Saphir', fam:'Woody', img:'img/p-nuit.webp', c:'#2f4fb5', deep:'#040818', pale:'#dfe5f7', price:200, tag:'',
    top:'Black Pepper, Grapefruit', heart:'Geranium, Lavender', base:'Cedar, Ambroxan', ingr:['orange','vanilla'],
    line:'Deep blue and sharply tailored. The scent of a city at midnight.', mood:'warm', time:'night', inten:'bold' },
  { id:'duo-prismatique', name:'Le Duo Prismatique', fam:'Gift Set', img:'img/p-duo.webp', c:'#b48cd0', deep:'#100a16', pale:'#f1e8f7', price:320, tag:'Gift',
    top:'Two 50 ml editions', heart:'Hand-cut glass flacons', base:'Lacquered gift box', ingr:['rose','jasmine'],
    line:'Two jewel-cut flacons — one sky, one sun — presented in a lacquered keepsake box.', mood:'floral', time:'day', inten:'soft', set:true }
];

/* Attar collection — pure perfume oils */
PRODUCTS.push(
  { id:'oud-al-qamar', name:'Oud Al Qamar', fam:'Attar', c:'#7a2e14', deep:'#140604', pale:'#f1e0d8', price:140, tag:'Attar', top:'Saffron', heart:'Taifi Rose', base:'Cambodian Oud, Amber', ingr:['rose','vanilla'], line:'Moonlit oud in a cut-crystal flacon. Rich, smoky and alcohol-free.', mood:'warm', time:'night', inten:'bold', attar:true },
  { id:'rose-taifi', name:'Rose Taifi', fam:'Attar', c:'#b0303f', deep:'#16050a', pale:'#f6e0e3', price:120, tag:'Attar', top:'Pink Pepper', heart:'Taif Rose Otto', base:'Sandalwood', ingr:['rose','jasmine'], line:'The legendary rose of Taif, distilled into a pure, glowing oil.', mood:'floral', time:'day', inten:'bold', attar:true },
  { id:'amber-sultani', name:'Amber Sultani', fam:'Attar', c:'#c98a1c', deep:'#170d02', pale:'#f6ead2', price:110, tag:'Attar', top:'Cardamom', heart:'Labdanum', base:'Amber, Vanilla', ingr:['vanilla','orange'], line:'A royal, honeyed amber oil that warms with the skin.', mood:'warm', time:'night', inten:'soft', attar:true },
  { id:'musk-al-layl', name:'Musk Al Layl', fam:'Attar', c:'#5b4a7a', deep:'#0b0812', pale:'#ebe6f3', price:95, tag:'Attar', top:'Bergamot', heart:'Iris', base:'White Musk, Ambrette', ingr:['jasmine','vanilla'], line:'Soft night musk — clean, intimate and endlessly wearable.', mood:'soft', time:'night', inten:'soft', attar:true }
);
window.JOURNAL = [
  { img:'img/a-rose.webp', t:'The rose harvest in Grasse', d:'Why we pick our Damask roses before sunrise.' },
  { img:'img/a-gold.webp', t:'How to layer fragrance', d:'Three simple rules for a scent that is yours alone.' },
  { img:'img/a-vintage.webp', t:'Caring for your flacon', d:'Keep it cool, keep it dark — and other small rituals.' }
];

/* signature SÉLÈNE flacon renders (3D) */
PRODUCTS.forEach(p => { p.img = `img/r/${p.id}-a.webp`; p.dark = `img/r/${p.id}-c.webp`; });
