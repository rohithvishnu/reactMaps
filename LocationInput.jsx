import { useState } from 'react';

function LocationInput({
  locations,
  setLocations,
  onLoadJSON,
  onDownloadJSON,
  isLoading,
}) {
  const [fileInput, setFileInput] = useState(null);

  const handleLocationChange = (index, value) => {
    const newLocations = [...locations];
    newLocations[index] = value;
    setLocations(newLocations);
  };

  const handleAddLocation = () => {
    setLocations([...locations, '']);
  };

  const handleRemoveLocation = (index) => {
    const newLocations = locations.filter((_, i) => i !== index);
    setLocations(newLocations);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          if (data.locations && Array.isArray(data.locations)) {
            onLoadJSON(data);
            setFileInput(null);
          } else {
            alert('Invalid JSON format. Expected { locations: [...], currentLocation: "..." }');
          }
        } catch (error) {
          alert('Error parsing JSON file: ' + error.message);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="location-input-container">
      <h3>Enter Locations</h3>

      <div className="locations-list">
        {locations.map((location, index) => (
          <div key={index} className="location-input-row">
            <label>{index + 1}.</label>
            <input
              type="text"
              value={location}
              onChange={(e) => handleLocationChange(index, e.target.value)}
              placeholder={`Location ${index + 1} (e.g., Times Square, NYC)`}
              disabled={isLoading}
            />
            {locations.length > 1 && (
              <button
                onClick={() => handleRemoveLocation(index)}
                className="btn-remove"
                disabled={isLoading}
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="btn-group">
        <button
          onClick={handleAddLocation}
          className="btn btn-secondary"
          disabled={isLoading}
        >
          + Add Location
        </button>
      </div>

      <div className="file-operations">
        <h4>Data Management</h4>
        <div className="file-input-wrapper">
          <input
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            ref={setFileInput}
            id="json-file-input"
            style={{ display: 'none' }}
          />
          <button
            onClick={() => document.getElementById('json-file-input').click()}
            className="btn btn-secondary"
            disabled={isLoading}
          >
            📂 Load from JSON
          </button>
        </div>

        <button
          onClick={onDownloadJSON}
          className="btn btn-secondary"
          disabled={isLoading}
        >
          💾 Download as JSON
        </button>
      </div>
    </div>
  );
}

export default LocationInput;
