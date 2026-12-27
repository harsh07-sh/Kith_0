import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flag, Ban, X } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const REASONS = [
  'Harassment or unwanted advances',
  'Misleading or unsafe meetup details',
  'Spam or commercial solicitation',
  'Fake profile or impersonation',
  'Other safety concern',
];

export default function ReportBlockModal({
  open,
  onClose,
  targetUser = null,
  targetEvent = null,
  onBlocked,
}) {
  const { showToast } = useToast();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(Boolean(targetUser));
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/safety/reports', {
        targetUserId: targetUser?.id || null,
        targetEventId: targetEvent?.id || null,
        reason,
        details,
      });

      if (alsoBlock && targetUser?.id) {
        await api.post('/safety/blocks', { blockedId: targetUser.id });
        onBlocked?.(targetUser.id);
      }

      showToast(
        alsoBlock && targetUser
          ? `${targetUser.name} has been reported and blocked.`
          : 'Report submitted to Trust & Safety.'
      );
      setDetails('');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="bg-white border border-[#E7E4DC] rounded-3xl max-w-md w-full p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Flag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-[#141413]">
                    Report {targetUser ? targetUser.name : targetEvent?.title}
                  </h3>
                  <p className="text-xs text-[#57534E]">Confidential Trust & Safety review</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#F2EFE9]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-1.5">
                  Reason
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E4DC] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9]"
                >
                  {REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-1.5">
                  Additional context (optional)
                </label>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Help our moderators understand what happened..."
                  className="w-full rounded-xl border border-[#E7E4DC] bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9]"
                />
              </div>

              {targetUser && (
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FAF8F5] border border-[#E7E4DC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alsoBlock}
                    onChange={(e) => setAlsoBlock(e.target.checked)}
                    className="rounded accent-[#6D28D9]"
                  />
                  <Ban className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="text-xs text-[#141413] font-medium">
                    Also block {targetUser.name} (hides profiles & prevents messaging)
                  </span>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full text-sm font-medium text-[#57534E] hover:bg-[#F2EFE9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-full text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
