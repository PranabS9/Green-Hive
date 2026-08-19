import Icon from '../components/Icon';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// ── Fix default Leaflet marker icon ──────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ── Org category config ───────────────────────────────────────────────────────
const ORG_CATEGORIES = {
  ngo:       { label: 'NGO',            color: '#2E7D32', bg: 'rgba(46,125,50,0.15)',   emoji: 'leaf', chipClass: 'map-chip-ngo'       },
  govt:      { label: 'Govt. Agency',   color: '#0277BD', bg: 'rgba(2,119,189,0.15)',   emoji: 'landmark', chipClass: 'map-chip-govt'      },
  municipal: { label: 'Municipal Corp.',color: '#FDD835', bg: 'rgba(253,216,53,0.15)',  emoji: 'city', chipClass: 'map-chip-municipal' },
  community: { label: 'Community',      color: '#E8652A', bg: 'rgba(232,101,42,0.15)',  emoji: 'people', chipClass: 'map-chip-community' },
};

// ── AQI severity — uses existing palette tokens as inline values ──────────────
const ENV_SEVERITY = {
  low:    { color: '#2E7D32', label: 'Good / Low (0–100 AQI)',   opacity: 0.30 },
  medium: { color: '#FDD835', label: 'Moderate (101–200 AQI)',   opacity: 0.40 },
  high:   { color: '#E8652A', label: 'Poor / Unhealthy (200+)',  opacity: 0.50 },
};

// ── Radius options (km) ───────────────────────────────────────────────────────
const RADIUS_OPTIONS = [5, 10, 25];

// ── Mock Data for Pins ────────────────────────────────────────────────────────
const MOCK_ORGS = [
  { id: 1, type: 'ngo', name: 'Green Earth Foundation', city: 'Bhopal', coordinates: [23.2599, 77.4126], icon: 'leaf', description: 'Local NGO planting trees.', activity: 'Tree plantation drive', website: '#', contact: 'contact@gef.org' },
  { id: 2, type: 'govt', name: 'MP Pollution Control Board', city: 'Bhopal', coordinates: [23.25, 77.4], icon: 'building', description: 'Govt agency monitoring pollution.', website: '#', contact: 'info@mppcb.gov' }
];

const MOCK_LOCS = [
  { id: 1, name: 'Bhopal Recycling Center', suburb: 'MP Nagar', coordinates: [23.233, 77.433], address: 'Zone 1, MP Nagar', hours: '9 AM - 6 PM', categories: ['plastic', 'paper', 'ewaste'] }
];

const MOCK_ENV = [
  { id: 1, city: 'Bhopal', coordinates: [23.2599, 77.4126], aqi: 120, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '500 tonnes', greenCoverPct: 22, note: 'Slightly elevated AQI' }
];

// ── Custom DivIcon factory ────────────────────────────────────────────────────
function createOrgIcon(type) {
  const cat = ORG_CATEGORIES[type] || ORG_CATEGORIES.ngo;
  return L.divIcon({
    className: '',
    html: `<div style="
      background:${cat.color};
      width:36px;height:36px;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      display:flex;align-items:center;justify-content:center;
      border:2px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,0.3);
    "><span style="transform:rotate(45deg);font-size:16px;line-height:1">${cat.emoji}</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -38],
  });
}

const recyclingIcon = L.divIcon({
  className: '',
  html: `<div style="
    background:#2E7D32;
    width:32px;height:32px;
    border-radius:50%;
    display:flex;align-items:center;justify-content:center;
    border:2px solid #fff;
    box-shadow:0 2px 8px rgba(0,0,0,0.25);
    font-size:17px;
  "><Icon name="recycle" /></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -18],
});

// ── ChangeView helper ─────────────────────────────────────────────────────────
function ChangeView({ center, zoom }) {
  const map = useMap();
  const prevCenter = useRef(null);
  useEffect(() => {
    const key = center ? center.join(',') : null;
    if (key && key !== prevCenter.current) {
      prevCenter.current = key;
      map.flyTo(center, zoom, { duration: 1 });
    }
  }, [center, zoom, map]);
  return null;
}

// ── AQI radius: scale 0–500 AQI → 3 km–15 km radius ─────────────────────────
// (much smaller than previous 20–100 km so circles are visible on city zoom)
const aqiRadius = (aqi) => Math.max(3000, Math.min(15000, aqi * 50));

// ── Overpass API fetch for recycling centres ─────────────────────────────────
async function fetchOverpassRecycling(lat, lon, radiusKm) {
  const r = radiusKm * 1000;
  const query = `
    [out:json][timeout:20];
    (
      node["amenity"="recycling"](around:${r},${lat},${lon});
      node["amenity"="waste_disposal"](around:${r},${lat},${lon});
      node["recycling_type"="container"](around:${r},${lat},${lon});
    );
    out body;
  `;
  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Overpass error');
  const data = await res.json();
  return (data.elements || []).map(el => ({
    id: `osm_${el.id}`,
    lat: el.lat,
    lon: el.lon,
    name: el.tags?.name || 'Recycling Point',
    note: el.tags?.['recycling:plastic'] === 'yes' ? '<><Icon name="package" /> Plastic</>' : el.tags?.['recycling:paper'] === 'yes' ? <><Icon name="box" /> Paper</> : <><Icon name="recycle" /> Mixed</>,
    source: 'OpenStreetMap / Overpass API',
  }));
}

// ── Main MapPage Component ────────────────────────────────────────────────────
function loadMapData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  const data = fallback;
  try { localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
  return data;
}

export default function MapPage() {
  const [organizationsData] = useState(() => loadMapData('gh-map-orgs', MOCK_ORGS));
  const [locationsData]     = useState(() => loadMapData('gh-map-locs', MOCK_LOCS));
  const [envData]           = useState(() => loadMapData('gh-map-env',  MOCK_ENV));
  const [apiLoading]        = useState(false);
  const [apiError]          = useState(null);

  const [searchQuery, setSearchQuery]         = useState('');
  const [activeLayer, setActiveLayer]         = useState('orgs');
  const [orgTypes, setOrgTypes]               = useState(['ngo', 'govt', 'municipal', 'community']);
  const [mapCenter, setMapCenter]             = useState([22.9, 78.9629]);
  const [mapZoom, setMapZoom]                 = useState(5);
  const [userLocation, setUserLocation]       = useState(null);
  const [filterOpen, setFilterOpen]           = useState(false);
  const [dropOffCategory, setDropOffCategory] = useState('All');
  const [radiusKm, setRadiusKm]               = useState(10);
  const [osmPins, setOsmPins]                 = useState([]);
  const [osmLoading, setOsmLoading]           = useState(false);
  const [osmError, setOsmError]               = useState('');
  const [showLegend, setShowLegend]           = useState(false);

  const showOrgs = activeLayer === 'orgs' || activeLayer === 'both';
  const showEnv  = activeLayer === 'env'  || activeLayer === 'both';

  const toggleOrgType = (type) => {
    setOrgTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const filteredOrgs = (organizationsData || []).filter(org => {
    const matchesType   = orgTypes.includes(org.type);
    const matchesSearch = !searchQuery ||
      org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const dropOffCategories = ['All', ...new Set((locationsData || []).flatMap(l => l.categories))];
  const filteredDropOffs  = (locationsData || []).filter(loc => {
    const matchesCat = dropOffCategory === 'All' || loc.categories.includes(dropOffCategory);
    const matchesSearch = !searchQuery ||
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.suburb.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // ── Locate me + Overpass fetch ──────────────────────────────────────────────
  const handleLocateMe = useCallback(() => {
    if (!('geolocation' in navigator)) { alert('Geolocation not supported.'); return; }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const pos = [coords.latitude, coords.longitude];
        setUserLocation(pos);
        setMapCenter(pos);
        setMapZoom(13);
        setOsmLoading(true);
        setOsmError('');
        try {
          const pins = await fetchOverpassRecycling(coords.latitude, coords.longitude, radiusKm);
          setOsmPins(pins);
          if (pins.length === 0) setOsmError(`No OSM recycling points found within ${radiusKm} km. Try a larger radius.`);
        } catch (err) {
          setOsmError('Could not fetch recycling points (Overpass API). Check your connection.');
        }
        setOsmLoading(false);
      },
      () => alert('Could not access location. Check browser permissions.'),
    );
  }, [radiusKm]);

  const focusPin = (coords) => {
    setMapCenter(coords);
    setMapZoom(14);
    setFilterOpen(false);
  };

  return (
    <main id="main-content">
      {/* Banner */}
      <div className="page-banner" role="banner">
        <div className="container">
          <h1><Icon name="map" /> Eco Map — India</h1>
          <p>Find NGOs, govt agencies, recycling centres, community drives, and air quality data across India.</p>
        </div>
      </div>

      <div className="map-page-outer">
        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside className={`map-sidebar ${filterOpen ? 'open' : ''}`} aria-label="Map filter panel">
          {/* Mobile drag handle */}
          <div
            className="map-bottom-sheet-handle"
            onClick={() => setFilterOpen(p => !p)}
            role="button"
            aria-label={filterOpen ? 'Collapse filter panel' : 'Expand filter panel'}
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && setFilterOpen(p => !p)}
          >
            <span className="map-handle-bar" />
            <span className="map-handle-label">Filters &amp; Locations</span>
          </div>

          {/* Search */}
          <input
            type="search"
            className="map-search-input"
            placeholder="Search by name or city..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            aria-label="Search organizations and locations"
          />

          {/* Layer Toggle */}
          <div className="map-layer-toggle" role="group" aria-label="Map layer selection">
            <span className="map-layer-label">Show:</span>
            {[
              { id: 'orgs', label: '<><Icon name="building" /> Orgs</>' },
              { id: 'env',  label: '<><Icon name="wind" /> Air Quality</>' },
              { id: 'both', label: '⊕ Both' },
            ].map(l => (
              <button
                key={l.id}
                className={`map-layer-btn ${activeLayer === l.id ? 'active' : ''}`}
                onClick={() => setActiveLayer(l.id)}
                aria-pressed={activeLayer === l.id}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Radius filter */}
          <div className="map-filter-section">
            <p className="map-filter-heading"><Icon name="map-pin" /> Radius (from your location)</p>
            <div className="map-chip-row">
              {RADIUS_OPTIONS.map(r => (
                <button
                  key={r}
                  className={`sorting-chip ${radiusKm === r ? 'active' : ''}`}
                  onClick={() => setRadiusKm(r)}
                  aria-pressed={radiusKm === r}
                  id={`radius-btn-${r}`}
                >
                  {r} km
                </button>
              ))}
            </div>
            <button
              className="btn btn-outline map-locate-btn"
              onClick={handleLocateMe}
              style={{ marginTop: '0.5rem' }}
              id="locate-me-btn"
            >
              {osmLoading ? '<><Icon name="loader" /> Fetching…</>' : '<><Icon name="navigation" /> Use My Location</>'}
            </button>
            {osmError && <p style={{ color: 'var(--reward)', fontSize: '0.82rem', marginTop: '0.5rem' }}>{osmError}</p>}
            {osmPins.length > 0 && !osmLoading && (
              <p style={{ color: 'var(--primary)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                <Icon name="recycle" /> {osmPins.length} recycling point{osmPins.length !== 1 ? 's' : ''} found via OpenStreetMap
              </p>
            )}
          </div>

          {/* Org Type Filter */}
          {showOrgs && (
            <div className="map-filter-section">
              <p className="map-filter-heading">Organization Type</p>
              <div className="map-chip-row">
                {Object.entries(ORG_CATEGORIES).map(([key, cat]) => (
                  <button
                    key={key}
                    className={`map-org-chip ${cat.chipClass} ${orgTypes.includes(key) ? 'active' : ''}`}
                    onClick={() => toggleOrgType(key)}
                    aria-pressed={orgTypes.includes(key)}
                  >
                    <Icon name={cat.emoji} /> {cat.label}
                  </button>
                ))}
              </div>

              {/* Org list */}
              <div className="map-list" role="list">
                {filteredOrgs.length === 0 && (
                  <p className="map-empty">No organizations match your filters.</p>
                )}
                {filteredOrgs.map(org => {
                  const cat = ORG_CATEGORIES[org.type];
                  return (
                    <button
                      key={org.id}
                      className="map-list-card"
                      onClick={() => focusPin(org.coordinates)}
                      role="listitem"
                      aria-label={`Focus on ${org.name}`}
                    >
                      <span className="map-list-card-dot" style={{ background: cat.color }} aria-hidden="true" />
                      <span className="map-list-card-icon" aria-hidden="true"><Icon name={org.icon} /></span>
                      <div className="map-list-card-info">
                        <strong>{org.name}</strong>
                        <span>{org.city} · <span className="map-type-badge" style={{ color: cat.color }}>{cat.label}</span></span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Drop-off filter */}
          {!showEnv && (
            <div className="map-filter-section">
              <p className="map-filter-heading"><Icon name="recycle" /> Drop-off Hubs</p>
              <div className="map-chip-row" style={{ overflowX: 'auto', paddingBottom: '0.25rem' }}>
                {dropOffCategories.map(cat => (
                  <button
                    key={cat}
                    className={`sorting-chip ${dropOffCategory === cat ? 'active' : ''}`}
                    onClick={() => setDropOffCategory(cat)}
                    style={{ textTransform: 'capitalize', whiteSpace: 'nowrap' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="map-list" role="list">
                {filteredDropOffs.map(loc => (
                  <button
                    key={loc.id}
                    className="map-list-card"
                    onClick={() => focusPin(loc.coordinates)}
                    role="listitem"
                    aria-label={`Focus on ${loc.name}`}
                  >
                    <span className="map-list-card-dot" style={{ background: 'var(--primary)' }} aria-hidden="true" />
                    <span className="map-list-card-icon" aria-hidden="true"><Icon name="map-pin" /></span>
                    <div className="map-list-card-info">
                      <strong>{loc.name}</strong>
                      <span>{loc.suburb}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Env Data Legend (sidebar) */}
          {showEnv && (
            <div className="map-filter-section">
              <p className="map-filter-heading">Air Quality Index (AQI)</p>
              <div className="map-env-legend card">
                <p className="map-env-legend-title">Heatmap Scale</p>
                {Object.entries(ENV_SEVERITY).map(([key, s]) => (
                  <div key={key} className="map-legend-row">
                    <span className="map-legend-dot" style={{ background: s.color }} />
                    <span>{s.label}</span>
                  </div>
                ))}
                <p className="map-env-disclaimer">
                  <Icon name="alert-triangle" /> <em>Sample data — CPCB / MoEFCC SWM Report 2022 &amp; IQAir estimates. Not live sensor feed.
                  {' '}<a href="https://airquality.cpcb.gov.in" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>View live CPCB AQI ↗</a></em>
                </p>
              </div>
            </div>
          )}
        </aside>

        {/* Mobile filter toggle FAB */}
        <button
          className="map-filter-fab"
          onClick={() => setFilterOpen(p => !p)}
          aria-label="Toggle filter panel"
          aria-expanded={filterOpen}
        >
          <Icon name="search" />
        </button>

        {/* ── Map View ──────────────────────────────────────────── */}
        <div className="map-view-container" style={{ position: 'relative' }}>
          {apiLoading && (
            <div className="map-loading-overlay" style={{ position: 'absolute', inset: 0, zIndex: 1000, background: 'rgba(255,255,255,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--primary)' }}><Icon name="loader" className="spin" /></div>
              <h3>Loading map data...</h3>
            </div>
          )}

          {apiError && !apiLoading && (
            <div className="map-error-overlay" style={{ position: 'absolute', inset: 0, zIndex: 1000, background: 'rgba(255,255,255,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--reward)' }}><Icon name="alert-triangle" /></div>
              <h3>Failed to load map data</h3>
              <p>{apiError}</p>
              <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={fetchMapData}>
                <Icon name="refresh-cw" /> Retry
              </button>
            </div>
          )}

          {/* In-map AQI legend overlay */}
          {showEnv && (
            <div className="map-legend-overlay" role="complementary" aria-label="AQI legend">
              <button
                className="map-legend-toggle"
                onClick={() => setShowLegend(p => !p)}
                aria-expanded={showLegend}
              >
                <Icon name="wind" /> AQI Legend {showLegend ? '▲' : '▼'}
              </button>
              {showLegend && (
                <div className="map-legend-body">
                  {Object.entries(ENV_SEVERITY).map(([k, s]) => (
                    <div key={k} className="map-legend-row">
                      <span className="map-legend-dot" style={{ background: s.color }} />
                      <span style={{ fontSize: '0.78rem' }}>{s.label}</span>
                    </div>
                  ))}
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                    <Icon name="alert-triangle" /> Sample data — not a live feed
                  </p>
                </div>
              )}
            </div>
          )}

          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
          >
            <ChangeView center={mapCenter} zoom={mapZoom} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* User location */}
            {userLocation && (
              <Marker position={userLocation}>
                <Popup><strong>You are here</strong></Popup>
              </Marker>
            )}

            {/* OSM Recycling pins (Overpass) */}
            {osmPins.map(pin => (
              <Marker key={pin.id} position={[pin.lat, pin.lon]} icon={recyclingIcon}>
                <Popup maxWidth={240}>
                  <div className="map-popup-card">
                    <h4 className="map-popup-title">{pin.name}</h4>
                    <p className="map-popup-desc">{pin.note}</p>
                    <p style={{ fontSize: '0.72rem', color: '#888', marginTop: '0.25rem' }}>
                      Source: {pin.source}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Organization markers */}
            {showOrgs && filteredOrgs.map(org => {
              const cat = ORG_CATEGORIES[org.type];
              return (
                <Marker key={org.id} position={org.coordinates} icon={createOrgIcon(org.type)}>
                  <Popup maxWidth={300}>
                    <div className="map-popup-card">
                      <div className="map-popup-header" style={{ borderColor: cat.color }}>
                        <span className="map-popup-icon"><Icon name={org.icon} /></span>
                        <div>
                          <h4 className="map-popup-title">{org.name}</h4>
                          <span className="map-popup-type" style={{ color: cat.color, background: cat.bg }}>
                            <Icon name={cat.emoji} /> {cat.label}
                          </span>
                        </div>
                      </div>
                      <p className="map-popup-desc">{org.description}</p>
                      {org.activity && (
                        <div className="map-popup-activity">
                          <Icon name="calendar" /> <strong>Next:</strong> {org.activity}
                        </div>
                      )}
                      <div className="map-popup-footer">
                        {org.website !== '#' && (
                          <a href={org.website} target="_blank" rel="noreferrer" className="map-popup-link btn btn-primary" style={{ fontSize: '0.78rem', padding: '0.3rem 0.75rem' }}>
                            Visit Website ↗
                          </a>
                        )}
                        <span className="map-popup-contact">{org.contact}</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Drop-off markers */}
            {showOrgs && !showEnv && filteredDropOffs.map(loc => (
              <Marker key={loc.id} position={loc.coordinates}>
                <Popup maxWidth={260}>
                  <div className="map-popup-card">
                    <div className="map-popup-header" style={{ borderColor: 'var(--primary)' }}>
                      <span className="map-popup-icon"><Icon name="recycle" /></span>
                      <div>
                        <h4 className="map-popup-title">{loc.name}</h4>
                        <span className="map-popup-type" style={{ color: 'var(--primary)', background: 'rgba(46,125,50,0.1)' }}>
                          Drop-off Hub
                        </span>
                      </div>
                    </div>
                    <p className="map-popup-desc">{loc.address}</p>
                    <div className="map-popup-activity"><Icon name="clock" /> {loc.hours}</div>
                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                      {loc.categories.map(c => (
                        <span key={c} className="badge" style={{ fontSize: '0.65rem', textTransform: 'capitalize' }}>{c}</span>
                      ))}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* ── AQI Environmental circles ── */}
            {showEnv && envData.map(city => {
              const sev = ENV_SEVERITY[city.aqiSeverity] || ENV_SEVERITY.medium;
              return (
                <Circle
                  key={city.id}
                  center={city.coordinates}
                  radius={aqiRadius(city.aqi)}
                  pathOptions={{
                    color: sev.color,
                    fillColor: sev.color,
                    fillOpacity: sev.opacity,
                    weight: 2,
                  }}
                >
                  <Popup maxWidth={300}>
                    <div className="map-popup-card">
                      <h4 className="map-popup-title">{city.city} — Air Quality Snapshot</h4>
                      <div className="map-env-popup-grid">
                        <div className="map-env-stat">
                          <span className="map-env-stat-val" style={{ color: sev.color }}>{city.aqi}</span>
                          <span className="map-env-stat-lbl">AQI ({city.aqiLabel})</span>
                        </div>
                        <div className="map-env-stat">
                          <span className="map-env-stat-val" style={{ color: 'var(--earth)' }}>{city.wasteLabel}</span>
                          <span className="map-env-stat-lbl">Daily Waste</span>
                        </div>
                        <div className="map-env-stat">
                          <span className="map-env-stat-val" style={{ color: 'var(--primary)' }}>{city.greenCoverPct}%</span>
                          <span className="map-env-stat-lbl">Green Cover</span>
                        </div>
                      </div>
                      <p className="map-env-disclaimer" style={{ marginTop: '0.75rem' }}>
                        <Icon name="alert-triangle" /> <em>{city.note}</em>
                        <br />
                        <a href="https://airquality.cpcb.gov.in" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontSize: '0.78rem' }}>
                          View live CPCB AQI ↗
                        </a>
                      </p>
                    </div>
                  </Popup>
                </Circle>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </main>
  );
}
