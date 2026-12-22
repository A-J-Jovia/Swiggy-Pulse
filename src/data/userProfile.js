export const DEFAULT_USER_PROFILE = {
  id: 'stu-arjun-01',
  name: 'Arjun Menon',
  room: 'Hostel Block A · Room 214',
  email: 'arjun.m@vitstudent.ac.in',
  isVerifiedStudent: false,
  verificationMethod: 'local_ocr_token',
  campusId: 'VIT-CHN-CAMPUS-01',
  myFeeLimit: 25, // Personal fee ceiling (₹)
  swiggyMoneyBalance: 250, // Used for Wallet-Lock pre-auth
  messDinnerSkipped: false,
  messSkipClaimedAt: null,
  messVoucherAmount: 0, // Becomes 30 when mess skipped ≥ 3h ahead
  preAuthDropSpot: 'Main Highway Gate Rack #3',
  tasteMemoryDishes: [
    { itemId: 'item-chicken-fried-rice', name: 'Chicken Fried Rice', ordersCount: 16, price: 119 },
    { itemId: 'item-cold-coffee', name: 'Zero-Sugar Cold Coffee', ordersCount: 14, price: 75 },
    { itemId: 'item-paneer-kathi', name: 'Charred Paneer Kathi Roll', ordersCount: 11, price: 89 },
    { itemId: 'item-idli-podi', name: 'Ghee Podi Button Idlis (6 pcs)', ordersCount: 8, price: 69 }
  ],
  language: 'en'
};
