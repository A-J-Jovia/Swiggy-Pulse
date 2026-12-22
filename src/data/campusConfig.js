export const CAMPUS_INFO = {
  id: 'VIT-CHN-CAMPUS-01',
  name: 'VIT Chennai Campus',
  shortName: 'VIT Chennai',
  pincode: '600127',
  city: 'Chennai',
  messName: 'Hostel Block A Mess',
  center: [12.8406, 80.1534],
  gpsLabel: '12.8406° N, 80.1534° E'
};

export const PILOT_THRESHOLDS = {
  minPodOrders: 4,
  minCartValue: 75,
  podWindowMinutes: 15,
  riderDetourCapKm: 1.0,
  messSkipRebate: 30,
  messSkipLeadHours: 3,
  gravyGuardKitPrice: 12,
  standaloneDeliveryFee: 40,
  activeTripSwitchFee: 18
};

export function getLiveClockPreset() {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const time24 = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const shortLabel = now.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
  return {
    id: 'live',
    label: `Live Now (${shortLabel})`,
    shortLabel,
    time24,
    hour,
    minute,
    isLive: true,
    periodTag: 'Real Clock',
    recommendedMode: hour >= 22 || hour < 6 ? 'lab' : hour >= 16 && hour < 19 ? 'transit' : 'hostel',
    description: 'Real browser local time · gate auto-resolved by current hour'
  };
}

export const DEMO_CLOCK_PRESETS = [
  {
    id: 'live',
    label: 'Live Now (Real Time)',
    shortLabel: 'Live',
    time24: '00:00',
    hour: new Date().getHours(),
    minute: new Date().getMinutes(),
    isLive: true,
    periodTag: 'Real Clock',
    recommendedMode: null,
    description: 'Uses your real local browser time'
  },
  {
    id: 'lunch',
    label: '1:00 PM Lunch Rush',
    shortLabel: '1:00 PM',
    time24: '13:00',
    hour: 13,
    minute: 0,
    isLive: false,
    periodTag: 'Lunch Peak',
    recommendedMode: 'hostel',
    description: 'Hostel Block C Gate open · Regular lunch crowds'
  },
  {
    id: 'commute',
    label: '5:30 PM Commute',
    shortLabel: '5:30 PM',
    time24: '17:30',
    hour: 17,
    minute: 30,
    isLive: false,
    periodTag: 'Transit Window',
    recommendedMode: 'transit',
    description: 'Day-Scholar Transit Intercept live (4:30–7:00 PM)'
  },
  {
    id: 'exam',
    label: '9:35 PM Exam Night',
    shortLabel: '9:35 PM',
    time24: '21:35',
    hour: 21,
    minute: 35,
    isLive: false,
    periodTag: 'Flash-Stash Live',
    recommendedMode: 'hostel',
    description: 'Flash-Stash open (9:30–11:30 PM) · Block A Pod closing in 8 min'
  },
  {
    id: 'curfew',
    label: '10:30 PM Curfew',
    shortLabel: '10:30 PM',
    time24: '22:30',
    hour: 22,
    minute: 30,
    isLive: false,
    periodTag: 'Curfew Active',
    recommendedMode: 'lab',
    description: 'Main Highway Gate security desk · Photo Drop required'
  }
];

export const CAMPUS_GATES = [
  {
    id: 'gate-block-c',
    name: 'Hostel Block C Gate',
    shortName: 'Block C Gate',
    activeRange: '06:00 – 19:59',
    startHour: 6,
    endHour: 20,
    statusLabel: 'Open for Riders',
    instructions: 'Enter via East Service Lane, park beside cycle stand. Hand-off at Block C warden desk.',
    handOffType: 'Direct / Desk Drop',
    dropSpots: ['Block C Warden Desk', 'Block A Common Room Porch', 'Block C Cycle Bay'],
    coords: [12.8422, 80.1520],
    polygon: [
      [12.8429, 80.1512],
      [12.8429, 80.1528],
      [12.8415, 80.1528],
      [12.8415, 80.1512]
    ]
  },
  {
    id: 'gate-academic',
    name: 'Academic Gate (North)',
    shortName: 'Academic Gate',
    activeRange: '20:00 – 21:59',
    startHour: 20,
    endHour: 22,
    statusLabel: 'Evening Entry Active',
    instructions: 'Hostel Block C Gate locked at 8 PM. Route riders to North Academic Gate — guard desk accepts pooled pods.',
    handOffType: 'Pooled Gate / Photo Drop',
    dropSpots: ['Academic Gate Guard Desk', 'Chem Lab Annex Bench 4', 'Library Night Porch'],
    coords: [12.8412, 80.1552],
    polygon: [
      [12.8419, 80.1544],
      [12.8419, 80.1560],
      [12.8404, 80.1560],
      [12.8404, 80.1544]
    ]
  },
  {
    id: 'gate-main-highway',
    name: 'Main Highway Gate',
    shortName: 'Main Highway Gate',
    activeRange: '22:00 – 05:59',
    startHour: 22,
    endHour: 6,
    statusLabel: 'Curfew Photo Drop Only',
    instructions: 'Internal gates closed after 10 PM. Rider deposits sealed bag on numbered rack & uploads GPS photo.',
    handOffType: 'Mandatory Photo Drop',
    dropSpots: ['Main Highway Gate Rack #3', 'Night Security Window B', 'Hostel Warden Pickup Crate'],
    coords: [12.8406, 80.1534],
    polygon: [
      [12.8413, 80.1525],
      [12.8413, 80.1543],
      [12.8399, 80.1543],
      [12.8399, 80.1525]
    ]
  }
];

export const CONTEXT_MODES = [
  {
    id: 'hostel',
    label: 'Hostel Exam Mode',
    shortLabel: 'Hostel Exam',
    subtitle: 'Low-GI fuel, Flash-Stash & ₹0 pods'
  },
  {
    id: 'transit',
    label: 'Day-Scholar Transit',
    shortLabel: 'Transit',
    subtitle: 'Hold dispatch to match train/bus exit'
  },
  {
    id: 'lab',
    label: 'Lab / Curfew Mode',
    shortLabel: 'Lab / Curfew',
    subtitle: 'Pre-authorised Photo Drop · zero OTP'
  }
];

export function resolveGateByHour(hour) {
  if (hour >= 6 && hour < 20) return CAMPUS_GATES[0];
  if (hour >= 20 && hour < 22) return CAMPUS_GATES[1];
  return CAMPUS_GATES[2];
}
