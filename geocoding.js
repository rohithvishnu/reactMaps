import axios from 'axios';

/**
 * Geocode a location name to coordinates using Nominatim API
 */
export async function geocodeLocation(locationName) {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: locationName,
        format: 'json',
        limit: 1,
      },
      headers: {
        'User-Agent': 'RouteOptimizer/1.0',
      },
    });

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      return {
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
        displayName: result.display_name,
      };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

/**
 * Geocode multiple locations
 */
export async function geocodeMultipleLocations(locationNames) {
  const results = [];

  for (const name of locationNames) {
    if (name.trim()) {
      const coords = await geocodeLocation(name);
      if (coords) {
        results.push({
          name: name.trim(),
          coords: { lat: coords.lat, lng: coords.lng },
          displayName: coords.displayName,
        });
      }
    }
    // Add a small delay to avoid hitting rate limits
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return results;
}
