/**
 * Approximates the spherical surface area of a lat-lng polygon in square meters.
 * For small scales like rooftop areas, converting to local tangent plane meters is highly accurate.
 */
export function calculateSphericalArea(latlngs: { lat: number; lng: number }[]): number {
  if (latlngs.length < 3) return 0;
  
  const R = 6378137; // Earth's equatorial radius in meters
  const rad = (deg: number) => (deg * Math.PI) / 180;
  
  // Calculate average latitude to account for longitudinal scale narrowing
  const centroidLat = latlngs.reduce((sum, p) => sum + p.lat, 0) / latlngs.length;
  const cosCentroid = Math.cos(rad(centroidLat));
  
  // Convert lat/lng coordinates to meters relative to the first vertex (p0) as local flat coordinate origin
  const p0 = latlngs[0];
  const pointsMeter = latlngs.map(p => {
    const dy = (p.lat - p0.lat) * (Math.PI / 180) * R;
    const dx = (p.lng - p0.lng) * (Math.PI / 180) * R * cosCentroid;
    return { x: dx, y: dy };
  });
  
  // Standard Shoelace planar area calculation
  let area = 0;
  const n = pointsMeter.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += pointsMeter[i].x * pointsMeter[j].y;
    area -= pointsMeter[j].x * pointsMeter[i].y;
  }
  
  return Math.abs(area) / 2;
}

/**
 * Calculates the bounding/average centroid of an array of points.
 */
export function calculateCentroid(latlngs: { lat: number; lng: number }[]): { lat: number; lng: number } {
  if (latlngs.length === 0) return { lat: 20.5937, lng: 78.9629 }; // Center of India
  
  let sumLat = 0;
  let sumLng = 0;
  latlngs.forEach(p => {
    sumLat += p.lat;
    sumLng += p.lng;
  });
  
  return {
    lat: sumLat / latlngs.length,
    lng: sumLng / latlngs.length
  };
}
