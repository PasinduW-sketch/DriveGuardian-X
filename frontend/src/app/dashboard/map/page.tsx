'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import api from '@/lib/api';
import { MapPin, Navigation, Users, Compass } from 'lucide-react';

const MapContainer = dynamic(() => import('react-leaflet').then(m => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(m => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(m => m.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(m => m.Popup), { ssr: false });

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
    api.get('/gps/all').then(r => { setLocations(r.data); setLoading(false); }).catch(() => setLoading(false));
    const interval = setInterval(() => { api.get('/gps/all').then(r => setLocations(r.data)).catch(console.error); }, 10000);
    return () => clearInterval(interval);
  }, []);

  if (!L) return <div className="flex items-center justify-center h-96"><div className="flex items-center gap-3"><div className="w-5 h-5 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div><span className="text-sm text-gray-500">Loading map...</span></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            <span className="gradient-text">GPS Tracking</span>
          </h1>
          <p className="text-gray-500 mt-1">Real-time driver location tracking</p>
        </div>
        <div className="card px-4 py-2 flex items-center gap-2">
          <Navigation className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-white font-medium">{locations.length} active</span>
        </div>
      </div>

      <div className="card overflow-hidden glow" style={{ height: '500px' }}>
        <MapContainer center={[6.9271, 79.8612]} zoom={8} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
          {locations.map((loc, i) => (
            <Marker key={i} position={[loc.latitude, loc.longitude]}>
              <Popup>
                <div className="min-w-[160px]">
                  <p className="font-bold text-base text-white">{loc.driverName}</p>
                  <div className="mt-2 space-y-1.5 text-sm text-gray-300">
                    <p><span className="text-gray-500">Speed:</span> {loc.speed || 'N/A'} km/h</p>
                    <p><span className="text-gray-500">Updated:</span> {new Date(loc.timestamp).toLocaleTimeString()}</p>
                    <p className="text-xs text-gray-600 font-mono">{loc.latitude?.toFixed(4)}, {loc.longitude?.toFixed(4)}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {locations.slice(0, 6).map((loc, i) => (
          <div key={i} className="card p-4 card-hover">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-purple-600 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{loc.driverName}</p>
                <p className="text-xs text-gray-600 font-mono">{loc.latitude?.toFixed(4)}, {loc.longitude?.toFixed(4)}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-gray-500"><span className="text-emerald-400">{loc.speed || 0}</span> km/h</span>
                  <span className="text-xs text-gray-600">{new Date(loc.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {locations.length === 0 && !loading && (
          <div className="col-span-3 text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] mx-auto mb-4 flex items-center justify-center border border-white/5">
              <MapPin className="w-8 h-8 text-gray-600" />
            </div>
            <p className="text-lg text-gray-400 font-medium">No location data</p>
            <p className="text-sm text-gray-700 mt-1">Start monitoring to see GPS data</p>
          </div>
        )}
      </div>
    </div>
  );
}
