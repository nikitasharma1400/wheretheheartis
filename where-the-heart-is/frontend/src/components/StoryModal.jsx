import { useState } from "react";
import { api } from "../api";

export default function StoryModal({ destination, onClose, onUpdated }) {
  const [story, setStory] = useState(destination.ai_story);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setBusy(true);
    setError("");
    try {
      const res = await api.generateStory(destination.id);
      setStory(res.ai_story);
      onUpdated({ ...destination, ai_story: res.ai_story });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="boarding-card story-card" onClick={(e) => e.stopPropagation()}>
        <div className="boarding-strip">
          <span>MINI STORY</span>
          <span className="dotted" />
          <span>{destination.place_name}</span>
        </div>
        <div className="story-body">
          {story ? (
            <p className="story-text">{story}</p>
          ) : (
            <p className="story-placeholder">
              No story yet — let the porthole write one for you.
            </p>
          )}
          {error && <p className="form-error">{error}</p>}
          <button className="btn-amber" onClick={generate} disabled={busy}>
            {busy ? "Dreaming it up…" : story ? "Rewrite the story" : "Generate mini story"}
          </button>
        </div>
      </div>
    </div>
  );
}
