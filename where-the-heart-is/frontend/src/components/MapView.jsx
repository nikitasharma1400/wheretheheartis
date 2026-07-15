import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
mapboxgl.accessToken = TOKEN;

export default function MapView({ destinations, onMapClick, onMarkerClick }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    mapRef.current = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [12, 20],
      zoom: 1.6,
      projection: "globe",
    });

    mapRef.current.on("style.load", () => {
      mapRef.current.setFog({
        color: "rgb(20, 27, 45)",
        "high-color": "rgb(36, 48, 78)",
        "horizon-blend": 0.03,
        "space-color": "rgb(11, 15, 25)",
        "star-intensity": 0.25,
      });
    });

    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    mapRef.current.on("click", (e) => {
      if (e.originalEvent.target.closest(".mapboxgl-marker")) return;
      onMapClick({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    destinations.forEach((dest) => {
      const el = document.createElement("div");
      el.className = `pin pin-${dest.status}`;
      el.title = dest.title;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([dest.lng, dest.lat])
        .addTo(mapRef.current);

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onMarkerClick(dest);
      });

      markersRef.current.push(marker);
    });
  }, [destinations, onMarkerClick]);

  if (!TOKEN) {
    return (
      <div className="map-missing-token">
        <p>
          Add a <code>VITE_MAPBOX_TOKEN</code> to <code>frontend/.env</code> to light up the
          globe. Grab a free public token from mapbox.com.
        </p>
      </div>
    );
  }

  return <div ref={containerRef} className="map-container" />;
}
