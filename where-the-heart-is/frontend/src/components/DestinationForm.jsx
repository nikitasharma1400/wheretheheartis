import { useState } from "react";
import { api } from "../api";

const STATUSES = [
  { value: "dream", label: "Still a dream" },
  { value: "planned", label: "Being planned" },
  { value: "visited", label: "Already visited" },
];

export default function DestinationForm({ coords, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    place_name: "",
    notes: "",
    status: "dream",
    target_date: "",
    itinerary: "",
    is_public: false,
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await api.create({
        ...form,
        lat: coords.lat,
        lng: coords.lng,
      });

      let photo_url = null;
      if (photoFile) {
        const res = await api.uploadPhoto(photoFile);
        photo_url = res.photo_url;
        await api.update(created.id, { photo_url });
      }

      onCreated({ ...created, photo_url });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="boarding-card" onClick={(e) => e.stopPropagation()}>
        <div className="boarding-strip">
          <span>NEW DREAM</span>
          <span className="dotted" />
          <span>
            {coords.lat.toFixed(2)}°, {coords.lng.toFixed(2)}°
          </span>
        </div>
        <form onSubmit={submit} className="auth-form">
          <label>
            What do you call this dream?
            <input
              required
              placeholder="Kyoto in autumn"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Place
            <input
              required
              placeholder="Kyoto, Japan"
              value={form.place_name}
              onChange={(e) => setForm({ ...form, place_name: e.target.value })}
            />
          </label>
          <label>
            Why this place?
            <textarea
              rows={3}
              placeholder="Maple leaves, quiet temples, one very good bowl of ramen…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          <div className="row-2">
            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Target window
              <input
                placeholder="Nov 2027"
                value={form.target_date}
                onChange={(e) => setForm({ ...form, target_date: e.target.value })}
              />
            </label>
          </div>
          <label>
            Mini itinerary (optional)
            <textarea
              rows={2}
              placeholder="Day 1: Fushimi Inari at sunrise…"
              value={form.itinerary}
              onChange={(e) => setForm({ ...form, itinerary: e.target.value })}
            />
          </label>
          <label>
            One photo
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            />
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.is_public}
              onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
            />
            Make this pin public (visible on the shared map)
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn-amber" disabled={busy} type="submit">
            {busy ? "Pinning…" : "Pin this dream"}
          </button>
        </form>
      </div>
    </div>
  );
}
