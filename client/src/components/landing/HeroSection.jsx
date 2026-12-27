import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Camera, Coffee, Compass, Music2, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function HeroSection() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] bg-paper-dots pt-10 pb-20 sm:pt-14 sm:pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E4DC] shadow-xs text-xs font-semibold text-[#141413]">
              <span className="w-2 h-2 rounded-full bg-[#A3E635] ring-2 ring-[#A3E635]/40" />
              Friendship & Real-Life Community · Not a dating app
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[64px] font-extrabold text-[#141413] leading-[1.02] tracking-tight">
              Your people are out there.
              <br />
              <span className="font-editorial font-normal text-[#6D28D9] text-5xl sm:text-6xl xl:text-[74px]">
                Go find them.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#57534E] max-w-xl leading-relaxed">
              Meet people who get you. Discover experiences you&apos;ll love. Turn shared interests into real-life connections.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={user ? '/discover' : '/auth?mode=signup'}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#141413] text-white text-sm font-bold hover:bg-[#6D28D9] transition-all shadow-md hover:-translate-y-0.5"
              >
                Find Your People
                <ArrowRight className="w-4 h-4 text-[#A3E635]" />
              </Link>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#141413] border border-[#141413]/20 text-sm font-bold hover:border-[#141413] hover:bg-[#F2EFE9] transition-all"
              >
                Explore Events
              </Link>
            </div>

            {/* Philosophy Strip */}
            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-semibold text-[#57534E]">
              <div className="flex -space-x-2.5">
                {[
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
                  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80',
                  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
                ].map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="Community member"
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FAF8F5]"
                  />
                ))}
              </div>
              <p className="leading-snug">
                <span className="text-[#141413] font-bold">Find your people.</span> Discover your world. Make memories together.
              </p>
            </div>
          </motion.div>

          {/* Right Rich Collage + Floating Interactive Cards */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
              {/* Large Left Photo: Photowalk */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1 }}
                className="col-span-7 relative rounded-3xl overflow-hidden border border-[#E7E4DC] shadow-lg aspect-[4/5]"
              >
                <img
                  src="/images/hero-photowalk.jpg"
                  alt="Friends on a golden hour photography walk"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </motion.div>

              {/* Right Stacked Photos: Cafe + Concert */}
              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.2 }}
                  className="relative rounded-3xl overflow-hidden border border-[#E7E4DC] shadow-md flex-1 min-h-[160px]"
                >
                  <img
                    src="/images/hero-cafe.jpg"
                    alt="Weekend cafe board game meetup"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.3 }}
                  className="relative rounded-3xl overflow-hidden border border-[#E7E4DC] shadow-md flex-1 min-h-[160px]"
                >
                  <img
                    src="/images/hero-concert.jpg"
                    alt="Friends at an indie concert evening"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </div>
            </div>

            {/* Floating Card 1: Photography Nearby */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.03 }}
              className="hidden sm:flex items-center gap-3 absolute -top-4 -left-4 bg-white rounded-2xl px-4 py-3 border border-[#E7E4DC] shadow-lg max-w-[260px]"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#141413]">12 people interested in photography nearby</p>
                <p className="text-[11px] text-[#57534E]">Golden hour walk · Sat 5 PM</p>
              </div>
            </motion.div>

            {/* Floating Card 2: Weekend Cafe Meetup */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.03 }}
              className="hidden sm:flex items-center gap-2.5 absolute top-8 -right-3 bg-[#A3E635] text-[#141413] rounded-2xl px-3.5 py-2.5 shadow-lg border border-[#84cc16]/40"
            >
              <Coffee className="w-4 h-4 shrink-0" />
              <span className="text-xs font-extrabold">Weekend cafe meetup</span>
            </motion.div>

            {/* Floating Card 3: 4 people going to the same concert */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.03 }}
              className="hidden sm:flex items-center gap-3 absolute bottom-16 -left-6 bg-[#141413] text-white rounded-2xl px-4 py-3 shadow-xl"
            >
              <div className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
                <Music2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold">4 people going to the same concert</p>
                <p className="text-[11px] text-white/65">Pre-show chai at 6:45 PM</p>
              </div>
            </motion.div>

            {/* Floating Card 4: New Community Weekend Explorers */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.03 }}
              className="mt-3 sm:mt-0 sm:absolute -bottom-5 right-3 bg-white rounded-2xl px-4 py-3 border border-[#E7E4DC] shadow-lg flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#6D28D9]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D28D9]">
                    New Community
                  </span>
                </div>
                <p className="text-xs font-bold text-[#141413]">Weekend Explorers · 1.4k members</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
