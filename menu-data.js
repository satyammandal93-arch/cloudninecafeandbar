/* Cloud Nine Café and Bar: menu data. Prices in NPR, copied from the printed menu photos.
   To add a photo for any card, save it as media/menu/<id>.jpg (the id is the first value of each item). */
/* Ids of items that have a photo at media/menu/<id>.jpg. Add an id here after you drop the photo in. */
window.C9_PHOTOS = ['long-nap-pizza','cafe-latte','basque-cheesecake','espresso','cappuccino','caramel-macchiato','iced-latte','iced-caramel-macchiato','matcha-latte','frappe-oreo','butterfly-pea-tea','illams-black-tea','hibiscus-tea','affogato','virgin-mojito','peach-iced-tea','milkshake','mint-lemonade','mozzarella-sticks','korean-fried-chicken','timmur-aloo','paneer-chilly','wings','margherita','chicken-tikka-pizza','quarto-stagioni','spaghetti-alfredo','spaghetti-aglio-olio','chicken-tikka-sandwich','sunny-side-up','chicken-quesadilla','sausages','thukpa','beer-barahsinghe','gorkha-pint','jacobs-creek'];
window.C9_CATS = [
  ['all','Highlights'],['coffee','Coffee'],['tea','Tea'],['cold','Cold & shakes'],
  ['nibbles','Nibbles & wings'],['pizza','Pizza & pasta'],['more','Sandwiches & more'],['bar','The Bar']
];

/* The two sliding house specials at the top of the menu */
window.C9_SPECIALS = [
  {id:'basque-cheesecake', name:'Basque Cheesecake', price:'190', tag:'Baked in-house daily',
   desc:'A caramelized burnt top over a silky, custard-style centre. Baked fresh every day, best with an espresso on the side.',
   chips:['Dessert','Baked daily','Rs 190'], glyph:'cake'},
  {id:'long-nap-pizza', name:'The Long Nap Pizza', price:'450 – 555', tag:'24-hour dough',
   desc:'Dough that naps for 24 hours, then a quick, fiery blast in the oven. Fluffy pillow crust made in-house from premium flour.',
   chips:['Pizza','In-house dough','From Rs 450'], glyph:'pizza'}
];

/* Cards: [id, cat, name, price, tag, description, glyph, starred-in-highlights] */
window.C9_ITEMS = [
  ['espresso','coffee','Espresso','100','Hot coffee','A short, strong shot to start the day.','cup',1],
  ['cafe-latte','coffee','Café latte','190','Milk coffee','Espresso with steamed milk and a soft cap of foam.','cup',1],
  ['cappuccino','coffee','Cappuccino','190','Milk coffee','Equal parts espresso, steamed milk and foam.','cup',0],
  ['caramel-macchiato','coffee','Caramel macchiato','240','Sweet','Espresso, milk and caramel in layers.','cup',0],
  ['iced-latte','coffee','Iced latte','220','Iced','Espresso and cold milk over ice, easy on a warm afternoon.','glass',1],
  ['iced-caramel-macchiato','coffee','Iced caramel macchiato','280','Iced','The caramel macchiato, served cold.','glass',0],
  ['matcha-latte','coffee','Matcha latte','320','Matcha','Earthy matcha with milk. Add a flavour for Rs 70.','cup',1],
  ['frappe-oreo','coffee','Oreo frappe','380','Frappe','Blended, cold and full of Oreo.','glass',0],
  ['butterfly-pea-tea','tea','Butterfly pea tea','210 | 260','Hot | iced','Blue herbal tea that turns purple with lemon.','tea',1],
  ['illams-black-tea','tea','Illam’s black tea','210 | 260','Hot | iced','Black tea from the hills of Ilam.','tea',0],
  ['hibiscus-tea','tea','Hibiscus tea','210 | 260','Hot | iced','A tart, ruby herbal infusion.','tea',0],
  ['virgin-mojito','cold','Virgin mojito','270','Refresher','Mint, lime and ice. Also available as blueberry (Rs 320).','glass',1],
  ['peach-iced-tea','cold','Peach iced tea','180','Refresher','Cold tea with peach, light and sweet.','glass',0],
  ['milkshake','cold','Milkshake','270','Red velvet · Tiramisu · Blueberry','A smooth, indulgent ice-cream blend in the flavour you choose.','shake',1],
  ['mint-lemonade','cold','Mint lemonade','220','Refresher','Fresh lemonade with a handful of mint.','glass',0],
  ['mozzarella-sticks','nibbles','Mozzarella sticks','230','Nibble','Panko-coated mozzarella with marinara sauce.','plate',1],
  ['korean-fried-chicken','nibbles','Korean fried chicken','360','Chicken','Buttermilk-marinated, fried to a golden crunch, tossed in honey gochujang.','plate',1],
  ['timmur-aloo','nibbles','Timmur aloo','190','Nepali twist','Fried potato wedges tossed in butter, Sichuan pepper and ginger garlic.','plate',0],
  ['paneer-chilly','nibbles','Paneer chilly','290','Veg','Crispy paneer tossed in a hot, tangy chilly sauce.','plate',0],
  ['wings','nibbles','Holy wings','380','Wings','Spicy garlic, sweet chilli, BBQ or gochujang.','plate',1],
  ['margherita','pizza','Margherita','450','Pizza','Tomato, mozzarella and basil on our 24-hour dough.','pizza',0],
  ['chicken-tikka-pizza','pizza','Chicken tikka pizza','555','Pizza','Tikka chicken on the in-house pillow crust.','pizza',1],
  ['quarto-stagioni','pizza','Quarto stagioni','555','Pizza','Four toppings, four quarters, one pizza.','pizza',0],
  ['spaghetti-alfredo','pizza','Spaghetti Alfredo','290','Pasta','Creamy Alfredo spaghetti. Add chicken for Rs 90.','plate',1],
  ['spaghetti-aglio-olio','pizza','Spaghetti aglio olio','230','Pasta','Garlic, olive oil and chilli. Add chicken for Rs 90.','plate',0],
  ['chicken-tikka-sandwich','more','Chicken tikka sandwich','350','Sandwich','Chicken tikka, onion, sliced cheese and cucumber.','sandwich',1],
  ['sunny-side-up','more','Sunny side up sandwich','280','Sandwich','A fried egg with sliced cheese and coleslaw.','sandwich',0],
  ['chicken-quesadilla','more','Chicken quesadilla','310','Everyone’s go-to','The Golden Fold: a crispy tortilla filled with tender chicken and gooey cheese. Dip it!','plate',1],
  ['sausages','more','Sausages','220','Aira Meats','Garlic pepper, chicken & cheese or Spanish chorizo, grilled with in-house hot dips and mustard sauce.','plate',0],
  ['thukpa','more','Thukpa','140 – 230','Eastern staple','Veg, egg, chicken or mix.','bowl',1],
  ['affogato','coffee','Espresso affogato','—','Dessert','A scoop of ice cream drowned in a shot of hot, freshly brewed espresso.','cup',1],
  ['beer-barahsinghe','bar','Barahsinghe beer','350','Beer','Pilsner, Belgian (Rs 350) or Hazy IPA (Rs 370).','bottle',1],
  ['gorkha-pint','bar','Gorkha pint','290','Beer','A cold pint of Gorkha.','bottle',0],
  ['jacobs-creek','bar','Jacob’s Creek wine','3250','Wine','Chardonnay, Merlot or Muscat.','wine',1]
];

/* Full price lists. rows: [name, price(s)] */
window.C9_LISTS = [
  {t:'coffee',h:'Hot coffee',note:'Add a flavour for Rs 70.',rows:[['Espresso',100],['Doppio',120],['Lungo',120],['Americano · single / double','120 / 140'],['Cappuccino',190],['Café latte',190],['Cortado',170],['Café mocha',220],['Caramel macchiato',240]]},
  {t:'coffee',h:'Iced coffee',rows:[['Doppio on the rock',140],['Iced americano · single / double','150 / 170'],['Iced cappuccino',220],['Iced latte',220],['Iced mocha',280],['Iced caramel macchiato',280]]},
  {t:'coffee',h:'Matcha, blended & frappe',note:'Add a matcha flavour for Rs 70.',rows:[['Matcha latte',320],['Iced matcha latte',350],['Blended mocha',350],['Blended latte',300],['Oreo frappe',380],['Kitkat frappe',380]]},
  {t:'coffee',h:'Dessert',rows:[['Espresso affogato','—'],['Basque cheesecake · baked daily',190]]},
  {t:'tea',h:'Tea menu',note:'Every tea is available hot or iced (hot | iced).',rows:[['Illam’s black tea','210 | 260'],['Butterfly pea tea','210 | 260'],['Hibiscus tea','210 | 260'],['Rose tea','210 | 260'],['Mint jade tea','210 | 260'],['Pearl green tea','250 | 290']]},
  {t:'cold',h:'Refreshers',rows:[['Lemonade',180],['Mint lemonade',220],['Virgin mojito',270],['Blueberry mojito',320],['Peach iced tea',180],['Coconut iced tea',250],['Virgin colada',350],['Kiwi kiss',290],['Lime refresher · kiwi / blueberry / mint',280]]},
  {t:'cold',h:'Milkshakes',note:'A smooth, indulgent ice-cream blend.',rows:[['Red velvet',270],['Tiramisu',270],['Blueberry',270]]},
  {t:'nibbles',h:'Nibbles',rows:[['Mozzarella sticks',230],['Timmur aloo',190],['Potato chips',190],['Paneer dameko',250],['Paneer chilly',290],['Peri-peri fries',160],['Loaded fries',210],['Chicken karage',310],['Kung pao chicken',330],['Korean fried chicken',360],['Cucumber chicken choila salad',290]]},
  {t:'nibbles',h:'Holy wings',note:'Spicy garlic · sweet chilli · BBQ · gochujang.',rows:[['Wings, any flavour',380]]},
  {t:'pizza',h:'Pizzas',note:'The Long Nap Pizza: 24-hour dough, made in-house.',rows:[['Margherita',450],['Pizza verdure',500],['Mushroom & caramelized onion',500],['Chicken salami',530],['Chicken pepperoni',530],['Chicken tikka',555],['Chicken fajita',555],['Quarto stagioni',555]]},
  {t:'pizza',h:'Pastas',note:'Add chicken for Rs 90.',rows:[['Spaghetti aglio olio',230],['Spaghetti Alfredo',290]]},
  {t:'pizza',h:'Sausages',note:'Aira Meats. Grilled, served with in-house hot dips and mustard sauce.',rows:[['Garlic pepper',220],['Chicken & cheese',220],['Spanish chorizo',220]]},
  {t:'more',h:'Sandwiches',note:'Add our in-house potato chips for Rs 50. Dips: dynamite mayo, sweet chilli, ketchup.',rows:[['Chicken tikka',350],['Chicken salami',320],['Sunny side up',280],['Veg sandwich',220]]},
  {t:'more',h:'Eastern staples',note:'Veg / egg / chicken / mix.',rows:[['Thukpa','140 / 170 / 200 / 230'],['Fried rice','140 / 170 / 200 / 230'],['Chowmein','120 / 150 / 190 / 220'],['Chicken keema noodles',280]]},
  {t:'more',h:'Everyone’s go-to',rows:[['Chicken quesadilla · Golden Fold',310]]}
];

/* The bar: columns 1000 / 750 / 360 / 180 / 60 ml */
window.C9_BAR = {
  cols:['1000 ml','750 ml','360 ml','180 ml','60 ml'],
  groups:[
    {h:'Vodka',rows:[['8848','—',3500,1750,900,320],['Absolut',9900,7425,3685,1840,635]]},
    {h:'Gin',rows:[['Snowman',3750,2815,1395,700,300],['Beefeater',10100,7580,3760,1890,650]]},
    {h:'Rum',rows:[['Khukuri Rum',3390,3390,1700,875,300]]},
    {h:'Whiskey',rows:[['Old Darbar','—',4650,2240,1120,380],['Jameson',11400,8550,4250,2120,730],['Jack Daniel’s',12150,9120,4550,2260,780],['JW Double Black',15750,11815,5860,2930,1010]]},
    {h:'Liqueur',rows:[['Jägermeister',11400,8550,4250,2120,730]]}
  ],
  beer:[['Barahsinghe Pilsner',350],['Barahsinghe Belgian',350],['Barahsinghe Hazy IPA',370],['Gorkha Pint',290]],
  wine:[['Jacob’s Creek Chardonnay',3250],['Jacob’s Creek Merlot',3250],['Jacob’s Creek Muscat',3250]]
};

/* Business details (from the verified Instagram report) */
/* Moments strip: [file inside media/moments/ (or '' for a placeholder), caption, placeholder glyph] */
window.C9_MOMENTS = [
  ['m1.jpg','sunset sip','glass'],
  ['m2.jpg','plants everywhere','cup'],
  ['m3.jpg','behind the bar','cup'],
  ['m4.jpg','long nap pizza','pizza'],
  ['m5.jpg','good company','tea'],
  ['m6.jpg','find the glowing sign','bottle'],
  ['m7.jpg','slow pour','shake'],
  ['m8.jpg','slow mornings','bowl']
];

/* Slow-pour photo: set the file in C9_CUP below (default is the night rooftop photo with the latte). Optional per-mood photos: media/cup-day.jpg, cup-golden.jpg, cup-night.jpg, then list the moods you added here. */
window.C9_CUP = {src:'media/cup.jpg', w:2752, h:1536, x:.50, y:.72, sx:.50, sy:.58, mx:.5, my:.62};  // photo + where the cup (x,y) and its steam (sx,sy) sit, as fractions of the photo; mx,my = where the cup ends up on screen
window.C9_CUP_MOODS = [];  // e.g. ['golden','night']

window.C9_CONFIG = {
  name:'Cloud Nine Café and Bar',
  phone:'9700038797', phoneIntl:'9779700038797', whatsapp:'9779700038797', /* WhatsApp number (country code 977 + number) */
  email:'cloudninecafenbar@gmail.com',
  instagram:'cloud9cafenbar',
  maps:'https://maps.app.goo.gl/tNZ8TDqPQWpvwg1w8',
  plus:'F75J+JC5, Biratnagar 56700, Nepal',
  open:9, close:22, openLabel:'9:00 AM', closeLabel:'10:00 PM',
  delivery:[['Bhojdeals','https://www.instagram.com/bhojdeals/'],['Mero Kin Mel','https://www.instagram.com/merokinmel_biratnagar.itahari/']]
};


/* ---------- EVENTS for the corkboard ----------
   Add one line per event. date is YYYY-MM-DD (Nepal time), time is 24h HH:MM.
   img is optional (put the picture in media/events/). Past events fade out by themselves and vanish after 14 days.
   The three lines below are SAMPLES (sample:true shows a "sample" label). Delete them and add the real ones.
   "days" is only for the samples: it means "this many days from today". */
window.C9_EVENTS = [
  {title:'Live music night',  days:0,  time:'19:00', text:'Acoustic sets under the fairy lights.', img:'media/night-1280.webp',  sample:true},
  {title:'Golden hour sessions', days:3, time:'16:30', text:'Sunset table, drinks and a DJ.',        img:'media/golden-1280.webp', sample:true},
  {title:'Rooftop market',    days:10, time:'11:00', text:'Pop-up stalls and a slow brunch.',      img:'media/day-1280.webp',    sample:true}
];


/* ---------- floating notes in the tour ----------
   t:[from,to] = seconds of the film while the note is visible. side 'l'/'r' + x (% from that side) + y (% from the top).
   mx/my override x/y on phones (m:0 hides it on phones). sp = how fast it floats upward (px per second of film).
   link makes the whole note a link. {sunset} in text is replaced with today's real sunset time in Biratnagar. */
window.C9_TOURNOTES = [
  /* l: small lists. 'Name|price' puts the price on the right, a plain line is just a line. */
  /* 1. ceiling */
  {t:[0.3,3.3],  side:'r', x:8,  y:22, b:'Zodiac ceiling',      s:'tapestries overhead',         r:-4, sp:12},
  {t:[0.8,3.6],  side:'l', x:6,  y:26, b:'Fairy lights',        s:'rope bulbs & string lights',  r:3,  sp:9,  my:46},
  {t:[1.2,3.8],  side:'r', x:5,  y:52, b:'Open every day',      s:'9 AM to 10 PM',               l:['Dine-in, rooftop & bar','Reservations welcome','Events on our wall'], r:2, sp:14, m:0},
  /* 2. latte + cheesecake */
  {t:[3.6,6.3],  side:'r', x:8,  y:22, b:'Basque cheesecake',   s:'baked in-house, every day',   l:['Burnt caramel top','Silky custard centre','One slice|Rs 190'], r:-3, sp:12},
  {t:[3.8,7.0],  side:'l', x:5,  y:22, b:'Coffee, your way',    s:'hot or iced',                 l:['Espresso|100','Café latte|190','Iced latte|220','Matcha latte|320','Add a flavour|+70'], r:3, sp:10, my:40},
  {t:[4.2,7.8],  side:'r', x:4,  y:50, b:'Cloud Hour',          s:'espresso · latte · cappuccino', r:4, sp:10, my:62, m:0},
  {t:[4.6,7.4],  side:'l', x:7,  y:50, b:'Butterfly pea tea',   s:'turns purple with a squeeze of lemon', l:['Hot|210','Iced|260'], r:-2, sp:9, m:0},
  /* 3. bar + live music */
  {t:[6.9,10.5], side:'r', x:8,  y:22, b:'Drinks at the bar',   s:'mojitos, shakes & more',      l:['Virgin mojito|270','Blueberry mojito|320','Red velvet shake|270','Tiramisu shake|270'], r:3, sp:11},
  {t:[7.0,10.8], side:'l', x:5,  y:22, b:'Live music',          s:'see who plays this week',     r:-3, sp:9,  link:'#cork', cta:'On the wall', my:44},
  {t:[7.9,10.8], side:'l', x:7,  y:48, b:'Cold pints',          s:'beer, wine & spirits at the bar', l:['Barahsinghe Pilsner|350','Hazy IPA|370','Gorkha pint|290'], r:2, sp:9, m:0},
  {t:[7.6,11.0], side:'r', x:5,  y:50, b:'Bites for the table', s:'made to share',               l:['Korean fried chicken|360','Holy wings|380','Mozzarella sticks|230','Loaded fries|210'], r:-2, sp:10, m:0},
  /* 4. party table */
  {t:[11.4,15.2],side:'r', x:8,  y:22, b:'Birthdays & group tables', s:'reserve the big table',  r:-2, sp:12, link:'#visit', cta:'Reserve'},
  {t:[12.2,16.0],side:'l', x:5,  y:22, b:'Got a plan?',         s:'pin it on our wall',          r:3,  sp:10, link:'#cork', cta:'Tell us', my:44, m:0},
  {t:[11.8,15.6],side:'r', x:5,  y:50, b:'The Long Nap Pizza',  s:'dough that rests 24 hours',   l:['Made in-house','Pillow crust','From|Rs 450'], r:2, sp:10},
  {t:[12.6,16.2],side:'l', x:7,  y:48, b:'Share plates',        s:'everyone’s go-to',            l:['Chicken quesadilla|310','Spaghetti Alfredo|290','Thukpa|140–230'], r:-2, sp:9, m:0},
  /* 5. sunset */
  {t:[16.6,18.5],side:'r', x:9,  y:22, b:'Look up',             s:'the sky does the rest',       r:-3, sp:11},
  {t:[16.8,19.8],side:'l', x:6,  y:24, b:'Can’t come up?',      s:'we deliver through Bhojdeals & Merokinmel', r:3, sp:9, m:0},
  {t:[19.2,22.2],side:'r', x:6,  y:22, b:'Sunset today ~ {sunset}', s:'best light from {golden}', r:2, sp:8, link:'#visit', cta:'Book the sunset'},
  {t:[20.0,22.2],side:'l', x:6,  y:26, b:'Stay for the lights', s:'open till 10 PM',             r:-3, sp:9,  m:0},
  {t:[19.0,22.2],side:'r', x:5,  y:54, b:'Find us',             s:'F75J+JC5, Biratnagar',        r:-2, sp:8, link:'#visit', cta:'Directions', my:60},
  {t:[19.8,22.2],side:'l', x:7,  y:58, b:'@cloud9cafenbar',     s:'photos, events & news',       r:2, sp:8, link:'https://www.instagram.com/cloud9cafenbar/', cta:'Follow', m:0}
];