/* Extra info for the menu cards. The key matches the item id in menu-data.js.
   k = mood word, n = tasting notes, m = [strength (or filling), sweetness (or spice), richness] from 1 to 5,
   s = shorter text for the card (the full text shows under View options),
   p = pairs with, o = options [name, price] (price can be empty).
   The ratings are estimates: change any of them freely. Items without m show no rating box. */
window.C9_DRINK_METERS=['Strength','Sweetness','Richness'];
window.C9_FOOD_METERS=['Filling','Spice','Richness'];
window.C9_DETAILS = {
  'espresso':{k:'Bold',n:['Espresso','Short shot','Strong'],m:[5,1,3],p:'Cheesecake'},
  'cafe-latte':{k:'Smooth',n:['Espresso','Steamed milk','Soft foam'],m:[3,2,3],p:'Sandwiches'},
  'cappuccino':{k:'Balanced',n:['Espresso','Steamed milk','Foam'],m:[4,2,3],p:'Cheesecake'},
  'caramel-macchiato':{k:'Layered',n:['Espresso','Milk','Caramel'],m:[3,4,4],p:'Sandwiches'},
  'iced-latte':{k:'Refreshing',n:['Espresso','Cold milk','Ice'],m:[3,2,2],p:'Nibbles'},
  'iced-caramel-macchiato':{k:'Sweet',n:['Espresso','Cold milk','Caramel'],m:[3,4,3],p:'Nibbles'},
  'matcha-latte':{k:'Earthy',n:['Matcha','Milk','Earthy'],m:[2,3,3],p:'Cheesecake',o:[['Add a flavour','+ Rs 70']]},
  'frappe-oreo':{k:'Indulgent',n:['Oreo','Blended','Cold'],m:[1,5,5],p:'Nibbles'},
  'affogato':{s:"Ice cream drowned in a shot of hot, fresh espresso.",k:'Dessert',n:['Ice cream','Hot espresso','Freshly brewed'],m:[4,4,5],p:'Café latte'},
  'butterfly-pea-tea':{k:'Colourful',n:['Herbal','Blue to purple','Lemon'],m:[1,1,1],p:'Sandwiches',o:[['Hot','Rs 210'],['Iced','Rs 260']]},
  'illams-black-tea':{k:'Classic',n:['Black tea','Ilam hills'],m:[3,1,1],p:'Sandwiches',o:[['Hot','Rs 210'],['Iced','Rs 260']]},
  'hibiscus-tea':{k:'Tart',n:['Hibiscus','Tart','Ruby red'],m:[1,2,1],p:'Nibbles',o:[['Hot','Rs 210'],['Iced','Rs 260']]},
  'virgin-mojito':{k:'Fresh',n:['Mint','Lime','Ice'],m:[1,3,1],p:'Nibbles',o:[['Blueberry version','Rs 320']]},
  'peach-iced-tea':{k:'Light',n:['Peach','Cold tea','Sweet'],m:[1,3,1],p:'Nibbles'},
  'milkshake':{k:'Creamy',n:['Ice cream','Blended'],m:[1,4,5],p:'Pizza',o:[['Red velvet',''],['Tiramisu',''],['Blueberry','']]},
  'mint-lemonade':{k:'Zesty',n:['Lemon','Fresh mint'],m:[1,3,1],p:'Nibbles'},
  'mozzarella-sticks':{k:'Crispy',n:['Panko crust','Mozzarella','Marinara'],m:[3,1,4],p:'Virgin mojito'},
  'korean-fried-chicken':{s:"Buttermilk fried to a golden crunch, tossed in honey gochujang.",k:'Crunchy',n:['Buttermilk','Honey','Gochujang'],m:[4,3,4],p:'Gorkha pint'},
  'timmur-aloo':{s:"Fried potato wedges with butter, Sichuan pepper and ginger garlic.",k:'Nepali twist',n:['Timmur pepper','Ginger garlic','Butter'],m:[3,2,3],p:'Gorkha pint'},
  'paneer-chilly':{k:'Tangy',n:['Paneer','Chilly sauce','Crispy'],m:[3,4,3],p:'Virgin mojito'},
  'wings':{k:'Saucy',n:['Garlic','Sweet chilli','BBQ','Gochujang'],m:[3,3,3],p:'Barahsinghe beer',o:[['Spicy garlic',''],['Sweet chilli',''],['BBQ',''],['Gochujang','']]},
  'margherita':{k:'Classic',n:['Tomato','Mozzarella','Basil'],m:[4,1,3],p:'Virgin mojito'},
  'chicken-tikka-pizza':{k:'Hearty',n:['Tikka chicken','Pillow crust','24-hour dough'],m:[5,3,4],p:'Gorkha pint'},
  'quarto-stagioni':{k:'Four in one',n:['Four toppings','Pillow crust'],m:[5,1,4],p:'Barahsinghe beer'},
  'spaghetti-alfredo':{k:'Creamy',n:['Creamy Alfredo','Spaghetti'],m:[4,1,5],p:'Jacob’s Creek wine',o:[['Add chicken','+ Rs 90']]},
  'spaghetti-aglio-olio':{k:'Garlicky',n:['Garlic','Olive oil','Chilli'],m:[3,3,2],p:'Virgin mojito',o:[['Add chicken','+ Rs 90']]},
  'chicken-tikka-sandwich':{k:'Hearty',n:['Tikka chicken','Cheese','Cucumber'],m:[4,2,3],p:'Café latte'},
  'sunny-side-up':{k:'Easy',n:['Fried egg','Cheese','Coleslaw'],m:[3,1,3],p:'Café latte'},
  'chicken-quesadilla':{s:"The Golden Fold: crispy tortilla, tender chicken, gooey cheese.",k:'Gooey',n:['Crispy tortilla','Chicken','Cheese'],m:[4,1,4],p:'Iced latte'},
  'sausages':{s:"Grilled with in-house hot dips and mustard sauce.",k:'Grilled',n:['Hot dips','Mustard sauce'],m:[4,3,4],p:'Gorkha pint',o:[['Garlic pepper',''],['Chicken & cheese',''],['Spanish chorizo','']]},
  'thukpa':{k:'Warming',n:['Noodle soup','Hot broth'],m:[4,2,2],p:'Illam’s black tea',o:[['Veg',''],['Egg',''],['Chicken',''],['Mix','']]},
  'beer-barahsinghe':{k:'Cold',n:['Pilsner','Belgian','Hazy IPA'],p:'Holy wings',o:[['Pilsner','Rs 350'],['Belgian','Rs 350'],['Hazy IPA','Rs 370']]},
  'gorkha-pint':{k:'Cold',n:['Gorkha','Pint'],p:'Holy wings'},
  'jacobs-creek':{k:'By the bottle',n:['Chardonnay','Merlot','Muscat'],p:'Pizza',o:[['Chardonnay',''],['Merlot',''],['Muscat','']]}
};