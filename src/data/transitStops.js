export const TRANSIT_STOPS = [
  {
    id: 'stop-metro-vandalur',
    name: 'Vandalur Rail Exit B',
    type: 'Suburban Rail',
    etaMinutesFromNow: 22,
    riderTransitMins: 8,
    kitchenPrepMins: 10,
    coords: [12.8914, 80.0815],
    restaurantCoords: [12.8665, 80.1185],
    polyline: [
      [12.8665, 80.1185],
      [12.8742, 80.1060],
      [12.8828, 80.0935],
      [12.8914, 80.0815]
    ],
    suggestedItemIds: ['item-paneer-tikka-wrap', 'item-cold-coffee']
  },
  {
    id: 'stop-bus-kelambakkam',
    name: 'Kelambakkam Bus Hub Bay 2',
    type: 'MTC Hub',
    etaMinutesFromNow: 18,
    riderTransitMins: 6,
    kitchenPrepMins: 8,
    coords: [12.7905, 80.2215],
    restaurantCoords: [12.8152, 80.1885],
    polyline: [
      [12.8152, 80.1885],
      [12.8075, 80.1992],
      [12.7988, 80.2108],
      [12.7905, 80.2215]
    ],
    suggestedItemIds: ['item-chicken-fried-rice', 'item-cold-coffee']
  },
  {
    id: 'stop-campus-highway',
    name: 'Vandalur-Kelambakkam Gate',
    type: 'Campus Shuttle',
    etaMinutesFromNow: 16,
    riderTransitMins: 5,
    kitchenPrepMins: 7,
    coords: [12.8406, 80.1534],
    restaurantCoords: [12.8448, 80.1462],
    polyline: [
      [12.8448, 80.1462],
      [12.8434, 80.1486],
      [12.8419, 80.1511],
      [12.8406, 80.1534]
    ],
    suggestedItemIds: ['item-ginger-chai-bun', 'item-podi-idlis']
  }
];
