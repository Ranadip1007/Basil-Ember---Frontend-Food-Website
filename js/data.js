/* =========================================
   BASIL & EMBER — CATALOG & SETTINGS
   Edit this file to change dishes, prices,
   offers and fees. No other file needs to change.
   ========================================= */

const CONFIG = {
  brand: 'Basil & Ember',
  deliveryFee: 40,
  freeDeliveryAbove: 499,
  platformFee: 5,
  taxRate: 0.05,
  maxQtyPerLine: 20,
  // Demo order timeline, in seconds after the order starts.
  trackingSeconds: { preparing: 30, onTheWay: 90, delivered: 180 }
};

const CATEGORIES = [
  { id: 'all',     name: 'Everything',    icon: 'fa-utensils' },
  { id: 'pizza',   name: 'Pizza',         icon: 'fa-pizza-slice' },
  { id: 'burgers', name: 'Burgers',       icon: 'fa-burger' },
  { id: 'chicken', name: 'Chicken',       icon: 'fa-drumstick-bite' },
  { id: 'bowls',   name: 'Pasta & Bowls', icon: 'fa-bowl-food' },
  { id: 'dessert', name: 'Desserts',      icon: 'fa-ice-cream' },
  { id: 'drinks',  name: 'Drinks',        icon: 'fa-martini-glass-citrus' }
];

/* Customisation options, shared by category */
const OPTIONS = {
  pizza: {
    sizes: [
      { id: 'reg', name: 'Regular 8"', extra: 0 },
      { id: 'med', name: 'Medium 10"', extra: 90 },
      { id: 'lrg', name: 'Large 12"',  extra: 180 }
    ],
    addons: [
      { id: 'cheese', name: 'Extra cheese',     price: 60 },
      { id: 'olive',  name: 'Olives & jalapeño', price: 45 },
      { id: 'dip',    name: 'Garlic dip',       price: 25 }
    ]
  },
  burgers: {
    sizes: [
      { id: 'single', name: 'Single patty', extra: 0 },
      { id: 'double', name: 'Double patty', extra: 80 }
    ],
    addons: [
      { id: 'cheese', name: 'Cheese slice', price: 30 },
      { id: 'fries',  name: 'Side fries',   price: 79 },
      { id: 'dip',    name: 'Smoky mayo',   price: 20 }
    ]
  },
  chicken: {
    addons: [
      { id: 'dip',   name: 'Peri-peri dip', price: 25 },
      { id: 'slaw',  name: 'Coleslaw',      price: 49 },
      { id: 'fries', name: 'Side fries',    price: 79 }
    ]
  },
  bowls: {
    addons: [
      { id: 'extra', name: 'Extra topping', price: 50 },
      { id: 'bread', name: 'Garlic bread',  price: 69 }
    ]
  },
  dessert: {
    addons: [
      { id: 'scoop', name: 'Vanilla scoop',   price: 49 },
      { id: 'choco', name: 'Chocolate drizzle', price: 25 }
    ]
  },
  drinks: {
    sizes: [
      { id: 'std', name: 'Standard', extra: 0 },
      { id: 'big', name: 'Large',    extra: 40 }
    ]
  }
};

/* cutout: true  → transparent PNG, shown "floating" on a tinted tile
   cutout: false → photograph, fills the tile */
const DISHES = [
  { id: 'smoky-burger', name: 'Smoky Bacon Burger', category: 'burgers', price: 189, rating: 4.6, reviews: 812, mins: 25, veg: false, image: 'images/dish-1.png', cutout: true, tag: 'Bestseller',
    desc: 'Chargrilled patty, crisp bacon, cheddar and red onion in a sesame bun.' },
  { id: 'nuggets', name: 'Crispy Chicken Nuggets', category: 'chicken', price: 179, rating: 4.4, reviews: 540, mins: 20, veg: false, image: 'images/dish-2.png', cutout: true,
    desc: 'Eight golden crumb-fried nuggets with a tangy tomato dip.' },
  { id: 'lemon-roast', name: 'Lemon Herb Roast Chicken', category: 'chicken', price: 349, rating: 4.7, reviews: 396, mins: 40, veg: false, image: 'images/dish-3.png', cutout: true,
    desc: 'Slow-roasted bird glazed with lemon, rosemary and cracked pepper.' },
  { id: 'chicken-pizza', name: 'Chicken Mushroom Pizza', category: 'pizza', price: 349, rating: 4.5, reviews: 628, mins: 30, veg: false, image: 'images/dish-4.png', cutout: true,
    desc: 'Roast chicken, button mushrooms and mozzarella on a hand-stretched base.' },
  { id: 'cookie-sundae', name: 'Choco Lava Cookie Sundae', category: 'dessert', price: 189, rating: 4.8, reviews: 702, mins: 20, veg: true, image: 'images/dish-5.png', cutout: true, tag: 'Bestseller',
    desc: 'Warm molten-centre cookies with a cold scoop and dark chocolate sauce.' },
  { id: 'fried-chicken', name: 'Golden Fried Chicken', category: 'chicken', price: 249, rating: 4.7, reviews: 1104, mins: 25, veg: false, image: 'images/dish-6.png', cutout: true, tag: 'Bestseller', spicy: true,
    desc: 'Buttermilk-marinated pieces in a craggy, spiced crust.' },
  { id: 'supreme-pizza', name: 'Wood-fired Supreme Pizza', category: 'pizza', price: 429, rating: 4.9, reviews: 958, mins: 35, veg: false, image: 'images/home-img-3.png', cutout: true, tag: 'Chef’s pick', spicy: true,
    desc: 'Pepperoni, mushrooms, black olives and fresh basil from the wood oven.' },
  { id: 'feta-spaghetti', name: 'Feta Basil Spaghetti', category: 'bowls', price: 279, rating: 4.6, reviews: 431, mins: 25, veg: true, image: 'images/home-img-1.png', cutout: true, tag: 'Chef’s pick',
    desc: 'Spaghetti tossed in slow tomato sauce with feta cubes and basil leaves.' },
  { id: 'festive-roast', name: 'Festive Whole Roast', category: 'chicken', price: 649, rating: 4.8, reviews: 214, mins: 55, veg: false, image: 'images/home-img-2.png', cutout: true, tag: 'Feeds 3–4',
    desc: 'A whole herb-butter roast with glazed baby carrots, made to share.' },
  { id: 'dumplings', name: 'Pan-Seared Veg Dumplings', category: 'bowls', price: 229, rating: 4.7, reviews: 489, mins: 25, veg: true, image: 'images/about-img.png', cutout: true, tag: 'New',
    desc: 'Crisp-bottomed dumplings with sesame, spring onion and dark soy dip.' },
  { id: 'pepperoni-pizza', name: 'Pepperoni Feast Pizza', category: 'pizza', price: 329, rating: 4.6, reviews: 873, mins: 30, veg: false, image: 'images/menu-1.jpg',
    desc: 'Double pepperoni, bubbling mozzarella and oregano.' },
  { id: 'flame-burger', name: 'Flame-Grilled Cheeseburger', category: 'burgers', price: 219, rating: 4.5, reviews: 667, mins: 25, veg: false, image: 'images/menu-2.jpg', spicy: true,
    desc: 'Flame-kissed patty with pickles, tomato, onion and melted cheese.' },
  { id: 'crepes', name: 'Apricot Honey Crêpes', category: 'dessert', price: 149, rating: 4.4, reviews: 286, mins: 20, veg: true, image: 'images/menu-3.jpg',
    desc: 'Thin crêpes filled with apricot preserve, blueberries and icing sugar.' },
  { id: 'waffle', name: 'Waffle & Vanilla Scoop', category: 'dessert', price: 169, rating: 4.6, reviews: 512, mins: 20, veg: true, image: 'images/menu-4.jpg',
    desc: 'Crisp waffle, vanilla ice cream, chocolate ribbons and toasted almonds.' },
  { id: 'berry-cake', name: 'Berry Caramel Cake', category: 'dessert', price: 449, rating: 4.9, reviews: 338, mins: 35, veg: true, image: 'images/menu-5.jpg', tag: 'Chef’s pick',
    desc: 'Chocolate layers, salted caramel cream and a crown of fresh berries.' },
  { id: 'cupcakes', name: 'Blue Cloud Cupcakes', category: 'dessert', price: 199, rating: 4.3, reviews: 197, mins: 20, veg: true, image: 'images/menu-6.jpg', tag: 'New',
    desc: 'Box of four vanilla cupcakes with whipped buttercream swirls.' },
  { id: 'mocktails', name: 'Sunset Mocktail Trio', category: 'drinks', price: 179, rating: 4.5, reviews: 421, mins: 15, veg: true, image: 'images/menu-7.jpg', tag: 'Bestseller',
    desc: 'Strawberry sunrise, orange fizz and a fresh lime cooler.' },
  { id: 'berry-bowl', name: 'Berry Granola Bowl', category: 'bowls', price: 219, rating: 4.7, reviews: 355, mins: 15, veg: true, image: 'images/menu-8.jpg',
    desc: 'Berry smoothie base with banana, coconut, goji and crunchy granola.' },
  { id: 'citrus-juice', name: 'Citrus Sunshine Juice', category: 'drinks', price: 99, rating: 4.4, reviews: 603, mins: 15, veg: true, image: 'images/menu-9.jpg',
    desc: 'Cold-pressed orange and lemon, no added sugar.' }
];

const HERO_DISHES = ['supreme-pizza', 'feta-spaghetti', 'festive-roast'];

/* type: 'percent' (value %, optional cap) | 'flat' (₹ value) | 'ship' (free delivery) */
const PROMOS = {
  WELCOME: { type: 'percent', value: 15, cap: 150, min: 0,   firstOrder: true, title: '15% off your first order', note: 'Up to ₹150 off' },
  SAVE10:  { type: 'percent', value: 10, cap: 200, min: 199, title: '10% off any feast',       note: 'On orders from ₹199' },
  SAVE50:  { type: 'flat',    value: 50,           min: 399, title: 'Flat ₹50 off',            note: 'On orders from ₹399' },
  FREESHIP:{ type: 'ship',    value: 0,            min: 249, title: 'Free delivery',           note: 'On orders from ₹249' }
};
