import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowUpRight } from 'lucide-react';
import { INTEREST_CATEGORIES } from '../../data/interests';

export default function InterestDiscoverySection() {
  const [selected, setSelected] = useState(['Photography', 'Music', 'Food Exploration']);

  const toggleInterest = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const primarySelection = selected[0] || 'Photography';

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-[#E7E4DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
              Curated Around What You Love
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
              Your interests are your{' '}
              <span className="font-editorial font-normal text-[#2563EB] text-4xl sm:text-6xl">
                introduction.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#57534E]">
              Tap the things you actually look forward to on weekends. No awkward icebreakers—just instant common ground.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-bold px-3.5 py-2 rounded-full bg-[#F2EFE9] text-[#141413]">
              {selected.length} selected
            </span>
            <Link
              to={`/events?category=${encodeURIComponent(primarySelection)}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
            >
              Explore {primarySelection}
              <ArrowUpRight className="w-4 h-4 text-[#A3E635]" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {INTEREST_CATEGORIES.map((item, idx) => {
            const isSelected = selected.includes(item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => toggleInterest(item.id)}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.03 }}
                whileHover={{ y: -4 }}
                className={`group relative text-left rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-[#141413] ring-2 ring-[#141413] shadow-lg'
                    : 'border-[#E7E4DC] hover:border-[#141413]/40 shadow-xs'
                }`}
                style={{ backgroundColor: item.color }}
              >
                <div className="aspect-[16/10] w-full overflow-hidden relative">
                  <img
                    src={item.image}
                    alt={item.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <div
                    className={`absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#A3E635] text-[#141413] scale-100'
                        : 'bg-white/90 text-[#141413] opacity-75 group-hover:opacity-100'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#141413]">
                    {item.label}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-0.5 line-clamp-1">{item.tagline}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
