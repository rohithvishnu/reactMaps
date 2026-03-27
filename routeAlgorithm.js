/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(coord1, coord2) {
  const R = 6371; // Earth's radius in km
  const dLat = (coord2.lat - coord1.lat) * (Math.PI / 180);
  const dLon = (coord2.lng - coord1.lng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coord1.lat * (Math.PI / 180)) *
      Math.cos(coord2.lat * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Greedy nearest neighbor algorithm for TSP (Traveling Salesman Problem)
 * Returns the optimal order of locations for a round trip
 */
export function getOptimalRoute(currentLocation, otherLocations) {
  if (!otherLocations || otherLocations.length === 0) {
    return [];
  }

  const route = [];
  const visited = new Array(otherLocations.length).fill(false);
  let currentPos = currentLocation;

  // Greedy approach: always go to nearest unvisited location
  while (route.length < otherLocations.length) {
    let nearestIndex = -1;
    let nearestDistance = Infinity;

    for (let i = 0; i < otherLocations.length; i++) {
      if (!visited[i]) {
        const distance = calculateDistance(currentPos, otherLocations[i].coords);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = i;
        }
      }
    }

    if (nearestIndex !== -1) {
      visited[nearestIndex] = true;
      route.push(otherLocations[nearestIndex]);
      currentPos = otherLocations[nearestIndex].coords;
    }
  }

  return route;
}

/**
 * Calculate total distance of a route
 */
export function calculateTotalDistance(currentLocation, route) {
  let total = 0;
  let current = currentLocation;

  for (const location of route) {
    total += calculateDistance(current, location.coords);
    current = location.coords;
  }

  // Add distance back to start
  total += calculateDistance(current, currentLocation);

  return total;
}
