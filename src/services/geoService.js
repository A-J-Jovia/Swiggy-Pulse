// OSRM route lookup with instant deterministic fallback so demos never stall offline
export async function fetchTransitRoute(stop) {
  try {
    const [rLat, rLng] = stop.restaurantCoords;
    const [sLat, sLng] = stop.coords;
    const url = `https://router.project-osrm.org/route/v1/driving/${rLng},${rLat};${sLng},${sLat}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error('OSRM unavailable');
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route?.geometry?.coordinates?.length) throw new Error('No route geometry');
    return {
      source: 'osrm-live',
      polyline: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      durationMins: Math.max(4, Math.round(route.duration / 60)),
      distanceKm: +(route.distance / 1000).toFixed(2)
    };
  } catch {
    return {
      source: 'deterministic-fallback',
      polyline: stop.polyline,
      durationMins: stop.riderTransitMins,
      distanceKm: +(stop.riderTransitMins * 0.28).toFixed(2)
    };
  }
}
