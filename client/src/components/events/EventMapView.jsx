import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Compass } from 'lucide-react';
import mapboxgl from 'mapbox-gl';

export default function EventMapView({ events = [] }) {
  const mapToken = import.meta.env.VITE_MAPBOX_TOKEN;
  const mapContainerRef = useRef(null);
  const [selectedEvent, setSelectedEvent] = useState(events[0] || null);

  useEffect(() => {
    if (!events.length) {
      setSelectedEvent(null);
    } else if (!selectedEvent || !events.some((e) => e.id === selectedEvent.id)) {
      setSelectedEvent(events[0]);
    }
  }, [events, selectedEvent]);

  useEffect(() => {
    if (!mapToken || !mapContainerRef.current || !events.length) return;
    mapboxgl.accessToken = mapToken;

    const first = events[0];
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [first.longitude || 77.5946, first.latitude || 12.9716],
      zoom: 11.5,
    });

    const markers = events.map((evt) => {
      const el = document.createElement('button');
      el.className =
        'px-3 py-1.5 rounded-full bg-[#141413] text-white text-xs font-bold shadow-lg border-2 border-[#A3E635] hover:bg-[#6D28D9] transition-colors';
      el.textContent = evt.isPaid ? `₹${evt.priceInr}` : 'Free';
      el.onclick = () => setSelectedEvent(evt);

      return new mapboxgl.Marker(el)
        .setLngLat([evt.longitude || 77.5946, evt.latitude || 12.9716])
        .addTo(map);
    });

    return () => {
      markers.forEach((m) => m.remove());
      map.remove();
    };
  }, [mapToken, events]);

  // Normalize lat/lng into relative map canvas positions for the built-in interactive demo map
  const lats = events.map((e) => e.latitude || 12.97);
  const lngs = events.map((e) => e.longitude || 77.59);
  const minLat = Math.min(...lats, 12.9);
  const maxLat = Math.max(...lats, 13.05);
  const minLng = Math.min(...lngs, 77.5);
  const maxLng = Math.max(...lngs, 77.7);

  const getPinPosition = (evt) => {
    const x = maxLng === minLng ? 50 : 14 + ((evt.longitude - minLng) / (maxLng - minLng)) * 72;
    const y = maxLat === minLat ? 50 : 78 - ((evt.latitude - minLat) / (maxLat - minLat)) * 56;
    return { left: `${Math.min(88, Math.max(12, x))}%`, top: `${Math.min(82, Math.max(15, y))}%` };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-[#E7E4DC] bg-[#EFECE5] min-h-[430px]">
        {mapToken ? (
          <div ref={mapContainerRef} className="w-full h-full min-h-[430px]" />
        ) : (
          <div className="relative w-full h-full min-h-[430px] overflow-hidden bg-[#F3F0E8]">
            {/* Subtle stylized street/grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-50" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
                  <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#DFDBD0" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              <path
                d="M 0 260 Q 220 200 440 270 T 900 220"
                fill="none"
                stroke="#D8E6C3"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M 120 0 Q 250 180 210 430"
                fill="none"
                stroke="#E2DFD5"
                strokeWidth="12"
              />
            </svg>

            <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E7E4DC] text-[11px] font-bold text-[#57534E] shadow-xs">
              <Compass className="w-3.5 h-3.5 text-[#6D28D9]" />
              Interactive Discovery Map (Demo Pins · Add VITE_MAPBOX_TOKEN for Mapbox GL)
            </div>

            {events.map((evt) => {
              const pos = getPinPosition(evt);
              const active = selectedEvent?.id === evt.id;
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => setSelectedEvent(evt)}
                  style={pos}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#6D28D9] text-white scale-110 ring-4 ring-[#A3E635]/60'
                      : 'bg-[#141413] text-white hover:bg-[#6D28D9]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-[#A3E635]" />
                  <span className="max-w-[130px] truncate">{evt.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Event Side Card */}
      <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E7E4DC] p-5 flex flex-col justify-between">
        {selectedEvent ? (
          <>
            <div className="space-y-4">
              <img
                src={selectedEvent.coverImage}
                alt={selectedEvent.title}
                className="w-full h-44 object-cover rounded-2xl"
              />
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                  {selectedEvent.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] text-xs font-bold">
                  {selectedEvent.isPaid ? `₹${selectedEvent.priceInr}` : 'Free'}
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#141413]">
                {selectedEvent.title}
              </h3>
              <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                {selectedEvent.description}
              </p>
              <div className="space-y-1.5 text-xs text-[#57534E] pt-1">
                <p className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#6D28D9]" />
                  {new Date(selectedEvent.startTime).toLocaleDateString('en-IN', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                  {selectedEvent.venueName} · {selectedEvent.city}
                </p>
                <p className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-[#3F6212]" />
                  {selectedEvent.attendeeCount}/{selectedEvent.maxParticipants} going
                </p>
              </div>
            </div>

            <Link
              to={`/events/${selectedEvent.id}`}
              className="mt-6 block w-full text-center py-3 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
            >
              Open Event & RSVP
            </Link>
          </>
        ) : (
          <div className="py-16 text-center text-sm text-[#57534E]">
            No events match the current map filter.
          </div>
        )}
      </div>
    </div>
  );
}
