import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Camera, MessageCircle, Send, Users } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import EventCard from '../components/events/EventCard';

export default function CommunityDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [tab, setTab] = useState('feed'); // 'feed' | 'events' | 'members'
  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState('');
  const [posting, setPosting] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      const res = await api.get(`/communities/${id}`);
      setCommunity(res.community);
      setPosts(res.posts || []);
      setEvents(res.events || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [id, showToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleJoinToggle = async () => {
    if (!user) return navigate(`/auth?mode=login&next=/communities/${id}`);
    try {
      if (community.isMember) {
        await api.delete(`/communities/${community.id}/leave`);
        showToast(`Left ${community.name}`);
      } else {
        await api.post(`/communities/${community.id}/join`);
        showToast(`Welcome to ${community.name}!`);
      }
      loadDetail();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadImage(file);
      setPostImage(res.url);
      showToast('Photo attached!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!postText.trim()) return;
    setPosting(true);
    try {
      const res = await api.post(`/communities/${community.id}/posts`, {
        content: postText,
        imageUrl: postImage || null,
      });
      setPosts((prev) => [res.post, ...prev]);
      setPostText('');
      setPostImage('');
      showToast('Update posted to community!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPosting(false);
    }
  };

  if (!community) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[#57534E]">Loading community...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/communities"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57534E] hover:text-[#141413]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Communities
      </Link>

      {/* Banner */}
      <div className="bg-white rounded-[2rem] overflow-hidden border border-[#E7E4DC] shadow-xs">
        <div className="h-52 sm:h-64 relative">
          <img src={community.coverImage} alt={community.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-[#A3E635] text-[#141413] text-xs font-extrabold">
                {community.category} · {community.city}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">{community.name}</h1>
              <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-2xl">{community.description}</p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              {community.isMember && community.conversationId && (
                <Link
                  to={`/messages?conversation=${community.conversationId}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#141413] text-xs font-bold hover:bg-[#F2EFE9]"
                >
                  <MessageCircle className="w-4 h-4 text-[#6D28D9]" />
                  Group Chat
                </Link>
              )}
              <button
                type="button"
                onClick={handleJoinToggle}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-colors ${
                  community.isMember
                    ? 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
                    : 'bg-[#A3E635] text-[#141413] hover:bg-[#bef264]'
                }`}
              >
                {community.isMember ? 'Joined ✓' : 'Join Community'}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3 border-t border-[#F2EFE9] flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2">
            {[
              { id: 'feed', label: `Updates & Photos (${posts.length})` },
              { id: 'events', label: `Group Meetups (${events.length})` },
              { id: 'members', label: `Members (${community.memberCount.toLocaleString()})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  tab === t.id ? 'bg-[#141413] text-white' : 'text-[#57534E] hover:bg-[#FAF8F5]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {community.isMember && (
            <Link
              to="/create-event"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6D28D9] hover:underline"
            >
              <Calendar className="w-3.5 h-3.5" />
              + Organize Group Meetup
            </Link>
          )}
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-5">
            {community.isMember && (
              <form
                onSubmit={handlePost}
                className="bg-white rounded-3xl border border-[#E7E4DC] p-5 space-y-3"
              >
                <textarea
                  rows={3}
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder={`Share an update, meetup recap, or photo with ${community.name}...`}
                  className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                />
                {postImage && (
                  <img src={postImage} alt="Attachment" className="h-36 rounded-2xl object-cover" />
                )}
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F2EFE9] text-xs font-bold cursor-pointer hover:bg-[#E7E4DC]">
                    <Camera className="w-3.5 h-3.5" />
                    Attach Photo
                    <input type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
                  </label>
                  <button
                    type="submit"
                    disabled={posting}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9]"
                  >
                    <Send className="w-3.5 h-3.5 text-[#A3E635]" />
                    {posting ? 'Posting...' : 'Post Update'}
                  </button>
                </div>
              </form>
            )}

            {posts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E7E4DC] p-10 text-center text-sm text-[#57534E]">
                No posts yet. Join the community to share the first update!
              </div>
            ) : (
              posts.map((p) => (
                <article key={p.id} className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={p.author?.avatarUrl} name={p.author?.name} size="md" />
                    <div>
                      <p className="text-sm font-bold text-[#141413]">{p.author?.name}</p>
                      <p className="text-[11px] text-[#57534E]">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#141413] leading-relaxed">{p.content}</p>
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt="Community experience"
                      className="w-full max-h-80 object-cover rounded-2xl border border-[#E7E4DC]"
                    />
                  )}
                </article>
              ))
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-[#E7E4DC] p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#141413]">Active Members</h3>
              <div className="space-y-2.5">
                {(community.members || []).slice(0, 6).map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar src={m.avatarUrl} name={m.name} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#141413] truncate">{m.name}</p>
                        <p className="text-[11px] text-[#57534E]">{m.city}</p>
                      </div>
                    </div>
                    {m.communityRole === 'ADMIN' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-[10px] font-bold">
                        Host
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.length === 0 ? (
            <div className="col-span-full bg-white rounded-3xl border border-[#E7E4DC] p-10 text-center text-sm text-[#57534E]">
              No upcoming meetups linked to this community yet.
            </div>
          ) : (
            events.map((evt) => <EventCard key={evt.id} event={evt} />)
          )}
        </div>
      )}

      {tab === 'members' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(community.members || []).map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-3xl border border-[#E7E4DC] p-4 flex items-center gap-3.5"
            >
              <Avatar src={m.avatarUrl} name={m.name} size="md" />
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#141413] truncate">{m.name}</p>
                <p className="text-xs text-[#57534E] flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {m.city} · {m.communityRole}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
