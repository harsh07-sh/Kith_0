import { motion } from 'framer-motion';
import { Compass, Sparkles, Users } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Discover your people.',
    desc: 'Find individuals and communities based on shared interests.',
    icon: Users,
    accent: 'bg-[#EDE9FE] text-[#6D28D9]',
    pill: 'Interest-first matching',
  },
  {
    num: '02',
    title: 'Find something to do.',
    desc: 'Explore events, activities, and meetups around you.',
    icon: Compass,
    accent: 'bg-[#DBEAFE] text-[#2563EB]',
    pill: 'Local & curated',
  },
  {
    num: '03',
    title: 'Make it happen.',
    desc: 'Join a group, meet in person, and build friendships.',
    icon: Sparkles,
    accent: 'bg-[#ECFCCB] text-[#3F6212]',
    pill: 'Real-world memories',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
            From shared curiosity to{' '}
            <span className="font-editorial font-normal text-[#6D28D9] text-4xl sm:text-6xl">
              Saturday plans.
            </span>
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Connecting desktop horizontal timeline line */}
          <div className="hidden md:block absolute top-14 left-12 right-12 h-px bg-[#E7E4DC] z-0" />

          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: index * 0.12 }}
                className="relative z-10 bg-white rounded-3xl p-7 border border-[#E7E4DC] shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-display text-4xl font-extrabold text-[#141413]/20">
                      {step.num}
                    </span>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${step.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#141413] mb-3">
                    {step.num} — {step.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">{step.desc}</p>
                </div>

                <div className="mt-8 pt-4 border-t border-[#F2EFE9]">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#141413]">
                    {step.pill}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
