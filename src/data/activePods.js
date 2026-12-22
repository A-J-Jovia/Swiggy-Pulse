export const INITIAL_PODS = [
  {
    id: 'pod-block-a',
    blockName: 'Hostel Block A Pod',
    gateId: 'gate-academic',
    dropPoint: 'Block A Porch · Pooled Drop',
    joinedCount: 3,
    targetCount: 4,
    maxCapacity: 6,
    minCartValue: 75,
    timeLeftSeconds: 480, // 8 mins
    extraDetourKm: 0.4,
    detourCapKm: 1.0,
    isLocked: false,
    status: 'open', // open | unlocked | off_peak
    activeTripDishes: ['item-chicken-fried-rice', 'item-cold-coffee', 'item-paneer-kathi', 'stash-bakery-box'],
    participants: [
      { id: 'u1', name: 'Rohan (A-204)', item: 'Zero-Sugar Cold Coffee', amount: 75, confirmed: true },
      { id: 'u2', name: 'Ananya (A-312)', item: 'Charred Paneer Kathi Roll', amount: 89, confirmed: true },
      { id: 'u3', name: 'Karthik (A-109)', item: 'Masala Cheese Maggi + ORS', amount: 101, confirmed: true }
    ]
  },
  {
    id: 'pod-block-c',
    blockName: 'Hostel Block C Pod (Off-Peak)',
    gateId: 'gate-block-c',
    dropPoint: 'Block C Warden Desk',
    joinedCount: 2,
    targetCount: 4,
    maxCapacity: 6,
    minCartValue: 75,
    timeLeftSeconds: 185, // ~3 mins left — demonstrates off-peak fallback
    extraDetourKm: 0.7,
    detourCapKm: 1.0,
    isLocked: false,
    status: 'off_peak',
    activeTripDishes: ['item-egg-bhurji-wrap', 'item-idli-podi'],
    participants: [
      { id: 'u4', name: 'Meera (C-118)', item: 'Double-Egg Bhurji Pocket', amount: 79, confirmed: true },
      { id: 'u5', name: 'Vikram (C-402)', item: 'Ghee Podi Button Idlis', amount: 69, confirmed: true }
    ]
  },
  {
    id: 'pod-library',
    blockName: 'Chem Lab & Library Pod',
    gateId: 'gate-main-highway',
    dropPoint: 'Chem Lab Annex Bench 4',
    joinedCount: 1,
    targetCount: 4,
    maxCapacity: 5,
    minCartValue: 75,
    timeLeftSeconds: 740,
    extraDetourKm: 1.3, // exceeds 1 km cap example!
    detourCapKm: 1.0,
    isLocked: false,
    status: 'detour_split',
    activeTripDishes: ['item-sattu-protein'],
    participants: [
      { id: 'u6', name: 'Dev (Lab 4)', item: 'Spiced Sattu & Mint Cooler', amount: 79, confirmed: true }
    ]
  }
];
