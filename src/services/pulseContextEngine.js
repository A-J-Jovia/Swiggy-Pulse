import { resolveGateByHour, PILOT_THRESHOLDS } from '../data/campusConfig';

export function resolveActiveGate(hour) {
  return resolveGateByHour(hour);
}

export function checkPodDetour(extraDetourKm, capKm = PILOT_THRESHOLDS.riderDetourCapKm) {
  const allowed = extraDetourKm <= capKm;
  return {
    allowed,
    extraDetourKm,
    capKm,
    reason: allowed
      ? `Within ${capKm.toFixed(1)} km rider detour cap (+${extraDetourKm.toFixed(1)} km)`
      : `Exceeds ${capKm.toFixed(1)} km cap (+${extraDetourKm.toFixed(1)} km) — auto-splitting into separate pod`
  };
}

export function calculateCartPricing({
  items,
  selectedPod,
  messVoucherAmount,
  myFeeLimit,
  walletBalance
}) {
  const foodSubtotal = items.reduce((sum, entry) => sum + entry.price * entry.qty, 0);
  const itemCount = items.reduce((sum, entry) => sum + entry.qty, 0);
  const gravyKitCount = items
    .filter((entry) => entry.isGravyKit)
    .reduce((sum, entry) => sum + entry.qty, 0);

  const meetsMinCart = foodSubtotal >= PILOT_THRESHOLDS.minCartValue;
  const projectedPodCount = selectedPod ? selectedPod.joinedCount + (meetsMinCart ? 1 : 0) : 0;
  const podUnlocked = Boolean(
    selectedPod &&
      selectedPod.extraDetourKm <= selectedPod.detourCapKm &&
      meetsMinCart &&
      projectedPodCount >= selectedPod.targetCount
  );

  // Base fee calculation
  const baseDeliveryFee = podUnlocked
    ? 0
    : selectedPod && meetsMinCart
      ? PILOT_THRESHOLDS.activeTripSwitchFee
      : PILOT_THRESHOLDS.standaloneDeliveryFee;

  const platformFee = podUnlocked ? 0 : 6;
  const totalFees = baseDeliveryFee + platformFee;
  const exceedsFeeLimit = totalFees > myFeeLimit && !podUnlocked;

  const applicableVoucher = Math.min(messVoucherAmount, foodSubtotal);
  const netPayable = Math.max(0, foodSubtotal - applicableVoucher + totalFees);

  // Wallet-lock pre-auth covers the max standalone fee case until pod locks
  const maxAuthAmount = Math.max(netPayable, foodSubtotal - applicableVoucher + PILOT_THRESHOLDS.standaloneDeliveryFee);
  const walletSufficient = walletBalance >= maxAuthAmount;

  return {
    foodSubtotal,
    itemCount,
    gravyKitCount,
    meetsMinCart,
    projectedPodCount,
    podUnlocked,
    baseDeliveryFee,
    platformFee,
    totalFees,
    exceedsFeeLimit,
    applicableVoucher,
    netPayable,
    maxAuthAmount,
    walletSufficient,
    savingsVsStandalone: Math.max(0, PILOT_THRESHOLDS.standaloneDeliveryFee + 6 - totalFees + applicableVoucher)
  };
}

export function rankTasteMemorySwitch(tasteMemoryDishes, activeTripDishIds, menuItems, flashStashBags) {
  const allCatalog = [...menuItems, ...flashStashBags];
  const activeMatches = tasteMemoryDishes
    .filter((fav) => activeTripDishIds.includes(fav.itemId))
    .sort((a, b) => b.ordersCount - a.ordersCount);

  if (activeMatches.length > 0) {
    const match = allCatalog.find((x) => x.id === activeMatches[0].itemId);
    if (match) {
      return {
        item: match,
        reason: `Ordered ${activeMatches[0].ordersCount}× before · already riding on active Block A trip`,
        fee: PILOT_THRESHOLDS.activeTripSwitchFee,
        ordersCount: activeMatches[0].ordersCount
      };
    }
  }

  const fallback = allCatalog.find((x) => activeTripDishIds.includes(x.id)) || menuItems[0];
  return {
    item: fallback,
    reason: 'Best-rated dorm-ready dish on the active Block A trip',
    fee: PILOT_THRESHOLDS.activeTripSwitchFee,
    ordersCount: 4
  };
}

const FOOD_SYNONYMS = [
  [/\bbiriy?ani\b/gi, 'biryani'],
  [/\bbryani\b/gi, 'biryani'],
  [/\bparot+a\b/gi, 'parotta'],
  [/\bparath+a\b/gi, 'parotta'],
  [/\bshawa?rma\b/gi, 'wrap'],
  [/\bpane+r\b/gi, 'paneer'],
  [/\bmasal+a\b/gi, 'masala'],
  [/\bcoff+e+\b/gi, 'coffee'],
  [/\bchay\b|\btea\b/gi, 'chai'],
  [/\bidly\b/gi, 'idli'],
  [/\bdosai\b|\bthosai\b/gi, 'dosa'],
  [/\bmagg+i+e?\b/gi, 'maggi'],
  [/\bcrois+ant\b/gi, 'bakery'],
  [/\bkothu\b/gi, 'kothu'],
  [/\bchiken\b|\bchk\b/gi, 'chicken']
];

const DISH_KEYWORDS = [
  'biryani',
  'fried rice',
  'kothu',
  'parotta',
  'pepper chicken',
  'roll',
  'wrap',
  'coffee',
  'chai',
  'idli',
  'dosa',
  'paneer',
  'chicken',
  'dal',
  'chole',
  'rajma',
  'bowl',
  'puff',
  'samosa',
  'maggi',
  'croissant',
  'bakery',
  'bun'
];

export function normalizeFoodQuery(rawText = '') {
  let out = String(rawText || '').toLowerCase().trim();
  for (const [pattern, replacement] of FOOD_SYNONYMS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function extractDishKeywords(promptText = '') {
  const normalized = normalizeFoodQuery(promptText);
  return DISH_KEYWORDS.filter((kw) => normalized.includes(kw));
}

export function parseCopilotPrompt(promptText) {
  const text = normalizeFoodQuery(promptText);
  const budgetMatch = text.match(/₹\s*(\d+)|(\d+)\s*(?:rs|rupees|budget)/i);
  const maxBudget = budgetMatch ? parseInt(budgetMatch[1] || budgetMatch[2], 10) : null;
  const keywords = extractDishKeywords(text);

  return {
    rawPrompt: promptText,
    normalizedPrompt: text,
    keywords,
    maxBudget,
    skippedMess: /skip|mess/.test(text),
    inLab: /lab|bench|library|curfew/.test(text),
    isCommute: /train|metro|bus|station|commut|exit/.test(text),
    wantsCoffeeOrFuel: /coffee|caffeine|electrolyte|ors|study|exam|protein|fuel/.test(text),
    wantsZeroUtensil: /no plate|zero|roll|wrap|dorm|spoon/.test(text),
    wantsSurplus: /flash|stash|surplus|bakery|late|night|9:30/.test(text)
  };
}
