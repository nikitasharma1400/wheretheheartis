import { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import MapView from "./components/MapView";
import DestinationForm from "./components/DestinationForm";
import DestinationCard from "./components/DestinationCard";
import StoryModal from "./components/StoryModal";
import AuthModal from "./components/AuthModal";
import { api } from "./api";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user, loading, logout } = useAuth();
  const [view, setView] = useState("explore");
  const [destinations, setDestinations] = useState([]);
  const [pendingCoords, setPendingCoords] = useState(null);
  const [storyTarget, setStoryTarget] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const refresh = useCallback(() => {
    setFetchError("");
    const call = view === "mine" && user ? api.listMine() : api.explore();
    call.then(setDestinations).catch((e) => setFetchError(e.message));
  }, [view, user]);

  useEffect(() => {
    if (loading) return;
    if (view === "mine" && !user) {
      setView("explore");
      return;
    }
    refresh();
  }, [view, user, loading, refresh]);

  function handleMapClick(coords) {
    if (!user) {
      setShowAuth(true);
      return;
    }
    if (view !== "mine") setView("mine");
    setPendingCoords(coords);
  }

  function handleCreated(dest) {
    setPendingCoords(null);
    setDestinations((prev) => [dest, ...prev]);
  }

  async function handleDelete(id) {
    if (!confirm("Let this dream go?")) return;
    await api.remove(id);
    setDestinations((prev) => prev.filter((d) => d.id !== id));
  }

  function handleUpdatedStory(updated) {
    setDestinations((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setStoryTarget(updated);
  }

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        view={view}
        setView={setView}
        onAuthClick={() => setShowAuth(true)}
        onLogout={logout}
      />

      <main className="main-layout">
        <section className="map-pane">
          <MapView
            destinations={destinations}
            onMapClick={handleMapClick}
            onMarkerClick={setStoryTarget}
          />
          <p className="map-hint">
            {view === "mine"
              ? "Click anywhere on the globe to pin a new dream."
              : "Public dreams from everyone using Window Seat. Log in to pin your own."}
          </p>
        </section>

        <aside className="list-pane">
          <h2>{view === "mine" ? "Your dream board" : "Everyone's dreams"}</h2>
          {fetchError && <p className="form-error">{fetchError}</p>}
          {destinations.length === 0 && !fetchError && (
            <p className="empty-state">
              {view === "mine"
                ? "Nothing pinned yet — click the globe to start your board."
                : "No public dreams yet. Be the first to share one."}
            </p>
          )}
          <div className="card-grid">
            {destinations.map((dest) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                onOpenStory={setStoryTarget}
                onDelete={handleDelete}
                mine={view === "mine"}
              />
            ))}
          </div>
        </aside>
      </main>

      {pendingCoords && (
        <DestinationForm
          coords={pendingCoords}
          onClose={() => setPendingCoords(null)}
          onCreated={handleCreated}
        />
      )}

      {storyTarget && (
        <StoryModal
          destination={storyTarget}
          onClose={() => setStoryTarget(null)}
          onUpdated={handleUpdatedStory}
        />
      )}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
