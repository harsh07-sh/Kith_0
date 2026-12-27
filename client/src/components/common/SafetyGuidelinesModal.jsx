import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, MapPin, Users, Flag, Lock, X } from 'lucide-react';

const GUIDELINES = [
  {
    icon: MapPin,
    title: 'Meet in public, well-lit spaces',
    desc: 'Every Kith event starts at an accessible public cafe, park, gallery, or venue. Never host or attend first meetups at private residences.',
  },
  {
    icon: Lock,
    title: 'Your home address stays private',
    desc: 'Kith only shows your city or general neighborhood—never your exact coordinates or street address. You control visibility in Safety Settings.',
  },
  {
    icon: Users,
    title: 'Friendships first, zero pressure',
    desc: 'Kith is strictly a friendship and real-life activity community, not a dating platform. Unwanted romantic advances or harassment lead to immediate removal.',
  },
  {
    icon: Flag,
    title: 'One-tap report, block & moderation',
    desc: 'If someone makes you uncomfortable or an event seems misleading, report or block instantly. Our Trust & Safety moderators review every ticket.',
  },
];

export default function SafetyGuidelinesModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="bg-[#FAF8F5] border border-[#E7E4DC] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#141413]">Kith Safe Meetup Guidelines</h3>
                  <p className="text-sm text-[#57534E]">Real-world connection built on trust and respect</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[#F2EFE9] text-[#57534E] transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {GUIDELINES.map((g) => {
                const Icon = g.icon;
                return (
                  <div
                    key={g.title}
                    className="flex gap-3.5 p-4 rounded-2xl bg-white border border-[#E7E4DC]"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-[#141413]">{g.title}</h4>
                      <p className="text-sm text-[#57534E] mt-1 leading-relaxed">{g.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-[#141413] text-white text-sm font-semibold hover:bg-[#6D28D9] transition-colors"
              >
                Got it, stay safe
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
