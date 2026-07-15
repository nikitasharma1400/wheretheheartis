export default function Navbar({ user, view, setView, onAuthClick, onLogout }) {
  return (
    <header className="navbar">
      <div className="brand">
        <span className="brand-mark">✈</span>
        <div>
          <p className="brand-title">Window Seat</p>
          <p className="brand-sub">where the heart is</p>
        </div>
      </div>

      <nav className="nav-tabs">
        <button
          className={view === "explore" ? "active" : ""}
          onClick={() => setView("explore")}
        >
          Explore
        </button>
        {user && (
          <button className={view === "mine" ? "active" : ""} onClick={() => setView("mine")}>
            My dreams
          </button>
        )}
      </nav>

      <div className="nav-auth">
        {user ? (
          <>
            <span className="hello">Hi, {user.username}</span>
            <button className="link-btn" onClick={onLogout}>
              Log out
            </button>
          </>
        ) : (
          <button className="btn-amber small" onClick={onAuthClick}>
            Log in
          </button>
        )}
      </div>
    </header>
  );
}
