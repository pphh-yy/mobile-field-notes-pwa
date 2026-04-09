import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "field_notes_v1";

const emptyForm = {
  title: "",
  content: "",
  lat: "",
  lng: "",
  image: ""
};

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [notes, setNotes] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState("Ready");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState("environment");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!cameraOpen || !video || !stream) {
      return;
    }

    video.srcObject = stream;
    video.play().catch(() => {
      setStatus("Camera opened, tap the video area if preview does not autoplay.");
    });
  }, [cameraOpen]);

  const sortedNotes = useMemo(
    () =>
      [...notes].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [notes]
  );

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setStatus("Title is required.");
      return;
    }

    if (editingId) {
      setNotes((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...form,
                updatedAt: new Date().toISOString()
              }
            : item
        )
      );
      setStatus("Note updated.");
    } else {
      const now = new Date().toISOString();
      setNotes((prev) => [
        ...prev,
        {
          id: createId(),
          ...form,
          createdAt: now,
          updatedAt: now
        }
      ]);
      setStatus("Note created.");
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function handleEdit(note) {
    setEditingId(note.id);
    setForm({
      title: note.title || "",
      content: note.content || "",
      lat: note.lat || "",
      lng: note.lng || "",
      image: note.image || ""
    });
    setStatus("Editing note.");
  }

  function handleDelete(id) {
    setNotes((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(emptyForm);
    }
    setStatus("Note deleted.");
  }

  function clearAll() {
    setNotes([]);
    setForm(emptyForm);
    setEditingId(null);
    setStatus("All notes removed.");
  }

  function captureLocation() {
    if (!navigator.geolocation) {
      setStatus("Geolocation API is not available on this browser.");
      return;
    }
    setStatus("Fetching location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setForm((prev) => ({
          ...prev,
          lat: latitude.toFixed(6),
          lng: longitude.toFixed(6)
        }));
        setStatus("Location captured.");
      },
      (error) => {
        setStatus(`Location error: ${error.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function requestCameraStream(preferredFacingMode) {
    return navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: preferredFacingMode } },
      audio: false
    });
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("Camera API is not available on this device.");
      return;
    }
    try {
      setCameraReady(false);
      let stream;
      try {
        stream = await requestCameraStream(cameraFacingMode);
      } catch {
        stream = await requestCameraStream(cameraFacingMode === "environment" ? "user" : "environment");
      }
      streamRef.current = stream;
      setCameraOpen(true);
      setStatus("Camera started. Waiting for preview...");
    } catch (error) {
      setStatus(`Camera error: ${error.message}`);
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraOpen(false);
    setCameraReady(false);
  }

  async function switchCamera() {
    const nextMode = cameraFacingMode === "environment" ? "user" : "environment";
    setCameraFacingMode(nextMode);
    stopCamera();
    await new Promise((resolve) => setTimeout(resolve, 60));
    try {
      const stream = await requestCameraStream(nextMode);
      streamRef.current = stream;
      setCameraOpen(true);
      setStatus(`Switched camera to ${nextMode === "environment" ? "rear" : "front"} view.`);
    } catch (error) {
      setStatus(`Switch camera error: ${error.message}`);
    }
  }

  function takePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      setStatus("Camera preview is not ready yet.");
      return;
    }
    if (!video.videoWidth || !video.videoHeight) {
      setStatus("Camera stream not ready. Please wait 1-2 seconds and try again.");
      return;
    }

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL("image/jpeg", 0.8);
    setForm((prev) => ({ ...prev, image: imageData }));
    setStatus("Photo captured.");
    stopCamera();
  }

  return (
    <main className="app">
      <header className="card">
        <h1>Field Notes PWA</h1>
        <p>
          A coursework-ready mobile web app with local persistent CRUD + Geolocation API
          + Camera API.
        </p>
      </header>

      <section className="card">
        <h2>{editingId ? "Edit Note" : "Create Note"}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Park visit"
            />
          </label>

          <label>
            Description
            <textarea
              value={form.content}
              onChange={(e) => updateField("content", e.target.value)}
              rows={4}
              placeholder="Write your observation..."
            />
          </label>

          <div className="two-cols">
            <label>
              Latitude
              <input
                value={form.lat}
                onChange={(e) => updateField("lat", e.target.value)}
                placeholder="Auto-filled or manual"
              />
            </label>
            <label>
              Longitude
              <input
                value={form.lng}
                onChange={(e) => updateField("lng", e.target.value)}
                placeholder="Auto-filled or manual"
              />
            </label>
          </div>

          <div className="button-row">
            <button type="button" onClick={captureLocation}>
              Use Current Location
            </button>
            {!cameraOpen ? (
              <button type="button" onClick={startCamera}>
                Open Camera
              </button>
            ) : (
              <>
                <button type="button" onClick={takePhoto}>
                  Capture Photo
                </button>
                <button type="button" onClick={switchCamera}>
                  Switch Camera
                </button>
                <button type="button" onClick={stopCamera}>
                  Close Camera
                </button>
              </>
            )}
          </div>

          {cameraOpen && (
            <div className="camera-wrap">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={() => {
                  setCameraReady(true);
                  setStatus("Camera preview ready.");
                }}
              />
              <p className="camera-hint">
                {cameraReady
                  ? "Camera ready. You can capture now."
                  : "Loading camera preview..."}
              </p>
              <canvas ref={canvasRef} className="hidden-canvas" />
            </div>
          )}

          {form.image && (
            <div className="preview">
              <img src={form.image} alt="Captured preview" />
            </div>
          )}

          <div className="button-row">
            <button type="submit">{editingId ? "Update Note" : "Create Note"}</button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setStatus("Edit cancelled.");
                }}
              >
                Cancel Edit
              </button>
            )}
            <button type="button" className="danger" onClick={clearAll}>
              Delete All
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Saved Notes ({sortedNotes.length})</h2>
        {sortedNotes.length === 0 ? (
          <p className="muted">No notes yet.</p>
        ) : (
          <ul className="notes-list">
            {sortedNotes.map((note) => (
              <li key={note.id}>
                <div>
                  <h3>{note.title}</h3>
                  <p>{note.content || "No description"}</p>
                  <small>
                    Lat: {note.lat || "-"} | Lng: {note.lng || "-"}
                  </small>
                  <br />
                  <small>Updated: {new Date(note.updatedAt).toLocaleString()}</small>
                </div>
                {note.image && <img src={note.image} alt={note.title} className="thumb" />}
                <div className="button-row">
                  <button type="button" onClick={() => handleEdit(note)}>
                    Edit
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(note.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="status">{status}</footer>
    </main>
  );
}
