import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { MapPin, X, Search } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function ClickHandler({ onClick }) {
  useMapEvents({ click: (e) => onClick(e.latlng) });
  return null;
}

function FlyTo({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.flyTo([lat, lng], 12, { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
}

export default function LocationPicker({ value, onChange, onClose }) {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const lat = value?.latitude || 33.89;
  const lng = value?.longitude || 35.50;
  const city = value?.city || '';
  const tz = value?.timezone || '';

  const handleMapClick = async (latlng) => {
    const newLat = Math.round(latlng.lat * 10000) / 10000;
    const newLng = Math.round(latlng.lng * 10000) / 10000;
    // Reverse geocode via Nominatim
    try {
      const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLng}&zoom=10`);
      const data = await resp.json();
      const cityName = data.address?.city || data.address?.town || data.address?.village || data.address?.state || '';
      onChange({ latitude: newLat, longitude: newLng, city: cityName, timezone: guessTimezone(newLat, newLng) });
    } catch {
      onChange({ latitude: newLat, longitude: newLng, city: '', timezone: guessTimezone(newLat, newLng) });
    }
  };

  const handleSearch = async () => {
    if (!search.trim()) return;
    setSearching(true);
    try {
      const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}&limit=5`);
      const data = await resp.json();
      setResults(data.map(d => ({
        name: d.display_name,
        lat: parseFloat(d.lat),
        lng: parseFloat(d.lon),
      })));
    } catch { setResults([]); }
    finally { setSearching(false); }
  };

  const selectResult = (r) => {
    const cityPart = r.name.split(',')[0].trim();
    onChange({ latitude: Math.round(r.lat * 10000) / 10000, longitude: Math.round(r.lng * 10000) / 10000, city: cityPart, timezone: guessTimezone(r.lat, r.lng) });
    setResults([]);
    setSearch('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in" data-testid="location-picker">
      <div className="bg-[#FAF8F4] rounded-2xl border border-[#EAE5DD] w-[90vw] max-w-lg overflow-hidden shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#EAE5DD]">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#2D2A26]" strokeWidth={1.5} />
            <span className="text-sm font-medium text-[#2D2A26]">Select Birth Location</span>
          </div>
          <button onClick={onClose} className="text-[#8C8882] hover:text-[#2D2A26] transition-colors">
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-[#EAE5DD]">
          <div className="flex gap-2">
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search city or place..."
              className="flex-1 bg-[#F6F3ED] border-[#EAE5DD] rounded-lg text-sm" data-testid="location-search"
              onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }} />
            <Button onClick={handleSearch} disabled={searching} size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg">
              <Search className="w-4 h-4" strokeWidth={1.5} />
            </Button>
          </div>
          {results.length > 0 && (
            <div className="mt-2 max-h-32 overflow-auto space-y-1">
              {results.map((r, i) => (
                <button key={i} onClick={() => selectResult(r)} className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F4EFE7] transition-colors text-sm text-[#2D2A26] truncate">
                  <MapPin className="w-3 h-3 inline mr-1.5 text-[#8C8882]" strokeWidth={1.5} />
                  {r.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        <div style={{ height: 280 }}>
          <MapContainer center={[lat, lng]} zoom={4} style={{ height: '100%', width: '100%' }} zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ClickHandler onClick={handleMapClick} />
            <FlyTo lat={lat} lng={lng} />
            {value?.latitude && <Marker position={[value.latitude, value.longitude]} />}
          </MapContainer>
        </div>

        {/* Selected info */}
        <div className="px-4 py-3 border-t border-[#EAE5DD]">
          {value?.city ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#2D2A26]">{value.city}</p>
                <p className="text-[10px] text-[#8C8882] font-mono">{value.latitude}, {value.longitude}{value.timezone ? ` · ${value.timezone}` : ''}</p>
              </div>
              <Button onClick={onClose} size="sm" className="bg-[#2D2A26] text-[#FAF8F4] rounded-lg" data-testid="location-confirm">
                Confirm
              </Button>
            </div>
          ) : (
            <p className="text-sm text-[#8C8882]">Click the map or search for a location.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function guessTimezone(lat, lng) {
  // Simple timezone guess from longitude (rough, ±1 hour)
  const offset = Math.round(lng / 15);
  if (offset === 0) return 'UTC';
  return `Etc/GMT${offset > 0 ? '-' : '+'}${Math.abs(offset)}`;
}
