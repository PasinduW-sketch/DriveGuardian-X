'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import api from '@/lib/api';
import { MapPin, Navigation } from 'lucide-react';

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((m) => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((m) => m.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then((m) => m.Popup), { ssr: false });

export default function MapPage() {
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    import('leaflet').then((leaflet) => {
      delete (leaflet as any).Icon.Default.prototype._getIconUrl;
      leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });
      setL(leaflet);
    });
  }, []);

  useEffect(() => {
    api.get('/gps/all').then((r) => { setLocations(r.data); setLoading(false); }).catch(() => setLoading(false));
    const interval = setInterval(() => {
      api.get('/gps/all').then((r) => setLocations(r.data)).catch(console.error);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  if (!L) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">GPS Tracking</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time driver location tracking</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Navigation className="w-4 h-4" />
          <span>{locations.length} drivers tracked</span>
        </div>
      </div>

      <div className="bg-surface-card rounded-2xl border border-surface-border overflow-hidden" style={{ height: '600px' }}>
        <MapContainer center={[6.9271, 79.8612]} zoom={8} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
          {locations.map((loc, i) => (
            <Marker key={i} position={[loc.latitude, loc.longitude]}>
              <Popup>
                <div className="text-gray-900">
                  <p className="font-bold">{loc.driverName}</p>
                  <p className="text-sm">Speed: {loc.speed || 'N/A'} km/h</p>
                  <p className="text-sm">Updated: {new Date(loc.timestamp).toLocaleTimeString()}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {locations.slice(0, 6).map((loc, i) => (
          <div key={i} className="bg-surface-card rounded-xl border border-surface-border p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{loc.driverName}</p>
                <p className="text-xs text-gray-400">
                  {loc.latitude?.toFixed(4)}, {loc.longitude?.toFixed(4)}
                </p>
                <p className="text-xs text-gray-500">Speed: {loc.speed || 0} km/h</p>
              </div>
            </div>
          </div>
        ))}
        {locations.length === 0 && !loading && (
          <div className="col-span-3 text-center py-12 text-gray-500">
            <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-lg">No location data available</p>
            <p className="text-sm">Start a monitoring session to see GPS data</p>
          </div>
        )}
      </div>
    </div>
  );
}
