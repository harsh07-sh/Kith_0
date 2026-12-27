import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, ArrowUpRight } from 'lucide-react';

export default function CommunitiesSection({ communities = [] }) {
  return (
    <section className="py-20 sm:py-24 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Local Clubs & Micro-Communities
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
              Find your kind of{' '}
              <span className="font-editorial font-normal text-[#6D28D9] text-4xl sm:text-6xl">
                crowd.
              </span>
            </h2>
          </div>
          <Link
            to="/communities"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border border-[#E7E4DC] text-xs font-bold text-[#141413] hover:border-[#141413] transition-colors"
          >
            Browse all communities
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {communities.slice(0, 6).map((com, idx) => (
            <motion.div
              key={com.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="bg-white rounded-3xl overflow-hidden border border-[#E7E4DC] shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className="aspect-[16/9] relative overflow-hidden">
                <img
                  src={com.coverImage}
                  alt={com.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#141413] text-xs font-bold">
                  {com.category}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-xl font-bold text-[#141413]">{com.name}</h3>
                  </div>
                  <p className="text-sm text-[#57534E] line-clamp-2 leading-relaxed">
                    {com.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F2EFE9] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
                    <Users className="w-4 h-4 text-[#6D28D9]" />
                    <span>{com.memberCount.toLocaleString()} members · {com.city}</span>
                  </div>
                  <Link
                    to={`/communities/${com.id}`}
                    className="px-4 py-2 rounded-full bg-[#EDE9FE] text-[#6D28D9] hover:bg-[#6D28D9] hover:text-white text-xs font-bold transition-colors"
                  >
                    Join Community
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
