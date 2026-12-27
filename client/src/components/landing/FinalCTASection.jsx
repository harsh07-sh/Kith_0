import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function FinalCTASection() {
  const { user } = useAuth();

  return (
    <section className="py-20 sm:py-28 bg-[#FAF8F5]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-[#141413] text-white p-10 sm:p-16 text-center shadow-2xl">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#6D28D9]/35 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#A3E635]/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-[#A3E635] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Find your people · Discover your world
            </span>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight">
              Life gets better when you experience it{' '}
              <span className="font-editorial font-normal text-[#A3E635] text-4xl sm:text-6xl">
                together.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-white/75 max-w-lg mx-auto leading-relaxed">
              Step outside your routine, meet friendly faces who share your passions, and turn ordinary weekends into stories worth telling.
            </p>

            <div className="pt-2">
              <Link
                to={user ? '/dashboard' : '/auth?mode=signup'}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#A3E635] text-[#141413] font-extrabold text-sm hover:bg-[#bef264] transition-all shadow-lg hover:-translate-y-0.5"
              >
                Start Meeting Your People
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
