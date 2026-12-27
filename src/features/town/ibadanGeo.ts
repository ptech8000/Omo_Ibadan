/**
 * Real Ibadan, Oyo State GPS-to-3D World Projection
 * Anchor: Mokola Roundabout (7.4038° N, 3.8920° E) -> World [0, 0]
 * Google Maps Reference: https://www.google.com/maps/place/Ibadan,+Oyo/@7.3870801,3.822658,12z
 */
export const IBADAN_ANCHOR = {
  lat: 7.4038,
  lng: 3.892
};

/**
 * Converts real Ibadan latitude/longitude into walkable 3D city coordinates [-22..22]
 * preserving true North (-Z), South (+Z), East (+X), and West (-X) bearings.
 */
export function latLngToIbadanWorld(lat: number, lng: number): [number, number] {
  const scaleLng = 430; // East-West scale
  const scaleLat = 430; // North-South scale
  const rawX = (lng - IBADAN_ANCHOR.lng) * scaleLng;
  const rawZ = -(lat - IBADAN_ANCHOR.lat) * scaleLat; // North is -Z in Three.js
  return [
    Number(Math.max(-22, Math.min(22, rawX)).toFixed(2)),
    Number(Math.max(-22, Math.min(22, rawZ)).toFixed(2))
  ];
}

export function getGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}
