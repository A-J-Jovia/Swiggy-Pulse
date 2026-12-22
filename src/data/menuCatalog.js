export const RESTAURANTS = [
  {
    id: 'rest-luluva',
    name: 'Luluva Family Restaurant',
    area: 'Keelakottaiyur, Near VIT · 0.5 km',
    cuisine: 'Biryani · Chinese · South Indian',
    rating: 4.2,
    ratingsCount: '4.2K',
    etaMins: 18,
    distanceKm: 0.5,
    priceForOne: '₹140',
    isCampusVerified: true,
    offerText: '₹0 POD FEE · 0.5 KM',
    accentGradient: 'from-[#E85D04] to-[#B83B0A]',
    featuredTag: 'Nearest to Gate',
    specialityDishId: 'item-chicken-fried-rice',
    specialityName: 'Chicken Fried Rice',
    reorderPct: 94,
    imageUrl:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rest-faasos',
    name: 'Faasos - Wraps, Rolls & Shawarma',
    area: 'Vandalur–Kelambakkam Rd, Ponmar · 1.2 km',
    cuisine: 'Wraps · Rolls · Shawarma',
    rating: 4.4,
    ratingsCount: '3.6K',
    etaMins: 20,
    distanceKm: 1.2,
    priceForOne: '₹130',
    isCampusVerified: true,
    offerText: 'ZERO-UTENSIL CERTIFIED',
    accentGradient: 'from-[#3B425E] to-[#282C3F]',
    featuredTag: 'Open till 2 AM',
    specialityDishId: 'item-paneer-tikka-wrap',
    specialityName: 'Masala Paneer Tikka Wrap',
    reorderPct: 92,
    imageUrl:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rest-chai-kings',
    name: 'Chai Kings',
    area: 'Kelambakkam · 1.4 km',
    cuisine: 'Tea · Coffee · Bakery Snacks',
    rating: 4.5,
    ratingsCount: '5.1K',
    etaMins: 15,
    distanceKm: 1.4,
    priceForOne: '₹90',
    isCampusVerified: true,
    offerText: 'FLASH-STASH ₹79 BOX',
    accentGradient: 'from-[#FF8F3F] to-[#FC8019]',
    featuredTag: 'Exam Favourite',
    specialityDishId: 'item-ginger-chai-bun',
    specialityName: 'Ginger Chai Mini Flask + Bun Maska',
    reorderPct: 96,
    imageUrl:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rest-new-punjabi',
    name: 'Hotel New Punjabi Dhaba',
    area: 'Kelambakkam Main Rd, Mambakkam · 1.3 km',
    cuisine: 'North Indian · Curries · Mess Sides',
    rating: 4.1,
    ratingsCount: '2.9K',
    etaMins: 22,
    distanceKm: 1.3,
    priceForOne: '₹95',
    isCampusVerified: true,
    offerText: 'MESS-GAP GRAVY SIDES',
    accentGradient: 'from-[#D97706] to-[#9A3412]',
    featuredTag: 'Mess-Gap Partner',
    specialityDishId: 'item-pbm-half',
    specialityName: 'Paneer Butter Masala Half',
    reorderPct: 89,
    imageUrl:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rest-anandhi-bhavan',
    name: 'Anandhi Bhavan',
    area: 'Mambakkam · 1.7 km',
    cuisine: 'South Indian · Tiffin · Filter Coffee',
    rating: 4.4,
    ratingsCount: '3.4K',
    etaMins: 16,
    distanceKm: 1.7,
    priceForOne: '₹80',
    isCampusVerified: true,
    offerText: 'PURE VEG · LOW-GI',
    accentGradient: 'from-[#60B246] to-[#3B7F27]',
    featuredTag: 'Campus Tiffin',
    specialityDishId: 'item-podi-idlis',
    specialityName: 'Ghee Podi Mini Idlis',
    reorderPct: 93,
    imageUrl:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'rest-good-bowl',
    name: 'The Good Bowl',
    area: 'Vandalur–Kelambakkam Rd, Ponmar · 1.2 km',
    cuisine: 'Rice Bowls · Protein Meals',
    rating: 4.3,
    ratingsCount: '2.7K',
    etaMins: 18,
    distanceKm: 1.2,
    priceForOne: '₹135',
    isCampusVerified: true,
    offerText: 'SINGLE-SITTING BOWLS',
    accentGradient: 'from-[#0F766E] to-[#115E59]',
    featuredTag: 'Dorm-Ready Pick',
    specialityDishId: 'item-rajma-bowl',
    specialityName: 'Rajma Chawal Mini Bowl',
    reorderPct: 91,
    imageUrl:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
  }
];

export const INITIAL_CAMPUS_REVIEWS = {
  'rest-luluva': [
    {
      id: 'rev-lu-1',
      reviewer: 'Arjun · Block A',
      dishId: 'item-chicken-fried-rice',
      dishName: 'Chicken Fried Rice',
      rating: 5,
      verdict: 'loved',
      comment: '5 mins from Keelakottaiyur gate — hot, generous portion and zero leak.'
    },
    {
      id: 'rev-lu-2',
      reviewer: 'Karthik · Block C',
      dishId: 'item-egg-kothu',
      dishName: 'Egg Kothu Parotta',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Classic late-night VIT staple after lab submissions.'
    },
    {
      id: 'rev-lu-3',
      reviewer: 'Rohan · Block A',
      dishId: 'item-chicken-biryani',
      dishName: 'Chicken Dum Biryani',
      rating: 4,
      verdict: 'loved',
      comment: 'Solid spice balance and packed tightly in a single-sitting tub.'
    }
  ],
  'rest-faasos': [
    {
      id: 'rev-fa-1',
      reviewer: 'Ananya · Block A',
      dishId: 'item-paneer-tikka-wrap',
      dishName: 'Masala Paneer Tikka Wrap',
      rating: 5,
      verdict: 'loved',
      comment: 'Best No-Plate exam wrap — eats cleanly with one hand at the desk.'
    },
    {
      id: 'rev-fa-2',
      reviewer: 'Dev · Lab 4',
      dishId: 'item-double-egg-roll',
      dishName: 'Double Egg Chatpata Roll',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Great protein-to-price ratio for a quick evening pod order.'
    },
    {
      id: 'rev-fa-3',
      reviewer: 'Raghav · Block A',
      dishId: 'item-classic-chicken-wrap',
      dishName: 'Classic Chicken Wrap',
      rating: 4,
      verdict: 'loved',
      comment: 'Arrives warm inside foil sleeve even after 10 PM curfew.'
    }
  ],
  'rest-chai-kings': [
    {
      id: 'rev-ck-1',
      reviewer: 'Meera · Block C',
      dishId: 'item-ginger-chai-bun',
      dishName: 'Ginger Chai Mini Flask + Bun Maska',
      rating: 5,
      verdict: 'loved',
      comment: 'Sealed flask stays piping hot for 40 minutes — lifesaver during midsems.'
    },
    {
      id: 'rev-ck-2',
      reviewer: 'Priya · Block A',
      dishId: 'item-cold-coffee',
      dishName: 'Cold Coffee Bottled',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Leak-proof glass bottle, smooth kick without sugar crash.'
    },
    {
      id: 'rev-ck-3',
      reviewer: 'Tanmay · Block A',
      dishId: 'item-puff-samosa',
      dishName: 'Veg Puff & Samosa Combo',
      rating: 4,
      verdict: 'loved',
      comment: 'Crisp pastry and super cheap to unlock a 4/4 Hostel Pod.'
    }
  ],
  'rest-new-punjabi': [
    {
      id: 'rev-np-1',
      reviewer: 'Vikram · Block C',
      dishId: 'item-pbm-half',
      dishName: 'Paneer Butter Masala Half',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Upgrades plain hostel mess rice instantly — always add Gravy Guard.'
    },
    {
      id: 'rev-np-2',
      reviewer: 'Sneha · Block A',
      dishId: 'item-dal-tadka-cup',
      dishName: 'Dal Tadka Single Cup',
      rating: 4,
      verdict: 'loved',
      comment: 'Comforting garlic tadka, spill-proof bowl kit makes dorm eating easy.'
    },
    {
      id: 'rev-np-3',
      reviewer: 'Arjun · Block A',
      dishId: 'item-chicken-curry-half',
      dishName: 'Homestyle Chicken Curry Half',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Rich gravy with tender pieces — great shared with mess chapatis.'
    }
  ],
  'rest-anandhi-bhavan': [
    {
      id: 'rev-ab-1',
      reviewer: 'Meera · Block C',
      dishId: 'item-podi-idlis',
      dishName: 'Ghee Podi Mini Idlis',
      rating: 5,
      verdict: 'loved',
      comment: 'Wooden picks included, pure veg and totally zero-mess.'
    },
    {
      id: 'rev-ab-2',
      reviewer: 'Rohan · Block A',
      dishId: 'item-filter-coffee',
      dishName: 'Filter Coffee Flask',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Authentic degree decoction for early 8 AM lab prep.'
    }
  ],
  'rest-good-bowl': [
    {
      id: 'rev-gb-1',
      reviewer: 'Ananya · Block A',
      dishId: 'item-rajma-bowl',
      dishName: 'Rajma Chawal Mini Bowl',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Exact single-sitting portion with spoon sealed on top.'
    },
    {
      id: 'rev-gb-2',
      reviewer: 'Karthik · Block C',
      dishId: 'item-periperi-bowl',
      dishName: 'Peri-Peri Chicken Rice Bowl',
      rating: 4.5,
      verdict: 'loved',
      comment: 'Filling post-gym dinner that needs zero extra plates.'
    }
  ]
};

export const MENU_ITEMS = [
  // ---- Luluva Family Restaurant ----
  {
    id: 'item-chicken-fried-rice',
    restaurantId: 'rest-luluva',
    restaurantName: 'Luluva Family Restaurant',
    name: 'Chicken Fried Rice',
    description: 'Wok-tossed basmati with pepper chicken, scrambled egg & spring onions in a single-sitting tub.',
    price: 135,
    originalPrice: 165,
    isVeg: false,
    rating: 4.4,
    prepMins: 12,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: true,
    category: 'Biryani & Rice',
    imageUrl:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-chicken-biryani',
    restaurantId: 'rest-luluva',
    restaurantName: 'Luluva Family Restaurant',
    name: 'Chicken Dum Biryani',
    description: 'Aromatic seeraga samba style dum biryani served with sealed raita & salan cups.',
    price: 179,
    originalPrice: 215,
    isVeg: false,
    rating: 4.3,
    prepMins: 14,
    dormReadyTags: ['single-sitting'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Biryani & Rice',
    imageUrl:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-egg-kothu',
    restaurantId: 'rest-luluva',
    restaurantName: 'Luluva Family Restaurant',
    name: 'Egg Kothu Parotta',
    description: 'Minced flaky parotta tossed on high flame with two eggs, curry leaf & mild salan.',
    price: 120,
    originalPrice: 145,
    isVeg: false,
    rating: 4.5,
    prepMins: 11,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'South Indian',
    imageUrl:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-pepper-chicken',
    restaurantId: 'rest-luluva',
    restaurantName: 'Luluva Family Restaurant',
    name: 'Pepper Chicken Dry',
    description: 'High-protein dry-roasted boneless chicken with crushed Tellicherry pepper & onions.',
    price: 155,
    originalPrice: 185,
    isVeg: false,
    rating: 4.3,
    prepMins: 12,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Starters',
    imageUrl:
      'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80'
  },

  // ---- Faasos ----
  {
    id: 'item-paneer-tikka-wrap',
    restaurantId: 'rest-faasos',
    restaurantName: 'Faasos - Wraps, Rolls & Shawarma',
    name: 'Masala Paneer Tikka Wrap',
    description: 'Char-grilled spiced paneer cubes folded in a crisp flaky paratha with mint mayo.',
    price: 129,
    originalPrice: 159,
    isVeg: true,
    rating: 4.5,
    prepMins: 10,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: true,
    category: 'Wraps & Rolls',
    imageUrl:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-double-egg-roll',
    restaurantId: 'rest-faasos',
    restaurantName: 'Faasos - Wraps, Rolls & Shawarma',
    name: 'Double Egg Chatpata Roll',
    description: 'Two fluffy eggs layered with tangy onion slaw & chaat masala in a hand-held wrap.',
    price: 109,
    originalPrice: 135,
    isVeg: false,
    rating: 4.4,
    prepMins: 8,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Wraps & Rolls',
    imageUrl:
      'https://images.unsplash.com/photo-1529059997568-3d847b1154f0?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-classic-chicken-wrap',
    restaurantId: 'rest-faasos',
    restaurantName: 'Faasos - Wraps, Rolls & Shawarma',
    name: 'Classic Chicken Wrap',
    description: 'Juicy roasted chicken strips wrapped tight with herb mayo & crisp iceberg.',
    price: 139,
    originalPrice: 169,
    isVeg: false,
    rating: 4.4,
    prepMins: 9,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Wraps & Rolls',
    imageUrl:
      'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=500&q=80'
  },

  // ---- Chai Kings ----
  {
    id: 'item-ginger-chai-bun',
    restaurantId: 'rest-chai-kings',
    restaurantName: 'Chai Kings',
    name: 'Ginger Chai Mini Flask + Bun Maska',
    description: 'Insulated 250 ml flask of strong ginger chai paired with warm buttered bun maska.',
    price: 95,
    originalPrice: 125,
    isVeg: true,
    rating: 4.6,
    prepMins: 6,
    dormReadyTags: ['zero-utensil', 'single-sitting'],
    requiresGravyGuard: false,
    isBestseller: true,
    category: 'Study Fuel',
    imageUrl:
      'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-cold-coffee',
    restaurantId: 'rest-chai-kings',
    restaurantName: 'Chai Kings',
    name: 'Cold Coffee Bottled',
    description: 'Chilled espresso-milk blend in a tamper-sealed bottle — zero spill in pod bags.',
    price: 89,
    originalPrice: 110,
    isVeg: true,
    rating: 4.6,
    prepMins: 4,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Study Fuel',
    imageUrl:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-puff-samosa',
    restaurantId: 'rest-chai-kings',
    restaurantName: 'Chai Kings',
    name: 'Veg Puff & Samosa Combo',
    description: 'Flaky bakery veg puff paired with two crisp mini potato samosas & mint dip.',
    price: 69,
    originalPrice: 90,
    isVeg: true,
    rating: 4.4,
    prepMins: 5,
    dormReadyTags: ['zero-utensil', 'single-sitting'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Snacks',
    imageUrl:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80'
  },

  // ---- Hotel New Punjabi Dhaba ----
  {
    id: 'item-pbm-half',
    restaurantId: 'rest-new-punjabi',
    restaurantName: 'Hotel New Punjabi Dhaba',
    name: 'Paneer Butter Masala Half',
    description: 'Rich tomato-cashew paneer gravy sized to upgrade plain hostel mess rice or roti.',
    price: 85,
    originalPrice: 120,
    isVeg: true,
    rating: 4.3,
    prepMins: 12,
    dormReadyTags: ['single-sitting'],
    requiresGravyGuard: true,
    isBestseller: false,
    gravyWarning: 'Rich gravy in pouch — add a spill-proof bowl & spoon kit for your dorm desk.',
    category: 'Mess-Gap Sides',
    imageUrl:
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-dal-tadka-cup',
    restaurantId: 'rest-new-punjabi',
    restaurantName: 'Hotel New Punjabi Dhaba',
    name: 'Dal Tadka Single Cup',
    description: 'Single-portion high-protein yellow dal tempered with jeera, ghee & roasted garlic.',
    price: 65,
    originalPrice: 90,
    isVeg: true,
    rating: 4.2,
    prepMins: 9,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: true,
    isBestseller: false,
    gravyWarning: 'Hot dal can spill on bedsheets or notebooks — add our spill-proof bowl & spoon.',
    category: 'Mess-Gap Sides',
    imageUrl:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-chole-box',
    restaurantId: 'rest-new-punjabi',
    restaurantName: 'Hotel New Punjabi Dhaba',
    name: 'Amritsari Chole Box',
    description: 'Slow-braised chickpea curry packed to pair with mess chapatis or bread.',
    price: 115,
    originalPrice: 150,
    isVeg: true,
    rating: 4.2,
    prepMins: 11,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: true,
    isBestseller: false,
    gravyWarning: 'Semi-dry chole gravy needs a sturdy bowl & spoon for mess-free hostel eating.',
    category: 'Mess-Gap Sides',
    imageUrl:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-chicken-curry-half',
    restaurantId: 'rest-new-punjabi',
    restaurantName: 'Hotel New Punjabi Dhaba',
    name: 'Homestyle Chicken Curry Half',
    description: 'Slow-cooked protein curry made to upgrade boring mess dal-chawal.',
    price: 95,
    originalPrice: 135,
    isVeg: false,
    rating: 4.4,
    prepMins: 14,
    dormReadyTags: ['single-sitting'],
    requiresGravyGuard: true,
    isBestseller: false,
    gravyWarning: 'Hot chicken curry leaks easily in hostel rooms without a rigid bowl & spoon.',
    category: 'Mess-Gap Sides',
    imageUrl:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=500&q=80'
  },

  // ---- Anandhi Bhavan ----
  {
    id: 'item-podi-idlis',
    restaurantId: 'rest-anandhi-bhavan',
    restaurantName: 'Anandhi Bhavan',
    name: 'Ghee Podi Mini Idlis',
    description: 'Steamed mini button idlis tossed in sesame podi & ghee with wooden skewers.',
    price: 79,
    originalPrice: 99,
    isVeg: true,
    rating: 4.5,
    prepMins: 7,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: true,
    category: 'Dorm-Ready',
    imageUrl:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-masala-dosa-roll',
    restaurantId: 'rest-anandhi-bhavan',
    restaurantName: 'Anandhi Bhavan',
    name: 'Masala Dosa Roll-Pack',
    description: 'Crisp masala dosa rolled tight in butter paper with dry chutney podi pack.',
    price: 85,
    originalPrice: 105,
    isVeg: true,
    rating: 4.4,
    prepMins: 9,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Dorm-Ready',
    imageUrl:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-filter-coffee',
    restaurantId: 'rest-anandhi-bhavan',
    restaurantName: 'Anandhi Bhavan',
    name: 'Filter Coffee Flask',
    description: 'Strong Madras degree filter coffee sealed hot in a compact 250 ml flask.',
    price: 65,
    originalPrice: 80,
    isVeg: true,
    rating: 4.6,
    prepMins: 5,
    dormReadyTags: ['zero-utensil', 'single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Study Fuel',
    imageUrl:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80'
  },

  // ---- The Good Bowl ----
  {
    id: 'item-rajma-bowl',
    restaurantId: 'rest-good-bowl',
    restaurantName: 'The Good Bowl',
    name: 'Rajma Chawal Mini Bowl',
    description: 'Homestyle Punjabi rajma layered over steamed jeera rice with sealed spoon.',
    price: 119,
    originalPrice: 149,
    isVeg: true,
    rating: 4.4,
    prepMins: 10,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Rice Bowls',
    imageUrl:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-paneer-bowl',
    restaurantId: 'rest-good-bowl',
    restaurantName: 'The Good Bowl',
    name: 'Paneer Tikka Rice Bowl',
    description: 'Smoky paneer tikka tossed with herb rice & creamy tikka sauce in one bowl.',
    price: 139,
    originalPrice: 175,
    isVeg: true,
    rating: 4.3,
    prepMins: 11,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Rice Bowls',
    imageUrl:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'item-periperi-bowl',
    restaurantId: 'rest-good-bowl',
    restaurantName: 'The Good Bowl',
    name: 'Peri-Peri Chicken Rice Bowl',
    description: 'High-protein grilled peri-peri chicken served over spiced pulao rice.',
    price: 149,
    originalPrice: 189,
    isVeg: false,
    rating: 4.4,
    prepMins: 12,
    dormReadyTags: ['single-sitting', 'low-gi'],
    requiresGravyGuard: false,
    isBestseller: false,
    category: 'Rice Bowls',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80'
  }
];

export const FLASH_STASH_BAGS = [
  {
    id: 'stash-chai-kings-box',
    restaurantId: 'rest-chai-kings',
    restaurantName: 'Chai Kings · Kelambakkam',
    name: 'Flash-Stash Evening Bakery Box',
    contentsHint: 'Croissant, garlic bun & muffin sealed at close',
    price: 79,
    originalPrice: 210,
    discountPct: 62,
    stock: 4,
    isVeg: true,
    pickupWindow: '9:30 – 11:30 PM',
    fssaiPrepTime: 'Prepped 8:45 PM',
    consumeSla: 'Eat within 2 hrs',
    sealRule: 'Same-day sealed',
    verifiedPincode: '600127',
    dormReadyTags: ['zero-utensil', 'single-sitting'],
    imageUrl:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    isFlagship: true
  },
  {
    id: 'stash-anandhi-tiffin',
    restaurantId: 'rest-anandhi-bhavan',
    restaurantName: 'Anandhi Bhavan · Mambakkam',
    name: 'Midnight Savoury Tiffin Bag',
    contentsHint: '2 veg puffs + mini podi idli pack',
    price: 59,
    originalPrice: 145,
    discountPct: 59,
    stock: 3,
    isVeg: true,
    pickupWindow: '9:30 – 11:30 PM',
    fssaiPrepTime: 'Prepped 8:50 PM',
    consumeSla: 'Eat within 2 hrs',
    sealRule: 'Same-day sealed',
    verifiedPincode: '600127',
    dormReadyTags: ['zero-utensil', 'single-sitting'],
    imageUrl:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    isFlagship: false
  },
  {
    id: 'stash-faasos-wrap',
    restaurantId: 'rest-faasos',
    restaurantName: 'Faasos · Ponmar',
    name: 'Surplus Half-Wrap Combo',
    contentsHint: '2 half-wraps + brownie bite from evening batch',
    price: 69,
    originalPrice: 180,
    discountPct: 62,
    stock: 5,
    isVeg: true,
    pickupWindow: '9:30 – 11:30 PM',
    fssaiPrepTime: 'Prepped 9:00 PM',
    consumeSla: 'Eat within 2 hrs',
    sealRule: 'Same-day sealed',
    verifiedPincode: '600127',
    dormReadyTags: ['zero-utensil', 'single-sitting'],
    imageUrl:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
    isFlagship: false
  }
];

export const INSTAMART_PRODUCTS = [
  {
    id: 'im-filter-coffee',
    name: 'Filter Coffee Concentrate',
    brand: 'Sleepy Roast',
    unit: '200 ml · 8 cups',
    price: 119,
    mrp: 149,
    category: 'Study Fuel',
    tag: 'Low-GI',
    deliveryMins: 11,
    isVeg: true,
    imageUrl:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'im-ors',
    name: 'ORS Electrolytes (Citrus)',
    brand: 'Enerzal Zero',
    unit: 'Pack of 4 sachets',
    price: 42,
    mrp: 52,
    category: 'Hydration',
    tag: 'Exam Essential',
    deliveryMins: 11,
    isVeg: true,
    imageUrl:
      'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'im-greek-yogurt',
    name: 'Greek Yogurt (Plain High-Protein)',
    brand: 'Epigamia',
    unit: '100g cup + spoon',
    price: 55,
    mrp: 65,
    category: 'Mess Sides',
    tag: 'Mess-Gap Pairing',
    deliveryMins: 11,
    isVeg: true,
    imageUrl:
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'im-dark-chocolate',
    name: '70% Dark Chocolate Bar',
    brand: 'Amul Origin',
    unit: '150 g',
    price: 99,
    mrp: 120,
    category: 'Study Fuel',
    tag: 'Focus Boost',
    deliveryMins: 11,
    isVeg: true,
    imageUrl:
      'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'im-bananas',
    name: 'Robusta Bananas (Power Pack)',
    brand: 'Fresh Harvest',
    unit: '4 pcs',
    price: 34,
    mrp: 45,
    category: 'Mess Sides',
    tag: 'Zero-Utensil',
    deliveryMins: 11,
    isVeg: true,
    imageUrl:
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'im-roasted-makhana',
    name: 'Peri-Peri Roasted Makhana',
    brand: 'Farmley',
    unit: '65 g pouch',
    price: 68,
    mrp: 85,
    category: 'Late-Night Crunch',
    tag: 'Low-GI',
    deliveryMins: 11,
    isVeg: true,
    imageUrl:
      'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=500&q=80'
  }
];

export const DINEOUT_RESTAURANTS = [
  {
    id: 'dine-courtyard',
    name: 'The Courtyard Bistro',
    area: 'Vandalur-Kelambakkam Rd · 1.2 km',
    cuisine: 'Pizzas · Pastas · Mocktails',
    rating: 4.4,
    costForGroup: '₹800 for 4',
    offer: 'FLAT 30% OFF + Student Perk',
    studentBadge: 'Post-Exam Group Table',
    slots: ['7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM'],
    imageUrl:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'dine-tiffin-room',
    name: 'Malgudi Tiffin & Grill',
    area: 'New Town Circle · 1.8 km',
    cuisine: 'South Indian · Chinese',
    rating: 4.6,
    costForGroup: '₹650 for 4',
    offer: '25% OFF on Pre-Booked Tables',
    studentBadge: 'No Min Cart · Verified ID',
    slots: ['1:15 PM', '6:30 PM', '7:45 PM', '8:30 PM'],
    imageUrl:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'dine-rooftop-chai',
    name: 'Skyline Study Terrace',
    area: 'Near Academic Gate · 0.8 km',
    cuisine: 'Cafe · Burgers · Shakes',
    rating: 4.5,
    costForGroup: '₹720 for 4',
    offer: 'FREE Fries on 4+ Student Table',
    studentBadge: 'Wi-Fi + Plugs Friendly',
    slots: ['5:00 PM', '6:00 PM', '7:30 PM', '9:30 PM'],
    imageUrl:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=700&q=80'
  }
];

export const SCENES_EVENTS = [
  {
    id: 'scene-open-mic',
    title: 'Post-Midsem Open Mic & Chai',
    venue: 'Campus Amphitheatre Lawn',
    dateLabel: 'Sat · 7:30 PM',
    price: 99,
    tag: 'Student Special',
    spotsLeft: 18,
    imageUrl:
      'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'scene-indie-night',
    title: 'Rooftop Acoustic Indie Jam',
    venue: 'Skyline Terrace · 0.8 km',
    dateLabel: 'Sun · 6:30 PM',
    price: 149,
    tag: 'Budget Hangout',
    spotsLeft: 9,
    imageUrl:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'scene-board-games',
    title: 'Catan & Cold Brew Evening',
    venue: 'Chai Kings Loft · Kelambakkam',
    dateLabel: 'Fri · 8:00 PM',
    price: 79,
    tag: 'Incl. ₹50 Cafe Credit',
    spotsLeft: 12,
    imageUrl:
      'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=700&q=80'
  }
];
