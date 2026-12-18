import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Aperture, Upload } from "lucide-react";
import "../styles/PhotoCapture.css";

const PhotoCapture = ({ onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (error) {
      console.error("Error accessing webcam:", error);
      setCameraError("Could not access webcam. You can still upload an image file below.");
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        onCapture(blob);
      }
    }, "image/jpeg");
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files || []);
    files.forEach((file) => onCapture(file));
    event.target.value = "";
  };

  return (
    <div className="photo-studio">
      <div className="photo-video-frame">
        <video ref={videoRef} autoPlay playsInline muted />
        {!cameraActive && (
          <div className="photo-video-placeholder">
            <Camera size={28} />
            <span>Camera is off — start camera or upload an image</span>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {cameraError && <div className="ew-alert-error">{cameraError}</div>}

      <div className="photo-controls">
        {!cameraActive ? (
          <button type="button" className="ew-btn ew-btn-secondary" onClick={startCamera}>
            <Camera size={16} /> Start Camera
          </button>
        ) : (
          <>
            <button type="button" className="ew-btn ew-btn-primary" onClick={capturePhoto}>
              <Aperture size={16} /> Capture Photo
            </button>
            <button type="button" className="ew-btn ew-btn-secondary" onClick={stopCamera}>
              <CameraOff size={16} /> Stop Camera
            </button>
          </>
        )}

        <label className="photo-upload-dropzone" style={{ flex: 1 }}>
          <Upload size={16} />
          <span>Upload Image(s)</span>
          <input type="file" accept="image/*" multiple onChange={handleFileUpload} />
        </label>
      </div>
    </div>
  );
};

export default PhotoCapture;
