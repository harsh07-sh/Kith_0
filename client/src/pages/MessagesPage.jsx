import { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Check,
  Image as ImageIcon,
  MessageCircle,
  Send,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import ReportBlockModal from '../components/safety/ReportBlockModal';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const { showToast } = useToast();
  const [params] = useSearchParams();

  const initialConvId = params.get('conversation');
  const initialTab = params.get('tab') === 'requests' ? 'requests' : 'chats';

  const [leftTab, setLeftTab] = useState(initialTab);
  const [conversations, setConversations] = useState([]);
  const [connections, setConnections] = useState({ accepted: [], incoming: [], outgoing: [] });
  const [activeConvId, setActiveConvId] = useState(initialConvId || null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);

  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);

  const loadSidebar = useCallback(async () => {
    try {
      const [convRes, connRes] = await Promise.all([
        api.get('/messages/conversations'),
        api.get('/connections'),
      ]);
      const list = convRes.conversations || [];
      setConversations(list);
      setConnections(connRes);
      if (!activeConvId && list.length > 0) {
        setActiveConvId(list[0].id);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [activeConvId, showToast]);

  useEffect(() => {
    loadSidebar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMessages = useCallback(async (convId) => {
    if (!convId) return;
    try {
      const res = await api.get(`/messages/conversations/${convId}/messages`);
      setMessages(res.messages || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!activeConvId) return;
    loadMessages(activeConvId);
    socket?.emit('conversation:join', activeConvId);
  }, [activeConvId, loadMessages, socket]);

  useEffect(() => {
    if (!socket) return;
    const onNewMsg = (msg) => {
      if (msg.conversationId === activeConvId) {
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      }
      setConversations((prev) =>
        prev.map((c) => (c.id === msg.conversationId ? { ...c, lastMessage: msg } : c))
      );
    };

    const onTyping = ({ conversationId, userId, userName, isTyping }) => {
      if (conversationId === activeConvId && userId !== user.id) {
        setTypingUser(isTyping ? userName : null);
      }
    };

    socket.on('message:new', onNewMsg);
    socket.on('typing:update', onTyping);
    return () => {
      socket.off('message:new', onNewMsg);
      socket.off('typing:update', onTyping);
    };
  }, [socket, activeConvId, user.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const activeConv = conversations.find((c) => c.id === activeConvId) || null;
  const otherDirectUser =
    activeConv?.type === 'DIRECT'
      ? activeConv.participants?.find((p) => p.id !== user.id)
      : null;

  const isParticipantOnline = (p) => {
    if (!p) return false;
    if (onlineUsers[p.id] !== undefined) return onlineUsers[p.id];
    return p.isOnline;
  };

  const handleTyping = (val) => {
    setDraft(val);
    if (!socket || !activeConvId) return;
    socket.emit('typing:start', { conversationId: activeConvId, userName: user.name.split(' ')[0] });
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: activeConvId });
    }, 1200);
  };

  const handleAttachPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadImage(file);
      setAttachmentUrl(res.url);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!activeConvId || (!draft.trim() && !attachmentUrl)) return;
    try {
      socket?.emit('typing:stop', { conversationId: activeConvId });
      await api.post(`/messages/conversations/${activeConvId}/messages`, {
        content: draft,
        attachmentUrl: attachmentUrl || null,
      });
      setDraft('');
      setAttachmentUrl('');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRequestAction = async (connId, action) => {
    try {
      const res = await api.patch(`/connections/${connId}`, { action });
      showToast(action === 'ACCEPT' ? 'Connection accepted! Chat ready.' : 'Request declined.');
      await loadSidebar();
      if (res.conversationId) {
        setLeftTab('chats');
        setActiveConvId(res.conversationId);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const sharedMedia = messages.filter((m) => m.attachmentUrl);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-[2rem] border border-[#E7E4DC] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[76vh]">
        {/* LEFT PANE: Conversations & Requests */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E7E4DC] flex flex-col bg-[#FAF8F5]">
          <div className="p-4 border-b border-[#E7E4DC] space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="font-display font-extrabold text-xl text-[#141413]">Messages</h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212]">
                Real-time
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#EFECE5]">
              <button
                type="button"
                onClick={() => setLeftTab('chats')}
                className={`py-1.5 rounded-full text-xs font-bold transition-colors ${
                  leftTab === 'chats' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
                }`}
              >
                Chats ({conversations.length})
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('requests')}
                className={`py-1.5 rounded-full text-xs font-bold transition-colors ${
                  leftTab === 'requests' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
                }`}
              >
                Requests ({connections.incoming.length})
              </button>
            </div>
          </div>

          {leftTab === 'chats' ? (
            <div className="flex-1 overflow-y-auto divide-y divide-[#EFECE5]">
              {conversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#57534E]">
                  Join an event or connect with someone to start chatting!
                </div>
              ) : (
                conversations.map((conv) => {
                  const active = conv.id === activeConvId;
                  const other =
                    conv.type === 'DIRECT'
                      ? conv.participants?.find((p) => p.id !== user.id)
                      : null;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setActiveConvId(conv.id)}
                      className={`w-full p-3.5 text-left flex items-center gap-3 transition-colors ${
                        active ? 'bg-white border-l-4 border-l-[#6D28D9]' : 'hover:bg-white/60'
                      }`}
                    >
                      <Avatar
                        src={conv.avatar}
                        name={conv.displayTitle || 'Chat'}
                        size="md"
                        isOnline={isParticipantOnline(other)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-[#141413] truncate">
                            {conv.displayTitle}
                          </p>
                          <span className="text-[10px] font-bold uppercase text-[#6D28D9] shrink-0">
                            {conv.type === 'DIRECT' ? 'DM' : conv.type}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#57534E] truncate mt-0.5">
                          {conv.lastMessage?.content || 'Say hello...'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {connections.incoming.length === 0 ? (
                <p className="text-xs text-[#57534E] text-center py-8">No pending connection requests.</p>
              ) : (
                connections.incoming.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-[#E7E4DC] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar src={req.user.avatarUrl} name={req.user.name} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-[#141413]">{req.user.name}</p>
                        <p className="text-[11px] text-[#57534E]">{req.user.city}</p>
                      </div>
                    </div>
                    {req.note && (
                      <p className="text-xs text-[#57534E] bg-[#FAF8F5] p-2.5 rounded-xl">
                        &ldquo;{req.note}&rdquo;
                      </p>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleRequestAction(req.id, 'ACCEPT')}
                        className="flex-1 py-1.5 rounded-full bg-[#141413] text-white text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#6D28D9]"
                      >
                        <Check className="w-3.5 h-3.5 text-[#A3E635]" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestAction(req.id, 'DECLINE')}
                        className="px-3 py-1.5 rounded-full border border-[#E7E4DC] text-xs font-bold text-[#57534E]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </aside>

        {/* CENTER PANE: Active Message Thread */}
        <main className="lg:col-span-6 flex flex-col bg-white max-h-[76vh]">
          {activeConv ? (
            <>
              <div className="px-5 py-4 border-b border-[#E7E4DC] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={activeConv.avatar}
                    name={activeConv.displayTitle || 'Chat'}
                    size="md"
                    isOnline={isParticipantOnline(otherDirectUser)}
                  />
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-base text-[#141413] truncate">
                      {activeConv.displayTitle}
                    </h2>
                    <p className="text-xs text-[#57534E]">
                      {typingUser ? (
                        <span className="text-[#6D28D9] font-semibold">{typingUser} is typing...</span>
                      ) : activeConv.type === 'DIRECT' ? (
                        isParticipantOnline(otherDirectUser) ? (
                          'Online now'
                        ) : (
                          'Offline'
                        )
                      ) : (
                        `${activeConv.participants?.length || 0} participants`
                      )}
                    </p>
                  </div>
                </div>

                {activeConv.eventId && (
                  <Link
                    to={`/events/${activeConv.eventId}`}
                    className="px-3.5 py-1.5 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold shrink-0"
                  >
                    View Event
                  </Link>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF8F5]/50">
                {messages.map((msg) => {
                  const isMine = msg.senderId === user.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMine && (
                        <Avatar src={msg.sender?.avatarUrl} name={msg.sender?.name} size="xs" />
                      )}
                      <div
                        className={`max-w-[76%] rounded-2xl px-4 py-2.5 shadow-2xs ${
                          isMine
                            ? 'bg-[#141413] text-white rounded-br-sm'
                            : 'bg-white border border-[#E7E4DC] text-[#141413] rounded-bl-sm'
                        }`}
                      >
                        {!isMine && activeConv.type !== 'DIRECT' && (
                          <p className="text-[11px] font-bold text-[#6D28D9] mb-0.5">
                            {msg.sender?.name}
                          </p>
                        )}
                        {msg.attachmentUrl && (
                          <img
                            src={msg.attachmentUrl}
                            alt="Shared attachment"
                            className="rounded-xl max-h-52 object-cover mb-2"
                          />
                        )}
                        {msg.content && <p className="text-sm leading-relaxed">{msg.content}</p>}
                        <p
                          className={`text-[10px] mt-1 text-right ${
                            isMine ? 'text-white/55' : 'text-[#57534E]'
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-[#E7E4DC] bg-white space-y-2">
                {attachmentUrl && (
                  <div className="relative inline-block">
                    <img src={attachmentUrl} alt="Preview" className="h-16 rounded-xl object-cover" />
                    <button
                      type="button"
                      onClick={() => setAttachmentUrl('')}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#141413] text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label className="p-2.5 rounded-full bg-[#FAF8F5] border border-[#E7E4DC] text-[#57534E] hover:text-[#141413] cursor-pointer">
                    <ImageIcon className="w-4 h-4" />
                    <input type="file" accept="image/*" onChange={handleAttachPhoto} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => handleTyping(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 rounded-full bg-[#FAF8F5] border border-[#E7E4DC] px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D28D9]"
                  />
                  <button
                    type="submit"
                    className="p-3 rounded-full bg-[#141413] text-white hover:bg-[#6D28D9] transition-colors"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4 text-[#A3E635]" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3">
              <MessageCircle className="w-10 h-10 text-[#6D28D9]" />
              <p className="font-display font-bold text-xl text-[#141413]">Select a conversation</p>
              <p className="text-sm text-[#57534E] max-w-xs">
                Message connections 1-to-1 or coordinate meetup plans in event and community chats.
              </p>
            </div>
          )}
        </main>

        {/* RIGHT PANE: Context & Shared Media */}
        <aside className="hidden lg:flex lg:col-span-3 border-l border-[#E7E4DC] bg-[#FAF8F5] p-5 flex-col justify-between">
          {activeConv ? (
            <div className="space-y-6">
              <div className="text-center space-y-2 pb-5 border-b border-[#E7E4DC]">
                <Avatar
                  src={activeConv.avatar}
                  name={activeConv.displayTitle || 'Chat'}
                  size="xl"
                  className="mx-auto"
                />
                <h3 className="font-display font-bold text-lg text-[#141413]">
                  {activeConv.displayTitle}
                </h3>
                <p className="text-xs text-[#57534E]">
                  {activeConv.type === 'DIRECT'
                    ? otherDirectUser?.city
                    : `${activeConv.participants?.length || 0} members in chat`}
                </p>
              </div>

              {activeConv.type !== 'DIRECT' && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Participants
                  </h4>
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {activeConv.participants?.map((p) => (
                      <div key={p.id} className="flex items-center gap-2">
                        <Avatar src={p.avatarUrl} name={p.name} size="xs" isOnline={isParticipantOnline(p)} />
                        <span className="text-xs font-semibold text-[#141413] truncate">{p.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                  Shared Photos ({sharedMedia.length})
                </h4>
                {sharedMedia.length === 0 ? (
                  <p className="text-xs text-[#57534E]">No shared photos yet.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {sharedMedia.slice(0, 6).map((m) => (
                      <img
                        key={m.id}
                        src={m.attachmentUrl}
                        alt="Shared"
                        className="w-full h-16 object-cover rounded-xl border border-[#E7E4DC]"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#57534E]">Conversation details appear here.</div>
          )}

          {otherDirectUser && (
            <button
              type="button"
              onClick={() => setReportTarget(otherDirectUser)}
              className="w-full py-2.5 rounded-full border border-rose-200 bg-rose-50 text-rose-600 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-rose-100"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Report or Block {otherDirectUser.name.split(' ')[0]}
            </button>
          )}
          {activeConv?.eventId && (
            <Link
              to={`/events/${activeConv.eventId}`}
              className="w-full py-2.5 rounded-full bg-white border border-[#E7E4DC] text-xs font-bold text-[#141413] flex items-center justify-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-[#6D28D9]" />
              Event Details
            </Link>
          )}
        </aside>
      </div>

      <ReportBlockModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetUser={reportTarget}
        onBlocked={loadSidebar}
      />
    </div>
  );
}
