import { useEffect, useRef, useState } from 'react';
import { MapPin, Trash2, CheckCircle } from 'lucide-react';
import type * as L from 'leaflet';

interface Props {
  initialLat?: number;
  initialLon?: number;
  onAreaChange: (sqm: number, sqft: number) => void;
}

function polygonAreaM2(points: [number, number][]): number {
  if (points.length < 3) return 0;
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const refLat = toRad(points.reduce((s, p) => s + p[0], 0) / points.length);
  const xy = points.map(([lat, lon]) => [
    R * toRad(lon) * Math.cos(refLat),
    R * toRad(lat),
  ] as [number, number]);
  let area = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i];
    const [x2, y2] = xy[(i + 1) % xy.length];
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area / 2);
}

export function RooftopMapPicker({ initialLat = 26.85, initialLon = 80.95, onAreaChange }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<{
    map: L.Map;
    markers: L.Marker[];
    polygon: L.Polygon | null;
  } | null>(null);
  const [points, setPoints] = useState<[number, number][]>([]);
  const [areaM2, setAreaM2] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!mapRef.current || loaded) return;
    setLoaded(true);

    void import('leaflet').then((Leaflet) => {
      const LLib = Leaflet.default ?? Leaflet;

      // Fix default marker icon path broken by bundlers
      delete (LLib.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
      LLib.Icon.Default.mergeOptions({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = LLib.map(mapRef.current!).setView([initialLat, initialLon], 18);
      LLib.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
        maxZoom: 21,
      }).addTo(map);

      const state = { map, markers: [] as L.Marker[], polygon: null as L.Polygon | null };
      leafletRef.current = state;

      function redraw(s: typeof state, pts?: [number, number][]) {
        const latLngs = pts ?? s.markers.map((m) => [m.getLatLng().lat, m.getLatLng().lng] as [number, number]);
        if (s.polygon) { s.polygon.remove(); s.polygon = null; }
        if (latLngs.length >= 3) {
          s.polygon = LLib.polygon(latLngs, { color: '#16a34a', fillOpacity: 0.25 }).addTo(s.map);
          const area = polygonAreaM2(latLngs);
          setAreaM2(Math.round(area));
          onAreaChange(Math.round(area), Math.round(area * 10.764));
        }
      }

      map.on('click', (e: L.LeafletMouseEvent) => {
        const latlng: [number, number] = [e.latlng.lat, e.latlng.lng];
        const marker = LLib.marker(latlng, { draggable: true }).addTo(map);
        state.markers.push(marker);
        marker.on('drag', () => redraw(state));
        setPoints((prev) => {
          const next = [...prev, latlng];
          redraw(state, next);
          return next;
        });
      });
    });

    return () => {
      leafletRef.current?.map.remove();
      leafletRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function clearMap() {
    leafletRef.current?.markers.forEach((m) => m.remove());
    if (leafletRef.current) {
      leafletRef.current.markers = [];
      leafletRef.current.polygon?.remove();
      leafletRef.current.polygon = null;
    }
    setPoints([]);
    setAreaM2(0);
    onAreaChange(0, 0);
  }

  return (
    <div className="space-y-2">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-forest-600" />
          Click on the map to trace your rooftop boundary
        </p>
        {points.length > 0 && (
          <button
            type="button"
            onClick={clearMap}
            className="flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        )}
      </div>
      <div ref={mapRef} className="h-56 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100" style={{ zIndex: 0 }} />
      {areaM2 > 0 ? (
        <div className="flex items-center gap-2 rounded-xl bg-forest-50 px-3 py-2 text-sm font-semibold text-forest-800">
          <CheckCircle className="h-4 w-4 text-forest-600" />
          Rooftop area:{' '}
          <span className="text-forest-600">
            {areaM2} m² · {Math.round(areaM2 * 10.764)} sq ft
          </span>
          <span className="ml-auto text-xs font-normal text-forest-600">≈ {Math.floor(areaM2 / 10)} kW capacity</span>
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          {points.length} point{points.length !== 1 ? 's' : ''} placed
          {points.length < 3 ? ` — need ${3 - points.length} more to calculate area` : ''}
        </p>
      )}
    </div>
  );
}
