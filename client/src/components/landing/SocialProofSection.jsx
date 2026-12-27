import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { SAMPLE_TESTIMONIALS } from '../../data/interests';

const STATS = [
  { value: '18,400+', label: 'Real-life connections formed (Demo)', accent: 'text-[#6D28D9]' },
  { value: '420+', label: 'Monthly hosted meetups (Demo)', accent: 'text-[#2563EB]' },
  { value: '94%', label: 'Attendees came solo first time (Demo)', accent: 'text-[#3F6212]' },
];

export default function SocialProofSection() {
  return (
    <section className="py-20 sm:py-24 bg-white border-t border-[#E7E4DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header + Demo Badge */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFE9] text-[#57534E] text-[11px] font-bold uppercase tracking-wider">
              Demo Content · Sample Community Stories & Metrics
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
              Real mornings, real tables, real friends.
            </h2>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="rounded-3xl bg-[#FAF8F5] border border-[#E7E4DC] p-7"
            >
              <p className={`font-display text-4xl sm:text-5xl font-extrabold ${s.accent}`}>
                {s.value}
              </p>
              <p className="text-sm font-medium text-[#57534E] mt-2">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Real-life Meetup Photographs Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { src: '/images/hero-photowalk.jpg', caption: 'Golden Hour Photo Walk' },
            { src: '/images/hero-cafe.jpg', caption: 'Indiranagar Tabletop Table' },
            { src: '/images/hero-concert.jpg', caption: 'Rooftop Acoustic Night' },
            { src: '/images/hero-adventure.jpg', caption: 'Weekend Ridge Trek' },
          ].map((photo, idx) => (
            <motion.div
              key={photo.caption}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="group relative rounded-3xl overflow-hidden aspect-[4/3] border border-[#E7E4DC]"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end p-4">
                <p className="text-xs font-semibold text-white">{photo.caption}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Sample Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="rounded-3xl bg-[#FAF8F5] border border-[#E7E4DC] p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Quote className="w-6 h-6 text-[#6D28D9]" />
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-[#E7E4DC] text-[#57534E]">
                    {t.tag}
                  </span>
                </div>
                <p className="text-sm text-[#141413] leading-relaxed font-medium">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-[#E7E4DC]">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border border-[#E7E4DC]"
                />
                <div>
                  <p className="text-sm font-bold text-[#141413]">{t.name}</p>
                  <p className="text-xs text-[#57534E]">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
