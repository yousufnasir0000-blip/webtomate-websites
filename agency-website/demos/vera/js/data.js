/* VÉRA — product + content data. Swap these per client. */
window.VERA = {
  brand: 'VÉRA',
  whatsapp: '15555550123', // sample number — replace with the client's WhatsApp
  products: [
    { id:'t01', img:'tee-white', name:'Essential Crew — White', cat:'essential', price:58, tile:'#E9E4DA', tag:'Best seller', fabric:'230gsm Supima cotton jersey', fit:'Regular fit, set-in sleeve', colour:'White' },
    { id:'t02', img:'tee-black', name:'Essential Crew — Black', cat:'essential', price:58, tile:'#D7D5D2', tag:'Best seller', fabric:'230gsm Supima cotton jersey', fit:'Regular fit, set-in sleeve', colour:'Black' },
    { id:'t03', img:'tee-navy', name:'Essential Crew — Navy', cat:'essential', price:58, tile:'#D3DAE6', tag:'', fabric:'230gsm Supima cotton jersey', fit:'Regular fit, set-in sleeve', colour:'Navy' },
    { id:'t04', img:'tee-sage', name:'Essential Crew — Sage', cat:'essential', price:62, tile:'#DCE6D7', tag:'New', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Sage' },
    { id:'t05', img:'tee-clay', name:'Essential Crew — Clay', cat:'essential', price:62, tile:'#F1D9CC', tag:'New', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Clay' },
    { id:'t06', img:'tee-sand', name:'Essential Crew — Sand', cat:'essential', price:58, tile:'#F1E6D8', tag:'', fabric:'230gsm Supima cotton jersey', fit:'Regular fit, set-in sleeve', colour:'Sand' },
    { id:'t07', img:'tee-ocean', name:'Essential Crew — Ocean', cat:'essential', price:62, tile:'#D3DEEE', tag:'New', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Ocean' },
    { id:'t08', img:'tee-butter', name:'Essential Crew — Butter', cat:'essential', price:62, tile:'#F6EBC8', tag:'', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Butter' },
    { id:'t09', img:'tee-burgundy', name:'Essential Crew — Burgundy', cat:'essential', price:62, tile:'#EBD3D6', tag:'', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Burgundy' },
    { id:'t10', img:'tee-forest', name:'Essential Crew — Forest', cat:'essential', price:62, tile:'#D5E0D6', tag:'', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Forest' },
    { id:'t11', img:'tee-stone', name:'Essential Crew — Stone', cat:'essential', price:58, tile:'#E6E3DD', tag:'', fabric:'230gsm Supima cotton jersey', fit:'Regular fit, set-in sleeve', colour:'Stone' },
    { id:'t12', img:'tee-lilac', name:'Essential Crew — Lilac', cat:'essential', price:62, tile:'#E4E1EE', tag:'Limited', fabric:'Garment-dyed Supima jersey', fit:'Regular fit, set-in sleeve', colour:'Lilac' },
    { id:'t13', img:'heather-sky', name:'Slub Tee — Sky Heather', cat:'heather', price:68, tile:'#DCE6F0', tag:'New', fabric:'Linen-cotton slub jersey', fit:'Relaxed fit, rolled sleeve', colour:'Sky heather' },
    { id:'t14', img:'heather-grey', name:'Slub Tee — Grey Heather', cat:'heather', price:68, tile:'#E4E4E4', tag:'', fabric:'Linen-cotton slub jersey', fit:'Relaxed fit, rolled sleeve', colour:'Grey heather' },
    { id:'t15', img:'heather-oat', name:'Slub Tee — Oat Heather', cat:'heather', price:68, tile:'#EFE6D8', tag:'', fabric:'Linen-cotton slub jersey', fit:'Relaxed fit, rolled sleeve', colour:'Oat heather' },
    { id:'t16', img:'heavy-black', name:'Heavyweight Boxy Tee — Black', cat:'heavy', price:78, tile:'#D6D8DB', tag:'Best seller', fabric:'300gsm organic cotton', fit:'Boxy fit, dropped shoulder', colour:'Black' }
  ],
  rail: [
    { pid:'t01', bg:'#9DB39A', ink:'#16130F', word:'ESSENTIAL' },
    { pid:'t08', bg:'#2D4BC0', ink:'#F4EEE6', word:'BUTTER' },
    { pid:'t02', bg:'#E9C46A', ink:'#16130F', word:'NOIR' },
    { pid:'t05', bg:'#1F5C5A', ink:'#F4EEE6', word:'CLAY' },
    { pid:'t13', bg:'#C8553D', ink:'#FFF4EC', word:'SLUB' },
    { pid:'t04', bg:'#D9A441', ink:'#16130F', word:'SAGE' },
    { pid:'t16', bg:'#E9483B', ink:'#FFF4EC', word:'HEAVY' }
  ],
  looks: [
    { pid:'t01', bg:'#0F5C5A', ink:'#F7EFE4', title:'Clean Slate', note:'The white tee, done properly.', tags:['Supima jersey','Taped neck'] },
    { pid:'t03', bg:'#2443B8', ink:'#F4EEE6', title:'Deep Navy', note:'Your new everyday uniform.', tags:['230gsm','Pre-shrunk'] },
    { pid:'t05', bg:'#D2643F', ink:'#FFF6EE', title:'Clay Season', note:'Garment-dyed for a lived-in colour.', tags:['Garment-dyed','Soft hand'] },
    { pid:'t04', bg:'#1F4D3A', ink:'#F7EFE4', title:'Sage Days', note:'A calm colour for loud weeks.', tags:['Garment-dyed','Regular fit'] },
    { pid:'t16', bg:'#16130F', ink:'#F4EEE6', title:'Heavy Black', note:'Boxy, dense, built to last years.', tags:['300gsm','Boxy fit'] },
    { pid:'t08', bg:'#F1C84B', ink:'#1A1410', title:'Butter Hour', note:'Sunshine you can wear.', tags:['Garment-dyed','Supima'] }
  ],
  dye: [
    { name:'Chalk', hex:'#F4F1EA', bg:'#E9E4DA' },
    { name:'Sage', hex:'#94AE90', bg:'#DCE6D7' },
    { name:'Clay', hex:'#C97A57', bg:'#F1D9CC' },
    { name:'Ocean', hex:'#3C6CA6', bg:'#D3DEEE' },
    { name:'Butter', hex:'#E8C25E', bg:'#F6EBC8' },
    { name:'Noir', hex:'#3A3A3D', bg:'#CFCDCB' }
  ],
  lookbook: [
    { img:'c46', t:'Look 01', c:'Essential Crew, Sand' }, { img:'030', t:'Look 02', c:'Essential Crew, Navy' },
    { img:'b37', t:'Look 03', c:'Essential Crew, White' }, { img:'c39', t:'Look 04', c:'Essential Crew, Forest' },
    { img:'b47', t:'Look 05', c:'Slub Tee, Blush' }, { img:'067', t:'Look 06', c:'Heavyweight Boxy, Black' },
    { img:'b12', t:'Look 07', c:'Essential Crew, Black' }, { img:'c53', t:'Look 08', c:'Slub Tee, Grey Heather' },
    { img:'031', t:'Look 09', c:'White on white' }, { img:'c45', t:'Look 10', c:'Essential Crew, Butter' },
    { img:'033', t:'Look 11', c:'Slub Tee, Sage' }, { img:'c33', t:'Look 12', c:'Essential Crew, Stone' }
  ],
  reviews: [
    ['Best white tee I have owned. Holds its shape after twenty washes.','Amelia R., London'],
    ['Fastest delivery I have had from a fashion brand. Packaging felt luxury.','Jordan M., Toronto'],
    ['The heavyweight boxy tee is perfect. Ordered three more.','Marcus T., Austin'],
    ['Returned a size, swap arrived in two days. No questions.','Sofia L., Manchester'],
    ['The garment-dyed colours look even better in person.','Olivia K., New York'],
    ['Soft, thick and the collar never stretches out.','Daniel W., Vancouver']
  ]
};
