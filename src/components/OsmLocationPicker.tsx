import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Loader2, MapPin, Search } from 'lucide-react';
import { DUTCH_LOCATION_PRESETS } from '../data/seedProjects';
import {
  type OsmGeocodeResult,
  reverseOsmLocation,
  searchOsmLocation,
} from '../services/osmGeocodingService';

interface OsmLocationPickerProps {
  user: User;
  address: string;
  latitude: string;
  longitude: string;
  neighborhoodHint: string;
  municipalityHint: string;
  onLocationChange: (next: {
    address?: string;
    latitude: string;
    longitude: string;
    neighborhood?: string;
    municipality?: string;
  }) => void;
  onAddressChange: (value: string) => void;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
}

const DEFAULT_NL_CENTER: [number, number] = [52.1561, 5.3878];

function createTealPinIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:28px;height:36px;transform:translate(-50%,-100%);">
      <svg viewBox="0 0 28 36" width="28" height="36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 4px 8px rgba(11,19,36,0.35));">
        <path d="M14 1.5C7.096 1.5 1.5 7.096 1.5 14C1.5 23.1 14 34.5 14 34.5C14 34.5 26.5 23.1 26.5 14C26.5 7.096 20.904 1.5 14 1.5Z" fill="#007A6E" stroke="#FFFFFF" stroke-width="2.2"/>
        <circle cx="14" cy="13.5" r="4.5" fill="#FFFFFF"/>
      </svg>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function clampDutchLat(lat: number): number {
  return Math.min(54.0, Math.max(50.0, lat));
}

function clampDutchLon(lon: number): number {
  return Math.min(7.5, Math.max(3.0, lon));
}

export function OsmLocationPicker({
  user,
  address,
  latitude,
  longitude,
  neighborhoodHint,
  municipalityHint,
  onLocationChange,
  onAddressChange,
  onLatitudeChange,
  onLongitudeChange,
}: OsmLocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const latestPropsRef = useRef({ user, onLocationChange });
  latestPropsRef.current = { user, onLocationChange };

  const [searchInput, setSearchInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [reversing, setReversing] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupInfo, setLookupInfo] = useState('');
  const [searchResults, setSearchResults] = useState<OsmGeocodeResult[]>([]);

  const parsedLat = Number.parseFloat(latitude);
  const parsedLon = Number.parseFloat(longitude);
  const hasValidCoords =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLon) &&
    parsedLat >= 50.0 &&
    parsedLat <= 54.0 &&
    parsedLon >= 3.0 &&
    parsedLon <= 7.5;

  const handleMapSelection = async (rawLat: number, rawLon: number) => {
    const lat = Number(clampDutchLat(rawLat).toFixed(5));
    const lon = Number(clampDutchLon(rawLon).toFixed(5));

    latestPropsRef.current.onLocationChange({
      latitude: String(lat),
      longitude: String(lon),
    });

    setReversing(true);
    setLookupError('');
    setLookupInfo('Adres opzoeken bij aangeklikte locatie...');
    setSearchResults([]);

    try {
      const resolved = await reverseOsmLocation(
        lat,
        lon,
        latestPropsRef.current.user
      );
      latestPropsRef.current.onLocationChange({
        address: resolved.shortAddress || undefined,
        latitude: String(lat),
        longitude: String(lon),
        neighborhood: resolved.neighborhood || undefined,
        municipality: resolved.municipality || undefined,
      });
      setLookupInfo(
        resolved.shortAddress
          ? `Locatie geprikt: ${resolved.shortAddress}`
          : 'Coördinaten bijgewerkt op basis van de kaart.'
      );
    } catch {
      setLookupInfo(
        'Coördinaten bijgewerkt. U kunt het adres eventueel handmatig verfijnen.'
      );
    } finally {
      setReversing(false);
    }
  };

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const initialCenter: [number, number] = hasValidCoords
      ? [parsedLat, parsedLon]
      : DEFAULT_NL_CENTER;

    const map = L.map(container, {
      center: initialCenter,
      zoom: 14,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap-bijdragers',
    }).addTo(map);

    const marker = L.marker(initialCenter, {
      draggable: true,
      icon: createTealPinIcon(),
    }).addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      const nextLat = clampDutchLat(event.latlng.lat);
      const nextLon = clampDutchLon(event.latlng.lng);
      marker.setLatLng([nextLat, nextLon]);
      void handleMapSelection(nextLat, nextLon);
    });

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      const nextLat = clampDutchLat(pos.lat);
      const nextLon = clampDutchLon(pos.lng);
      marker.setLatLng([nextLat, nextLon]);
      void handleMapSelection(nextLat, nextLon);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    const rafId = window.requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
    // Initialize Leaflet map once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasValidCoords) return;
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    const current = marker.getLatLng();
    const movedSignificantly =
      Math.abs(current.lat - parsedLat) > 0.00001 ||
      Math.abs(current.lng - parsedLon) > 0.00001;

    if (movedSignificantly) {
      marker.setLatLng([parsedLat, parsedLon]);
      map.setView([parsedLat, parsedLon], Math.max(map.getZoom(), 14), {
        animate: true,
      });
    }
  }, [hasValidCoords, parsedLat, parsedLon]);

  const applyGeocodeResult = (match: OsmGeocodeResult) => {
    onLocationChange({
      address: match.shortAddress,
      latitude: String(match.latitude),
      longitude: String(match.longitude),
      neighborhood: match.neighborhood || undefined,
      municipality: match.municipality || undefined,
    });
    setLookupError('');
    setLookupInfo(
      `Gevonden op OpenStreetMap: ${match.shortAddress} (${match.latitude.toFixed(5)}, ${match.longitude.toFixed(5)})`
    );

    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (map && marker) {
      marker.setLatLng([match.latitude, match.longitude]);
      map.setView([match.latitude, match.longitude], 15, { animate: true });
    }
  };

  const runSearch = async (queryText: string) => {
    const cleaned = queryText.trim();
    if (cleaned.length < 2) {
      setLookupError('Vul eerst een straatnaam, adres of plaats in om te zoeken.');
      return;
    }

    setSearching(true);
    setLookupError('');
    setLookupInfo('');

    try {
      const results = await searchOsmLocation(cleaned, user);
      setSearchResults(results);
      if (results.length === 0) {
        setLookupError(
          `Geen locatie in Nederland gevonden voor "${cleaned}". Probeer met plaatsnaam erbij of klik direct op de kaart.`
        );
        return;
      }
      applyGeocodeResult(results[0]);
    } catch (error) {
      setLookupError(
        error instanceof Error
          ? error.message
          : 'Adres opzoeken op OpenStreetMap is niet gelukt.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      void runSearch(searchInput || address);
    }
  };

  const handleApplyPreset = (presetIndex: number) => {
    const preset = DUTCH_LOCATION_PRESETS[presetIndex];
    if (!preset) return;
    setSearchResults([]);
    setLookupError('');
    setLookupInfo(`Voorbeeldlocatie gekozen: ${preset.label}`);
    onLocationChange({
      address: preset.address,
      latitude: String(preset.latitude),
      longitude: String(preset.longitude),
    });
  };

  const hintQuery = [neighborhoodHint.trim(), municipalityHint.trim()]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E2ECEB] rounded-2xl overflow-hidden space-y-4 p-5">
      <div className="space-y-1">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#007A6E]">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>04. Locatie op OpenStreetMap</span>
        </p>
        <p className="text-xs text-[#475569] leading-relaxed">
          Zoek een adres of{' '}
          <span className="font-semibold text-[#0B1324]">
            klik of sleep de pin op de kaart
          </span>
          . Breedtegraad, lengtegraad en adres worden automatisch ingevuld.
        </p>
      </div>

      {/* Address / place geocoder search */}
      <div className="space-y-2">
        <label
          htmlFor="osm-location-search"
          className="block text-xs font-semibold text-[#334155]"
        >
          Zoek adres, straat of plaats op kaart
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="osm-location-search"
              type="text"
              maxLength={160}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Bijv. Beekstraat, Elburg"
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#F7FAFA] border border-[#DCE5E4] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#007A6E]"
            />
          </div>
          <button
            type="button"
            disabled={searching}
            onClick={() => void runSearch(searchInput || address)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#007A6E] hover:bg-[#006359] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {searching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            <span>Zoek</span>
          </button>
        </div>

        {hintQuery.length >= 2 && (
          <button
            type="button"
            disabled={searching}
            onClick={() => {
              setSearchInput(hintQuery);
              void runSearch(hintQuery);
            }}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#007A6E] hover:text-[#006359] underline underline-offset-4 cursor-pointer disabled:opacity-60"
          >
            <Crosshair className="w-3 h-3 shrink-0" />
            <span>Zoek automatisch op &ldquo;{hintQuery}&rdquo;</span>
          </button>
        )}

        {searchResults.length > 1 && (
          <div className="bg-[#F7FAFA] border border-[#E2ECEB] rounded-xl p-2 space-y-1">
            <p className="text-[11px] font-semibold text-[#64748B] px-1.5">
              Kies exacte locatie ({searchResults.length} resultaten):
            </p>
            <ul className="space-y-0.5">
              {searchResults.map((item) => (
                <li key={`${item.latitude}-${item.longitude}-${item.label}`}>
                  <button
                    type="button"
                    onClick={() => applyGeocodeResult(item)}
                    className="w-full text-left px-2 py-1.5 text-[11px] text-[#0F172A] hover:bg-white rounded-lg transition-colors cursor-pointer truncate"
                    title={item.label}
                  >
                    <span className="font-semibold text-[#0B1324]">
                      {item.shortAddress}
                    </span>
                    <span className="text-[#64748B]">
                      {' '}
                      · {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Interactive clickable & draggable Leaflet OpenStreetMap */}
      <div className="space-y-1.5">
        <div className="relative border border-[#DCE5E4] rounded-xl overflow-hidden bg-[#EEF5F4]">
          <div
            ref={mapContainerRef}
            aria-label="Interactieve OpenStreetMap kaart — klik om de projectlocatie te kiezen"
            className="w-full h-72 z-0"
          />
          {reversing && (
            <div className="pointer-events-none absolute bottom-2 left-2 z-[400] bg-[#0B1324]/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin text-[#2DD4BF]" />
              <span>Adres ophalen...</span>
            </div>
          )}
        </div>

        {lookupError && (
          <p role="alert" className="text-[11px] font-medium text-[#991B1B]">
            {lookupError}
          </p>
        )}

        {lookupInfo && !lookupError && (
          <p role="status" className="text-[11px] font-medium text-[#007A6E]">
            {lookupInfo}
          </p>
        )}
      </div>

      {/* Address & synchronized coordinates */}
      <div>
        <label
          htmlFor="new-proj-address"
          className="block text-xs font-semibold text-[#334155] mb-1"
        >
          Adres of plekomschrijving
        </label>
        <input
          id="new-proj-address"
          type="text"
          maxLength={200}
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="new-proj-lat"
            className="block text-xs font-semibold text-[#334155] mb-1"
          >
            Breedtegraad (lat)
          </label>
          <input
            id="new-proj-lat"
            type="text"
            value={latitude}
            onChange={(e) => onLatitudeChange(e.target.value)}
            className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
          />
        </div>
        <div>
          <label
            htmlFor="new-proj-lon"
            className="block text-xs font-semibold text-[#334155] mb-1"
          >
            Lengtegraad (lon)
          </label>
          <input
            id="new-proj-lon"
            type="text"
            value={longitude}
            onChange={(e) => onLongitudeChange(e.target.value)}
            className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="location-preset"
          className="block text-xs font-semibold text-[#334155] mb-1"
        >
          Snelkeuze voorbeeldlocatie
        </label>
        <select
          id="location-preset"
          defaultValue="4"
          onChange={(e) => handleApplyPreset(Number(e.target.value))}
          className="w-full px-3 py-2 text-xs bg-[#F7FAFA] border border-[#DCE5E4] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#007A6E]"
        >
          {DUTCH_LOCATION_PRESETS.map((preset, index) => (
            <option key={preset.label} value={index}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
