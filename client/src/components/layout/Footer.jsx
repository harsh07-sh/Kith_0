import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import SafetyGuidelinesModal from '../common/SafetyGuidelinesModal';

const LEGAL_COPY = {
  about: {
    title: 'About Kith',
    body: 'Kith was built around a simple belief: making genuine friends as an adult shouldn’t feel awkward, transactional, or trapped behind screens. We bring together curious people over real-life shared experiences—coffee walks, board games, indie concerts, sports, and neighborhood clubs.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'We never sell your personal data, and we never expose your exact home address publicly. You choose whether people see your city or general neighborhood, whether your online status is visible, and who can view your profile.',
  },
  terms: {
    title: 'Community Terms',
    body: 'Kith is strictly a platonic friendship, community, and real-life activity platform for adults 18+. Harassment, discrimination, spam, or unsafe meetup behavior results in immediate suspension.',
  },
  contact: {
    title: 'Contact Trust & Support',
    body: 'Need help with a meetup, host verification, or safety report? Reach our community team anytime at hello@kith.social or file an instant in-app report from any profile or event page.',
  },
};

export default function Footer() {
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [infoModal, setInfoModal] = useState(null);

  return (
    <>
      <footer className="bg-[#141413] text-[#FAF8F5] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#A3E635] text-[#141413] flex items-center justify-center font-display font-extrabold text-lg">
                  K
                </div>
                <span className="font-display font-extrabold text-2xl tracking-tight">KITH</span>
              </div>
              <p className="text-sm text-white/70 max-w-sm leading-relaxed">
                Find your people. Discover your world. Make memories together. Built for authentic friendships and real-life communities—never dating.
              </p>
              <button
                onClick={() => setSafetyOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#A3E635] transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Read Safe Meetup Guidelines
              </button>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white/45">Platform</h4>
                <ul className="space-y-2.5 text-white/75">
                  <li>
                    <Link to="/discover" className="hover:text-[#A3E635] transition-colors">
                      Discover
                    </Link>
                  </li>
                  <li>
                    <Link to="/communities" className="hover:text-[#A3E635] transition-colors">
                      Communities
                    </Link>
                  </li>
                  <li>
                    <Link to="/events" className="hover:text-[#A3E635] transition-colors">
                      Events
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white/45">Trust & Info</h4>
                <ul className="space-y-2.5 text-white/75">
                  <li>
                    <button onClick={() => setInfoModal('about')} className="hover:text-[#A3E635] transition-colors">
                      About
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setSafetyOpen(true)} className="hover:text-[#A3E635] transition-colors">
                      Safety Guidelines
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setInfoModal('contact')} className="hover:text-[#A3E635] transition-colors">
                      Contact
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white/45">Legal</h4>
                <ul className="space-y-2.5 text-white/75">
                  <li>
                    <button onClick={() => setInfoModal('privacy')} className="hover:text-[#A3E635] transition-colors">
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button onClick={() => setInfoModal('terms')} className="hover:text-[#A3E635] transition-colors">
                      Terms
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
            <p>© {new Date().getFullYear()} Kith Social Discovery. Friendship & Real-Life Experiences.</p>
            <p>Sample events, communities & testimonials marked as demo data.</p>
          </div>
        </div>
      </footer>

      <SafetyGuidelinesModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />

      {infoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white text-[#141413] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7E4DC]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg">{LEGAL_COPY[infoModal].title}</h3>
              <button onClick={() => setInfoModal(null)} className="p-1.5 rounded-full hover:bg-[#F2EFE9]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#57534E] leading-relaxed">{LEGAL_COPY[infoModal].body}</p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setInfoModal(null)}
                className="px-5 py-2 rounded-full bg-[#141413] text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
