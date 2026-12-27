import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CreditCard, ShieldCheck, X } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function PaymentModal({ open, onClose, event, onSuccess }) {
  const { showToast } = useToast();
  const [processing, setProcessing] = useState(false);

  if (!event) return null;

  const handleCheckout = async () => {
    setProcessing(true);
    try {
      const orderRes = await api.post('/payments/create-order', { eventId: event.id });

      if (orderRes.mode === 'razorpay' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: orderRes.keyId,
          amount: orderRes.order.amount,
          currency: 'INR',
          name: 'Kith Community',
          description: event.title,
          order_id: orderRes.order.id,
          handler: async (response) => {
            const verify = await api.post('/payments/verify', {
              mode: 'razorpay',
              ...response,
            });
            onSuccess(verify.paymentId);
          },
        });
        rzp.open();
        setProcessing(false);
        return;
      }

      // Demo simulation when Razorpay keys are not configured
      const verify = await api.post('/payments/verify', {
        mode: 'demo',
        razorpay_order_id: orderRes.order.id,
      });
      showToast('Demo payment confirmed! Completing RSVP...');
      onSuccess(verify.paymentId);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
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
            className="bg-white rounded-3xl border border-[#E7E4DC] max-w-md w-full p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-[#141413]">Confirm Event Pass</h3>
                  <p className="text-xs text-[#57534E]">Razorpay INR Checkout</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#F2EFE9]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] space-y-2">
              <p className="text-sm font-bold text-[#141413]">{event.title}</p>
              <p className="text-xs text-[#57534E]">{event.venueName} · {event.city}</p>
              <div className="pt-2 border-t border-[#E7E4DC] flex items-center justify-between text-sm font-extrabold">
                <span>Total Payable</span>
                <span className="text-[#6D28D9]">₹{event.priceInr}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#ECFCCB]/60 border border-[#A3E635]/60 flex gap-2.5 text-xs text-[#3F6212]">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                Running in Razorpay Test/Demo Simulation unless <code>RAZORPAY_KEY_ID</code> is set in server environment. No real card is charged.
              </p>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-xs font-bold text-[#57534E] hover:bg-[#F2EFE9]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={handleCheckout}
                className="px-6 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors disabled:opacity-50"
              >
                {processing ? 'Processing...' : `Pay ₹${event.priceInr} & RSVP`}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
