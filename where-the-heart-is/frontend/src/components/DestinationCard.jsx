export default function DestinationCard({ destination, onOpenStory, onDelete, mine }) {
  const statusLabel = {
    dream: "Still a dream",
    planned: "Being planned",
    visited: "Already visited",
  }[destination.status];

  return (
    <div className="porthole-card">
      <div className="porthole-frame">
        {destination.photo_url ? (
          <img src={destination.photo_url} alt={destination.title} />
        ) : (
          <div className="porthole-empty">✈️</div>
        )}
      </div>
      <div className="porthole-info">
        <h3>{destination.title}</h3>
        <p className="place">{destination.place_name}</p>
        <p className="status-pill">{statusLabel}</p>
        {destination.notes && <p className="notes">{destination.notes}</p>}
        <div className="card-actions">
          <button className="link-btn" onClick={() => onOpenStory(destination)}>
            {destination.ai_story ? "Read story" : "Generate story"}
          </button>
          {mine && (
            <button className="link-btn danger" onClick={() => onDelete(destination.id)}>
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
