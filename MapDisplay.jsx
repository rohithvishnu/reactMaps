import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers not showing in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function MapDisplay({ currentLocation, route, calculateDistance }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);
  const linesRef = useRef([]);

  useEffect(() => {
    if (!mapRef.current || !currentLocation) return;

    // Initialize map if not already done
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView(
        [currentLocation.lat, currentLocation.lng],
        12
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstance.current);
    }

    // Clear existing markers and lines
    markersRef.current.forEach((marker) => marker.remove());
    linesRef.current.forEach((line) => line.remove());
    markersRef.current = [];
    linesRef.current = [];

    // Add current location marker
    const currentMarker = L.marker([currentLocation.lat, currentLocation.lng], {
      title: 'Current Location',
    })
      .bindPopup('<b>Start: Current Location</b>')
      .addTo(mapInstance.current);

    markersRef.current.push(currentMarker);

    // Add route markers and lines
    if (route && route.length > 0) {
      let lastCoord = currentLocation;

      route.forEach((location, index) => {
        // Add marker
        const marker = L.marker([location.coords.lat, location.coords.lng], {
          title: location.name,
        })
          .bindPopup(`<b>${index + 1}. ${location.name}</b>`)
          .addTo(mapInstance.current);

        markersRef.current.push(marker);

        // Draw line from previous location
        const line = L.polyline(
          [
            [lastCoord.lat, lastCoord.lng],
            [location.coords.lat, location.coords.lng],
          ],
          {
            color: '#4CAF50',
            weight: 2,
            opacity: 0.7,
          }
        ).addTo(mapInstance.current);

        linesRef.current.push(line);
        lastCoord = location.coords;
      });

      // Draw line back to start
      const returnLine = L.polyline(
        [
          [lastCoord.lat, lastCoord.lng],
          [currentLocation.lat, currentLocation.lng],
        ],
        {
          color: '#FF9800',
          weight: 2,
          opacity: 0.7,
          dashArray: '5, 5',
        }
      ).addTo(mapInstance.current);

      linesRef.current.push(returnLine);

      // Fit map bounds to show all markers
      const group = new L.featureGroup(markersRef.current);
      mapInstance.current.fitBounds(group.getBounds().pad(0.1));
    } else {
      // Just center on current location if no route
      mapInstance.current.setView([currentLocation.lat, currentLocation.lng], 12);
    }
  }, [currentLocation, route, calculateDistance]);

  return (
    <div className="map-container">
      <div ref={mapRef} className="map" style={{ height: '500px', width: '100%' }}></div>
    </div>
  );
}

export default MapDisplay;
