import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, Flag, Shield, UserX, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminModerationPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadModeration = useCallback(async () => {
    try {
      const res = await api.get('/safety/admin/reports');
      setReports(res.reports || []);
      setStats(res.stats || null);
      setUsers(res.users || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadModeration();
  }, [loadModeration]);

  const handleReportAction = async (id, payload) => {
    try {
      await api.patch(`/safety/admin/reports/${id}`, payload);
      showToast('Moderation action applied.');
      loadModeration();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleSuspend = async (u) => {
    try {
      await api.patch(`/safety/admin/users/${u.id}/suspend`, { isSuspended: !u.isSuspended });
      showToast(u.isSuspended ? `Reinstated ${u.name}` : `Suspended ${u.name}`);
      loadModeration();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-[#57534E]">Loading Trust & Safety console...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#141413]">
            Trust & Safety Moderation
          </h1>
          <p className="text-sm text-[#57534E]">
            Review reported events, member safety tickets, and account statuses.
          </p>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Members', value: stats.totalUsers },
            { label: 'Active Events', value: stats.activeEvents },
            { label: 'Flagged Events', value: stats.flaggedEvents },
            { label: 'Open Reports', value: stats.openReports },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-3xl border border-[#E7E4DC] p-5">
              <p className="font-display text-3xl font-extrabold text-[#141413]">{item.value}</p>
              <p className="text-xs font-bold text-[#57534E] mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Reports Queue */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#141413]">Moderation Queue</h2>
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-3xl border border-[#E7E4DC] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      r.status === 'OPEN'
                        ? 'bg-amber-100 text-amber-800'
                        : r.status === 'ACTION_TAKEN'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-[#ECFCCB] text-[#3F6212]'
                    }`}
                  >
                    {r.status}
                  </span>
                  <span className="text-xs font-bold text-[#141413] flex items-center gap-1">
                    <Flag className="w-3.5 h-3.5 text-rose-500" />
                    {r.reason}
                  </span>
                </div>
                <p className="text-xs text-[#57534E]">
                  Reported by <strong>{r.reporter?.name}</strong> · Target:{' '}
                  <strong>{r.targetUser?.name || r.targetEvent?.title || 'Unknown'}</strong>
                </p>
                {r.details && <p className="text-sm text-[#141413]">{r.details}</p>}
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {r.targetEventId && (
                  <button
                    type="button"
                    onClick={() => handleReportAction(r.id, { action: 'FLAG_EVENT' })}
                    className="px-3.5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                  >
                    Flag Event
                  </button>
                )}
                {r.targetUserId && (
                  <button
                    type="button"
                    onClick={() => handleReportAction(r.id, { action: 'SUSPEND_USER' })}
                    className="px-3.5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                  >
                    Suspend User
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleReportAction(r.id, { status: 'REVIEWED' })}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#ECFCCB] text-[#3F6212] text-xs font-bold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Reviewed
                </button>
                <button
                  type="button"
                  onClick={() => handleReportAction(r.id, { status: 'DISMISSED' })}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-[#E7E4DC] text-xs font-bold text-[#57534E]"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Member Directory Moderation */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#141413]">Member Accounts</h2>
        <div className="bg-white rounded-3xl border border-[#E7E4DC] divide-y divide-[#F2EFE9]">
          {users
            .filter((u) => u.role !== 'ADMIN')
            .map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#141413]">
                    {u.name}{' '}
                    {u.isSuspended && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px]">
                        Suspended
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {u.city} · {(u.interests || []).slice(0, 3).join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSuspend(u)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold ${
                    u.isSuspended
                      ? 'bg-[#ECFCCB] text-[#3F6212]'
                      : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                  }`}
                >
                  <UserX className="w-3.5 h-3.5" />
                  {u.isSuspended ? 'Reinstate' : 'Suspend'}
                </button>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
