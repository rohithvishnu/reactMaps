import { useState } from 'react';
import LocationInput from './LocationInput';
import MapDisplay from './MapDisplay';
import { geocodeMultipleLocations } from '../utils/geocoding';
import { getOptimalRoute, calculateTotalDistance, calculateDistance } from '../utils/routeAlgorithm';
import './RouteOptimizer.css';

function RouteOptimizer() {
  const [currentLocation, setCurrentLocation] = useState('');
  const [currentLocationCoords, setCurrentLocationCoords] = useState(null);
  const [locations, setLocations] = useState(['', '']);
  const [route, setRoute] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalDistance, setTotalDistance] = useState(0);
  const [error, setError] = useState(null);

  const handleLaunch = async () => {
    setError(null);

    if (!currentLocation.trim()) {
      setError('Please enter current location');
      return;
    }

    const validLocations = locations.filter((loc) => loc.trim());
    if (validLocations.length < 2) {
      setError('Please enter at least 2 other locations');
      return;
    }

    setIsLoading(true);

    try {
      // Geocode current location
      const currentCoords = await geocodeMultipleLocations([currentLocation]);
      if (!currentCoords.length) {
        setError('Could not find current location. Please check the name.');
        setIsLoading(false);
        return;
      }

      setCurrentLocationCoords(currentCoords[0].coords);

      // Geocode all other locations
      const geocoded = await geocodeMultipleLocations(validLocations);
      if (geocoded.length === 0) {
        setError('Could not geocode any of the locations. Please check the names.');
        setIsLoading(false);
        return;
      }

      // Get optimal route
      const optimalRoute = getOptimalRoute(currentCoords[0].coords, geocoded);
      setRoute(optimalRoute);

      // Calculate total distance
      const distance = calculateTotalDistance(currentCoords[0].coords, optimalRoute);
      setTotalDistance(distance);
    } catch (err) {
      setError('An error occurred: ' + err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadJSON = () => {
    const validLocations = locations.filter((loc) => loc.trim());
    const data = {
      currentLocation: currentLocation,
      locations: validLocations,
      timestamp: new Date().toISOString(),
      route: route.map((r) => ({
        name: r.name,
        lat: r.coords.lat,
        lng: r.coords.lng,
      })),
      totalDistance: totalDistance,
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `route-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLoadJSON = (data) => {
    setCurrentLocation(data.currentLocation || '');
    setLocations(data.locations || ['', '']);
    setRoute([]);
    setCurrentLocationCoords(null);
    setTotalDistance(0);
  };

  return (
    <div className="route-optimizer">
      <header className="optimizer-header">
        <h1>🗺️ Route Optimizer</h1>
        <div className="data-notice">
          ⚠️ <strong>Data is not stored anywhere</strong> - Input fields can be downloaded as JSON
          for future sessions
        </div>
      </header>

      <div className="optimizer-container">
        <div className="input-panel">
          <div className="current-location-section">
            <h3>Current Location</h3>
            <input
              type="text"
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              placeholder="Enter your starting location (e.g., Grand Central, NYC)"
              className="current-location-input"
              disabled={isLoading}
            />
          </div>

          <LocationInput
            locations={locations}
            setLocations={setLocations}
            onLoadJSON={handleLoadJSON}
            onDownloadJSON={handleDownloadJSON}
            isLoading={isLoading}
          />

          {error && <div className="error-message">{error}</div>}

          <button
            onClick={handleLaunch}
            className="btn btn-primary btn-launch"
            disabled={isLoading}
          >
            {isLoading ? 'Calculating optimal route...' : '🚀 Launch Route'}
          </button>

          {totalDistance > 0 && (
            <div className="route-info">
              <h4>Route Summary</h4>
              <p>
                <strong>Total Distance:</strong> {totalDistance.toFixed(2)} km
              </p>
              <div className="route-stops">
                <strong>Route Order:</strong>
                <ol>
                  {route.map((location, index) => (
                    <li key={index}>
                      {location.name}
                      {index < route.length - 1 && (
                        <span className="distance">
                          {' '}
                          (~
                          {calculateDistance(
                            location.coords,
                            route[index + 1].coords
                          ).toFixed(1)}{' '}
                          km to next)
                        </span>
                      )}
                    </li>
                  ))}
                  <li>
                    Back to Start
                    {' '}
                    <span className="distance">
                      (~
                      {calculateDistance(route[route.length - 1].coords, currentLocationCoords).toFixed(
                        1
                      )}{' '}
                      km)
                    </span>
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>

        <div className="map-panel">
          <div className="map-content">
            {currentLocationCoords && (
              <MapDisplay
                currentLocation={currentLocationCoords}
                route={route}
                calculateDistance={calculateDistance}
              />
            )}
            {!currentLocationCoords && (
              <div className="map-placeholder">
                <p>Click "Launch Route" to see the map with optimized route</p>
              </div>
            )}
          </div>

          {currentLocationCoords && route.length > 0 && (
            <div className="route-order-panel">
              <h4>📍 Route Order to Cover</h4>
              <div className="route-order-list">
                <div className="route-stop start">
                  <span className="stop-number">🚩</span>
                  <span className="stop-name">Start: {currentLocation}</span>
                </div>

                {route.map((location, index) => (
                  <div key={index} className="route-stop">
                    <span className="stop-number">{index + 1}</span>
                    <div className="stop-details">
                      <span className="stop-name">{location.name}</span>
                      {index < route.length - 1 && (
                        <span className="stop-distance">
                          → ~{calculateDistance(location.coords, route[index + 1].coords).toFixed(1)} km
                        </span>
                      )}
                      {index === route.length - 1 && (
                        <span className="stop-distance">
                          → ~{calculateDistance(location.coords, currentLocationCoords).toFixed(1)} km (back to start)
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                <div className="route-stop end">
                  <span className="stop-number">🏁</span>
                  <span className="stop-name">End: Back to Start</span>
                </div>
              </div>
              <div className="total-distance-footer">
                <strong>Total Round Trip Distance:</strong> {totalDistance.toFixed(2)} km
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RouteOptimizer;
