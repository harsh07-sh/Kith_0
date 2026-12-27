import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, Calendar, MapPin, MessageCircle, ShieldAlert, Sparkles, UserPlus, X } from 'lucide-react';
import Avatar from '../common/Avatar';

export default function PersonDetailModal({
  person,
  open,
  onClose,
  onConnect,
  onMessage,
  onReport,
}) {
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);

  if (!person) return null;
  const conn = person.connection || { status: 'NONE' };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await onConnect(person, note);
      setNote('');
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="bg-white rounded-[2rem] border border-[#E7E4DC] max-w-lg w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar src={person.avatarUrl} name={person.name} size="xl" isOnline={person.isOnline} />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-extrabold text-[#141413]">
                      {person.name}
                    </h2>
                    {person.isEmailVerified && <BadgeCheck className="w-5 h-5 text-[#2563EB]" />}
                  </div>
                  <p className="text-sm text-[#57534E] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-4 h-4 text-[#6D28D9]" />
                    {person.neighborhood ? `${person.neighborhood}, ${person.city}` : person.city}
                    {person.age ? ` · ${person.age}` : ''}
                  </p>
                  {person.isPhoneVerified && (
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212] text-[11px] font-bold">
                      Phone & Email Verified
                    </span>
                  )}
                </div>
              </div>

              <button onClick={onClose} className="p-2 rounded-full hover:bg-[#F2EFE9]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">About</h4>
                <p className="text-sm text-[#141413] leading-relaxed">{person.bio}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
                  Interests & Shared Ground
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(person.interests || []).map((i) => {
                    const isShared = person.sharedInterests?.includes(i);
                    return (
                      <span
                        key={i}
                        className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${
                          isShared
                            ? 'bg-[#ECFCCB] text-[#3F6212] border border-[#A3E635]'
                            : 'bg-[#FAF8F5] text-[#57534E] border border-[#E7E4DC]'
                        }`}
                      >
                        {isShared && <Sparkles className="w-3 h-3" />}
                        {i}
                      </span>
                    );
                  })}
                </div>
              </div>

              {person.preferredActivities?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
                    Favorite Activities
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {person.preferredActivities.map((a) => (
                      <span
                        key={a}
                        className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-semibold"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] text-xs text-[#57534E] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Social vibe: <strong className="text-[#141413]">{person.socialPreference}</strong></span>
              </div>

              {conn.status === 'NONE' && (
                <form onSubmit={handleSendRequest} className="space-y-3 pt-2 border-t border-[#F2EFE9]">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E]">
                    Say hello with a friendly note (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={`Hey ${person.name.split(' ')[0]}, noticed we both love ${person.sharedInterests?.[0] || 'exploring the city'}!`}
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9]"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onReport?.(person);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Report / Block
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-[#A3E635]" />
                      {sending ? 'Sending...' : 'Send Connection Request'}
                    </button>
                  </div>
                </form>
              )}

              {conn.status === 'ACCEPTED' && (
                <div className="flex items-center justify-between pt-3 border-t border-[#F2EFE9]">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReport?.(person);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Report / Block
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onMessage(person);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#A3E635]" />
                    Open Chat
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
