import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  Crosshair,
  MapPin,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import api from "../api/client";
import PhotoCapture from "./PhotoCapture";
import "../styles/ReportEwaste.css";

const ReportEwaste = () => {
  const [photos, setPhotos] = useState([]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [latLon, setLatLon] = useState({ lat: null, lon: null });
  const [detectionResults, setDetectionResults] = useState(null);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [predictedLabels, setPredictedLabels] = useState([]);

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  const getLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLatLon({ lat: latitude, lon: longitude });

        try {
          const response = await api.get("/api/geocode/reverse", {
            params: { lat: latitude, lon: longitude },
          });
          if (response.data.success && response.data.full_address) {
            setLocation(response.data.full_address);
          } else {
            setLocation(`Lat: ${latitude}, Lon: ${longitude}`);
          }
        } catch (err) {
          console.error("Geocoding error:", err);
          setLocation(`Lat: ${latitude}, Lon: ${longitude}`);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        setError("Unable to retrieve your location. You can enter your address manually.");
      },
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    getLocation();
  }, []);

  const fetchLatLon = async () => {
    setError("");
    if (!street || !city || !state) {
      setError("Please fill in Street, City, and State.");
      return;
    }

    try {
      const response = await api.post("/api/geocode/forward", {
        street,
        city,
        state,
        country: "India",
      });
      if (response.data.success) {
        setLatLon({
          lat: response.data.latitude,
          lon: response.data.longitude,
        });
        setLocation(response.data.full_address || `${street}, ${city}, ${state}`);
      } else {
        setError(response.data.error || "No location found for the given address.");
      }
    } catch (err) {
      console.error("Address geocoding error:", err);
      setError("Failed to fetch location. Try again.");
    }
  };

  const handleCapture = (imageBlob) => {
    setPhotos((prevPhotos) => [...prevPhotos, imageBlob]);
  };

  const handleRemovePhoto = (indexToRemove) => {
    setPhotos((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const analyzeImage = async (e) => {
    e.preventDefault();
    setError("");
    setDetectionResults(null);

    if (!location) {
      setError("Location is required to analyze and submit the report.");
      return;
    }
    if (photos.length === 0) {
      setError("Please capture or upload at least one photo before analyzing.");
      return;
    }
    if (!token || !userId) {
      setError("Please log in to analyze and submit an e-waste report.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("location", location);
    formData.append("description", description);
    photos.forEach((photo, idx) =>
      formData.append("images", photo, photo.name || `capture-${idx + 1}.jpg`)
    );

    try {
      const response = await api.post("/api/reports", formData);
      const images = response.data.data.images || [];
      setDetectionResults(images);
      setPredictedLabels(images.map((img) => img.predicted_class || "Unknown"));

      toast.success("Images analyzed successfully!", {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
    } catch (err) {
      const detail = err.response?.data?.detail || "Error analyzing image.";
      toast.error(detail, {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!location) {
      setError("Location is required to submit the report.");
      return;
    }
    if (photos.length === 0) {
      setError("Please capture at least one photo before submitting.");
      return;
    }
    if (!token || !userId) {
      setError("Please log in to submit a report.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("location", location);
    formData.append("description", description);
    formData.append("predictions", JSON.stringify(predictedLabels));
    if (detectionResults) {
      formData.append("predictions_detail", JSON.stringify(detectionResults));
    }
    if (latLon.lat !== null && latLon.lon !== null) {
      formData.append("latitude", String(latLon.lat));
      formData.append("longitude", String(latLon.lon));
    }
    photos.forEach((photo, idx) =>
      formData.append("images", photo, photo.name || `capture-${idx + 1}.jpg`)
    );

    try {
      const report = await api.post("/api/send/reports", formData);
      toast.success(
        `Report #${report.data.report_id} submitted! Estimated CO₂ saved: ${report.data.co2_saved_kg} kg`,
        {
          position: "top-center",
          autoClose: 4000,
          theme: "colored",
        }
      );
      setPhotos([]);
      setDescription("");
      setDetectionResults(null);
      setPredictedLabels([]);
    } catch (err) {
      const detail = err.response?.data?.detail || "Error sending report.";
      toast.error(detail, {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ew-page report-page">
      <div className="ew-container">
        <div className="report-header">
          <div>
            <h1>Report E-Waste</h1>
            <p>
              Provide pickup location, capture or upload photos, run AI detection, and
              submit your report.
            </p>
          </div>
          <button type="button" className="ew-btn ew-btn-soft" onClick={getLocation}>
            <Crosshair size={16} /> Refresh GPS
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="report-workspace">
            <div className="ew-card">
              <h3 className="report-section-title">
                <MapPin size={18} /> Pickup Location &amp; Notes
              </h3>

              <div className="report-location-box">
                <p>
                  <strong>Active Address:</strong> {location || "Detecting location..."}
                </p>
                <p className="report-coords">
                  Coordinates: {latLon.lat ?? "—"}, {latLon.lon ?? "—"}
                </p>
              </div>

              <div className="ew-field" style={{ marginBottom: "1rem" }}>
                <label className="ew-label">Or Enter Address Manually</label>
                <div className="report-address-grid">
                  <input
                    className="ew-input"
                    type="text"
                    placeholder="Street Name"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                  />
                  <input
                    className="ew-input"
                    type="text"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <input
                    className="ew-input"
                    type="text"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="ew-btn ew-btn-secondary"
                  onClick={fetchLatLon}
                  style={{ alignSelf: "flex-start" }}
                >
                  Fetch Location
                </button>
              </div>

              <div className="ew-field">
                <label className="ew-label" htmlFor="report-description">
                  E-Waste Description
                </label>
                <textarea
                  id="report-description"
                  className="ew-textarea"
                  placeholder="Describe the device condition, quantity, or pickup instructions..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="ew-card">
              <h3 className="report-section-title">
                <Sparkles size={18} /> Photo Capture &amp; Detection
              </h3>

              <PhotoCapture onCapture={handleCapture} />

              {photos.length > 0 && (
                <div className="report-thumbs">
                  {photos.map((photo, index) => (
                    <div key={index} className="report-thumb">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Captured ${index + 1}`}
                      />
                      <button
                        type="button"
                        className="report-thumb-remove"
                        aria-label="Remove photo"
                        onClick={() => handleRemovePhoto(index)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="ew-alert-error" style={{ marginTop: "1rem" }}>
                  {error}
                </div>
              )}

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.15rem" }}>
                <button
                  className="ew-btn ew-btn-primary"
                  type="button"
                  onClick={analyzeImage}
                  disabled={loading}
                  style={{ flex: 1 }}
                >
                  <Sparkles size={16} />
                  {loading ? "Analyzing..." : "Analyze Images"}
                </button>
              </div>
            </div>
          </div>

          {detectionResults && (
            <div className="ew-card report-results-card">
              <h2 style={{ fontSize: "1.35rem", marginBottom: "0.25rem" }}>
                E-Waste Detection Results
              </h2>
              <p style={{ margin: 0, color: "var(--ew-ink-muted)", fontSize: "0.92rem" }}>
                Review the detected items below and submit your report when ready.
              </p>

              <div className="report-results-grid">
                {detectionResults.map((result, index) => {
                  const pct = result.confidence ? Math.round(result.confidence * 100) : 0;
                  return (
                    <div
                      key={index}
                      className={`report-result-item ${
                        result.error ? "" : result.is_ewaste ? "is-ewaste" : "non-ewaste"
                      }`}
                    >
                      {result.error ? (
                        <p className="ew-alert-error" style={{ margin: 0 }}>
                          Error: {result.error}
                        </p>
                      ) : (
                        <>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                            <strong>{result.predicted_class}</strong>
                            <span
                              className={`ew-pill ${
                                result.is_ewaste ? "ew-pill-success" : "ew-pill-danger"
                              }`}
                            >
                              {result.is_ewaste ? "E-Waste" : "Non E-Waste"}
                            </span>
                          </div>
                          <div className="report-confidence-bar">
                            <div
                              className="report-confidence-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p style={{ margin: "0.2rem 0", fontSize: "0.86rem" }}>
                            <strong>Confidence:</strong> {result.confidence ? `${pct}%` : "N/A"}
                          </p>
                          <p style={{ margin: "0.2rem 0", fontSize: "0.86rem" }}>
                            <strong>Estimated CO₂ Impact:</strong> {result.co2_kg ?? 0} kg
                          </p>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="submit"
                className="ew-btn ew-btn-primary"
                disabled={loading}
              >
                <CheckCircle2 size={17} />
                {loading ? "Submitting..." : "Submit Report"}
                <Send size={15} />
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ReportEwaste;
