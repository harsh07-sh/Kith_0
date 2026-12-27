import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';

export default function TrendingEventsSection({ events = [] }) {
  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-[#E7E4DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="space-y-2.5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
              Happening Soon · Sample Demo Meetups
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
              Trending events near you
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#141413] hover:text-[#6D28D9] transition-colors"
          >
            View all events
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.slice(0, 6).map((evt, idx) => (
            <motion.article
              key={evt.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="group bg-[#FAF8F5] rounded-3xl overflow-hidden border border-[#E7E4DC] hover:border-[#141413]/40 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={evt.coverImage}
                  alt={evt.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[#141413] text-xs font-bold shadow-xs">
                    {evt.category}
                  </span>
                  {evt.isPaid ? (
                    <span className="px-3 py-1 rounded-full bg-[#141413] text-[#A3E635] text-xs font-bold">
                      ₹{evt.priceInr}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] text-xs font-bold">
                      Free
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <h3 className="font-display text-xl font-bold text-[#141413] group-hover:text-[#6D28D9] transition-colors">
                    {evt.title}
                  </h3>
                  <div className="space-y-1.5 text-xs text-[#57534E] font-medium">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                      <span>{formatDate(evt.startTime)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                      <span className="truncate">
                        {evt.venueName} · {evt.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E7E4DC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                    <Users className="w-4 h-4 text-[#57534E]" />
                    <span>{evt.attendeeCount} attending</span>
                  </div>
                  <Link
                    to={`/events/${evt.id}`}
                    className="px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
                  >
                    Join Event
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
