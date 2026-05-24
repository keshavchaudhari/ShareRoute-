import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";

const NOMINATIM_HEADERS = {
  "User-Agent": "ZenGoApp/1.0",
  "Accept-Language": "en",
};

/** Single best match for a place name (used by RideDetails when coords missing). */
export async function nominatimGeocodeOne(query) {
  if (!query?.trim()) return null;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query.trim()
  )}&format=json&limit=1`;
  const res = await fetch(url, { headers: NOMINATIM_HEADERS });
  if (!res.ok) throw new Error("Geocoding request failed");
  const data = await res.json();
  if (!data?.length) return null;
  const hit = data[0];
  return {
    lat: parseFloat(hit.lat),
    lng: parseFloat(hit.lon),
    display_name: hit.display_name,
  };
}

/** OSRM driving route: returns polyline as [lat,lng][], distance (km), duration (minutes). */
export async function fetchOsrmDrivingRoute(lat1, lng1, lat2, lng2) {
  const url = `https://router.project-osrm.org/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Routing request failed");
  const data = await res.json();
  const route = data.routes?.[0];
  if (!route?.geometry?.coordinates?.length) return null;
  const positions = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  return {
    positions,
    distanceKm: route.distance / 1000,
    durationMins: route.duration / 60,
  };
}

function createColoredIcon(color) {
  return L.divIcon({
    className: "zengo-leaflet-div-icon",
    html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function FitBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (!bounds || !bounds.isValid()) return;
    map.invalidateSize();
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [map, bounds]);
  return null;
}

/**
 * Nominatim-backed autocomplete (1 req/s debounce, India bias).
 * @param {object} props
 * @param {string} props.label
 * @param {string} props.inputValue
 * @param {(v: string) => void} props.onInputChange
 * @param {(s: { display_name: string, lat: number, lng: number }) => void} props.onSelect
 * @param {string} [props.placeholder]
 * @param {string} [props.inputId]
 */
export function LocationAutocomplete({
  label,
  inputValue,
  onInputChange,
  selection,
  onSelect,
  placeholder = "Search place…",
  inputId,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  const fetchSuggestions = useCallback(async (q) => {
    const query = q?.trim();
    if (!query) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )}&format=json&limit=5&countrycodes=in`;
      const res = await fetch(url, {
        headers: NOMINATIM_HEADERS,
        signal: ac.signal,
      });
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      if (!ac.signal.aborted) {
        setSuggestions(
          (data || []).map((item) => ({
            display_name: item.display_name,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
          }))
        );
        setOpen(true);
      }
    } catch (e) {
      if (e.name !== "AbortError") {
        setSuggestions([]);
      }
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(inputValue);
    }, 1000);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue, fetchSuggestions]);

  const handleSelect = (item) => {
    onSelect(item);
    onInputChange(item.display_name);
    setOpen(false);
    setSuggestions([]);
  };

  return (
    <div className="relative">
      {label && (
        <label htmlFor={inputId} className="block text-gray-700 font-semibold mb-2">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type="text"
        value={inputValue}
        onChange={(e) => {
          onInputChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
      />
      {loading && (
        <p className="text-xs text-gray-500 mt-1">Searching…</p>
      )}
      {open && suggestions.length > 0 && (
        <ul className="absolute z-[1000] left-0 right-0 mt-1 max-h-56 overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {suggestions.map((item, idx) => (
            <li key={`${item.lat},${item.lng},${idx}`}>
              <button
                type="button"
                className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-blue-50 border-b border-gray-100 last:border-0"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(item)}
              >
                {item.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * @param {object} props
 * @param {{ lat: number, lng: number, label: string }} props.pickup
 * @param {{ lat: number, lng: number, label: string }} props.dropoff
 * @param {[number, number][]} [props.routePositions]
 * @param {{ lat: number, lng: number } | null} [props.driverPosition]
 * @param {{ distanceKm: number, durationMins: number } | null} [props.routeMeta]
 * @param {string} [props.heightClass]
 * @param {string} [props.mapKey] remount map when ride changes
 */
export default function MapView({
  pickup,
  dropoff,
  routePositions = null,
  driverPosition = null,
  routeMeta = null,
  heightClass = "h-80",
  mapKey = "map",
}) {
  const greenIcon = useMemo(() => createColoredIcon("#22c55e"), []);
  const redIcon = useMemo(() => createColoredIcon("#ef4444"), []);
  const blueIcon = useMemo(() => createColoredIcon("#2563eb"), []);

  const bounds = useMemo(() => {
    if (!pickup || !dropoff) return null;
    const b = L.latLngBounds(
      [pickup.lat, pickup.lng],
      [dropoff.lat, dropoff.lng]
    );
    if (routePositions?.length) {
      routePositions.forEach(([lat, lng]) => b.extend([lat, lng]));
    }
    return b;
  }, [pickup, dropoff, routePositions]);

  const center = useMemo(() => {
    if (pickup) return [pickup.lat, pickup.lng];
    return [20.5937, 78.9629];
  }, [pickup]);

  if (!pickup || !dropoff) return null;

  return (
    <div
      className={`${heightClass} w-full rounded-lg overflow-hidden border border-gray-200 relative z-0 flex flex-col`}
    >
      {routeMeta && (
        <div className="bg-gray-50 border-b border-gray-200 px-3 py-2 text-sm text-gray-700 flex flex-wrap gap-4 shrink-0">
          <span>
            <strong>Distance:</strong> {routeMeta.distanceKm.toFixed(1)} km
          </span>
          <span>
            <strong>Est. time:</strong> {Math.round(routeMeta.durationMins)} min
          </span>
        </div>
      )}
      <div className="flex-1 min-h-[240px] relative">
        <MapContainer
          key={mapKey}
          center={center}
          zoom={11}
          className="absolute inset-0 h-full w-full"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {bounds && <FitBounds bounds={bounds} />}
          <Marker position={[pickup.lat, pickup.lng]} icon={greenIcon}>
            <Popup>{pickup.label}</Popup>
          </Marker>
          <Marker position={[dropoff.lat, dropoff.lng]} icon={redIcon}>
            <Popup>{dropoff.label}</Popup>
          </Marker>
          {routePositions && routePositions.length > 1 && (
            <Polyline
              positions={routePositions}
              pathOptions={{ color: "#2563eb", weight: 4, opacity: 0.9 }}
            />
          )}
          {driverPosition?.lat != null && driverPosition?.lng != null && (
            <Marker position={[driverPosition.lat, driverPosition.lng]} icon={blueIcon}>
              <Popup>Driver location (live)</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
