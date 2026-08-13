import Icon from './Icon';
import React, { useState, useRef, useCallback, useEffect } from 'react';

/**
 * FoodShareCamera — camera capture for food listings.
 *
 * Primary:  <input type="file" accept="image/*" capture="environment">
 *           Reliable on all mobile browsers, no permission code needed.
 *
 * Optional: getUserMedia + <video> live preview + <canvas> capture.
 *           Falls back silently to file input if camera is denied or unsupported.
 *
 * DOM Manipulation note:
 *   The video→canvas frame capture is a direct imperative canvas write:
 *     ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
 *   This is intentionally outside React state — pixel data transfer should
 *   not trigger a re-render cycle. Only the resulting dataURL enters state.
 *
 * Props:
 *   onPhotoReady {(dataUrl: string | null) => void}
 */
export default function FoodShareCamera({ onPhotoReady }) {
  const [mode,         setMode]         = useState('idle');    // idle | file | live | preview
  const [preview,      setPreview]      = useState(null);      // dataURL
  const [cameraError,  setCameraError]  = useState(false);

  const videoRef   = useRef(null);   // live preview <video>
  const canvasRef  = useRef(null);   // off-screen canvas for frame capture
  const streamRef  = useRef(null);   // MediaStream handle
  const fileInputRef = useRef(null); // hidden <input type="file">

  // Stop camera stream on unmount or when leaving live mode
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => () => stopStream(), [stopStream]);

  // ── File input approach (primary) ──────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // DOM Manipulation note: FileReader reads the file and produces a
    // dataURL, which is then stored in React state as the preview.
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setMode('preview');
      onPhotoReady?.(ev.target.result);
    };
    reader.readAsDataURL(file);
    // Reset input so the same file can be re-selected after "Retake"
    e.target.value = '';
  };

  // ── getUserMedia approach (optional richer path) ──────────
  const startLiveCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 } },
      });
      streamRef.current = stream;
      setMode('live');
      // Assign stream to video element after next render
      // DOM Manipulation note: assigning srcObject directly to the <video>
      // DOM node is the correct imperative API — there's no React prop for this.
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      // Silently fall back to file input
      setCameraError(true);
      fileInputRef.current?.click();
    }
  };

  /**
   * captureFrame — draws the current video frame to canvas, exports dataURL.
   *
   * DOM Manipulation note: ctx.drawImage is a direct imperative canvas write.
   * Pixel transfer must not go through React state (too slow). Only the
   * resulting dataURL, a plain string, enters state for the thumbnail.
   */
  const captureFrame = () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    // Direct DOM / Canvas write — intentionally outside React state
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopStream();
    setPreview(dataUrl);
    setMode('preview');
    onPhotoReady?.(dataUrl);
  };

  const retake = () => {
    stopStream();
    setPreview(null);
    setMode('idle');
    onPhotoReady?.(null);
  };

  return (
    <div style={{ margin: '1rem 0' }}>
      {/* Hidden file input — primary approach */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        id="food-photo-file-input"
        style={{ display: 'none' }}
        onChange={handleFileChange}
        aria-label="Upload food photo"
      />

      {/* Off-screen canvas for frame capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />

      {/* ── Idle state — invite action, not blank ── */}
      {mode === 'idle' && (
        <div
          className="photo-capture-zone"
          role="group"
          aria-label="Add food photo"
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="photo-capture-icon" aria-hidden="true"><Icon name="camera" /></span>
          <p className="photo-capture-label">Add a photo</p>
          <p className="photo-capture-hint">
            No photo yet — add one so neighbours know what to expect
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              id="food-photo-file-btn"
              className="btn btn-outline btn-sm"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
            >
              🖼️ Choose Photo
            </button>
            {!cameraError && (
              <button
                type="button"
                id="food-photo-camera-btn"
                className="btn btn-ghost btn-sm"
                onClick={(e) => { e.stopPropagation(); startLiveCamera(); }}
              >
                <Icon name="camera" /> Use Camera
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Live camera preview ── */}
      {mode === 'live' && (
        <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: '#000', position: 'relative' }}>
          {/* DOM Manipulation note: srcObject is set imperatively on the video element via ref */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="photo-live-preview"
            aria-label="Live camera preview"
          />
          <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', background: 'rgba(0,0,0,0.5)', justifyContent: 'center' }}>
            <button
              type="button"
              id="food-capture-btn"
              className="btn btn-primary btn-sm"
              onClick={captureFrame}
            >
              <Icon name="camera" /> Capture
            </button>
            <button
              type="button"
              id="food-camera-cancel-btn"
              className="btn btn-ghost btn-sm"
              style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}
              onClick={() => { stopStream(); setMode('idle'); }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Thumbnail preview — Retake / Use Photo ── */}
      {mode === 'preview' && preview && (
        <div>
          <div className="photo-thumb-wrap" style={{ width: '100%' }}>
            <img
              src={preview}
              alt="Food listing preview"
              className="photo-thumb"
              style={{ width: '100%' }}
            />
          </div>
          <div className="photo-thumb-actions">
            <button
              type="button"
              id="food-retake-btn"
              className="btn btn-outline btn-sm"
              onClick={retake}
            >
              <Icon name="refresh-cw" /> Retake
            </button>
            <button
              type="button"
              id="food-use-photo-btn"
              className="btn btn-primary btn-sm"
              onClick={() => {
                /* Photo already attached via onPhotoReady — just confirm */
                onPhotoReady?.(preview);
              }}
            >
              ✓ Use Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
