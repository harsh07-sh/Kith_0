import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import PaymentModal from '../components/events/PaymentModal';
import ReportBlockModal from '../components/safety/ReportBlockModal';

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const loadEvent = useCallback(async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.event);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const completeJoin = async (paymentId = null) => {
    setBusy(true);
    try {
      const res = await api.post(`/events/${event.id}/join`, {
        paymentVerified: Boolean(paymentId),
        paymentId,
      });
      setEvent(res.event);
      setPayOpen(false);
      showToast('RSVP confirmed! You have been added to the event group chat.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinClick = () => {
    if (!user) {
      navigate(`/auth?mode=login&next=/events/${id}`);
      return;
    }
    if (event.isPaid) {
      setPayOpen(true);
    } else {
      completeJoin();
    }
  };

  const handleLeave = async () => {
    setBusy(true);
    try {
      const res = await api.delete(`/events/${event.id}/leave`);
      setEvent(res.event);
      showToast('You left this event.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[#57534E]">Loading event...</div>;
  }

  if (!event) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center space-y-3">
        <p className="font-display text-2xl font-bold">Event not found</p>
        <Link to="/events" className="text-sm font-bold text-[#6D28D9] underline">
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57534E] hover:text-[#141413]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all events
      </Link>

      {/* Cover Hero */}
      <div className="relative rounded-[2rem] overflow-hidden border border-[#E7E4DC] bg-white shadow-sm">
        <div className="aspect-[21/9] max-h-[380px] w-full overflow-hidden relative">
          <img src={event.coverImage} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white text-[#141413] text-xs font-bold">
                {event.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#A3E635] text-[#141413] text-xs font-extrabold">
                {event.isPaid ? `₹${event.priceInr} Pass` : 'Free Meetup'}
              </span>
              {event.community && (
                <Link
                  to={`/communities/${event.community.id}`}
                  className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-xs font-semibold hover:bg-white/30"
                >
                  Hosted with {event.community.name}
                </Link>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold">{event.title}</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#141413]">About this meetup</h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Participants Shared Interests */}
          {event.topSharedInterests?.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Participants&apos; Shared Interests
              </h3>
              <div className="flex flex-wrap gap-2">
                {event.topSharedInterests.map((item) => (
                  <span
                    key={item.name}
                    className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E4DC] text-xs font-semibold text-[#141413]"
                  >
                    {item.name} · <span className="text-[#6D28D9]">{item.count} people</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Attendees */}
          <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#141413]">
                Who&apos;s going ({event.attendeeCount}/{event.maxParticipants})
              </h3>
              <span className="text-xs font-bold text-[#3F6212] bg-[#ECFCCB] px-3 py-1 rounded-full">
                {event.spotsLeft} spots left
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(event.attendees || []).map((person) => (
                <div
                  key={person.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC]"
                >
                  <Avatar src={person.avatarUrl} name={person.name} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#141413] truncate flex items-center gap-1">
                      {person.name}
                      {person.isEmailVerified && <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB]" />}
                    </p>
                    <p className="text-xs text-[#57534E] truncate">
                      {(person.interests || []).slice(0, 2).join(' · ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sticky RSVP Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-5 sticky top-24">
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[#6D28D9] mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-[#141413]">
                    {new Date(event.startTime).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {new Date(event.startTime).toLocaleTimeString('en-IN', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-[#141413]">{event.venueName}</p>
                  <p className="text-xs text-[#57534E]">
                    {event.neighborhood}, {event.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="w-4 h-4 text-[#3F6212] mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-[#141413]">
                    {event.attendeeCount} attending · {event.spotsLeft} spots open
                  </p>
                  <p className="text-xs text-[#57534E]">Public venue · Safe meetup verified</p>
                </div>
              </div>
            </div>

            {/* Host Card */}
            {event.host && (
              <div className="pt-4 border-t border-[#F2EFE9] flex items-center gap-3">
                <Avatar src={event.host.avatarUrl} name={event.host.name} size="md" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">Hosted by</p>
                  <p className="text-sm font-bold text-[#141413]">{event.host.name}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              {event.isJoined ? (
                <>
                  <div className="w-full py-3 rounded-full bg-[#ECFCCB] text-[#3F6212] text-xs font-extrabold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    You&apos;re Going!
                  </div>
                  {event.conversationId && (
                    <Link
                      to={`/messages?conversation=${event.conversationId}`}
                      className="w-full py-3 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4 text-[#A3E635]" />
                      Open Event Group Chat
                    </Link>
                  )}
                  {user?.id !== event.hostId && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleLeave}
                      className="w-full py-2.5 rounded-full border border-[#E7E4DC] text-xs font-bold text-[#57534E] hover:text-rose-600"
                    >
                      Cancel RSVP
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  disabled={busy || event.spotsLeft === 0}
                  onClick={handleJoinClick}
                  className="w-full py-3.5 rounded-full bg-[#141413] text-white text-sm font-bold hover:bg-[#6D28D9] transition-colors disabled:opacity-50"
                >
                  {event.spotsLeft === 0
                    ? 'Event Full'
                    : event.isPaid
                    ? `Book Spot · ₹${event.priceInr}`
                    : 'Join Event (Free RSVP)'}
                </button>
              )}
            </div>

            <div className="pt-3 border-t border-[#F2EFE9] flex items-center justify-between text-xs text-[#57534E]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3F6212]" />
                Public Venue Only
              </span>
              {user && (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 text-rose-600 font-semibold hover:underline"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Report Event
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        event={event}
        onSuccess={(paymentId) => completeJoin(paymentId)}
      />

      <ReportBlockModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetEvent={event}
      />
    </div>
  );
}
