import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, CheckCircle2 } from 'lucide-react';

export default function EventCard({ event }) {
  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

  return (
    <article className="group bg-white rounded-3xl overflow-hidden border border-[#E7E4DC] hover:border-[#141413]/40 hover:shadow-lg transition-all flex flex-col">
      <Link to={`/events/${event.id}`} className="relative aspect-[16/10] overflow-hidden block">
        <img
          src={event.coverImage}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-white/95 text-[#141413] text-xs font-bold shadow-xs">
            {event.category}
          </span>
          {event.isPaid ? (
            <span className="px-3 py-1 rounded-full bg-[#141413] text-[#A3E635] text-xs font-bold">
              ₹{event.priceInr}
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] text-xs font-bold">
              Free
            </span>
          )}
        </div>
        {event.isJoined && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#A3E635] text-[#141413] text-xs font-extrabold shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Going
          </span>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <Link to={`/events/${event.id}`}>
            <h3 className="font-display text-xl font-bold text-[#141413] group-hover:text-[#6D28D9] transition-colors">
              {event.title}
            </h3>
          </Link>
          <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">{event.description}</p>
          <div className="pt-1 space-y-1.5 text-xs text-[#57534E] font-medium">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
              <span>{formatDate(event.startTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="truncate">
                {event.venueName} · {event.neighborhood}, {event.city}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#F2EFE9] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
            <Users className="w-4 h-4 text-[#57534E]" />
            <span>
              {event.attendeeCount}/{event.maxParticipants} going
            </span>
          </div>
          <Link
            to={`/events/${event.id}`}
            className="px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
          >
            {event.isJoined ? 'View Details' : 'Join Event'}
          </Link>
        </div>
      </div>
    </article>
  );
}
