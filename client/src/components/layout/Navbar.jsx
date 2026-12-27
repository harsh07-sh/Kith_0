import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CalendarPlus,
  Compass,
  Menu,
  MessageCircle,
  Shield,
  Sparkles,
  Users,
  X,
  LogOut,
  LayoutDashboard,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Avatar from '../common/Avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead } = useSocket();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  const isLanding = location.pathname === '/';

  const scrollToSection = (id) => {
    if (!isLanding) {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E7E4DC] shadow-[0_4px_24px_rgba(20,20,19,0.04)]'
          : 'bg-[#FAF8F5]/85 backdrop-blur-xs border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#141413] text-[#A3E635] flex items-center justify-center font-display font-extrabold text-lg tracking-tighter group-hover:bg-[#6D28D9] group-hover:text-white transition-colors">
            K
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-extrabold text-xl tracking-tight text-[#141413]">
              KITH
            </span>
            <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212]">
              Real Life
            </span>
          </div>
        </Link>

        {/* Center Navigation */}
        {!user ? (
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#57534E]">
            <Link to="/discover" className="hover:text-[#141413] transition-colors">
              Discover
            </Link>
            <Link to="/events" className="hover:text-[#141413] transition-colors">
              Explore Events
            </Link>
            <Link to="/communities" className="hover:text-[#141413] transition-colors">
              Communities
            </Link>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              How It Works
            </button>
          </nav>
        ) : (
          <nav className="hidden lg:flex items-center gap-1.5 bg-[#F2EFE9] p-1 rounded-full border border-[#E7E4DC]">
            {[
              { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
              { to: '/discover', label: 'People', icon: UserCheck },
              { to: '/events', label: 'Events', icon: Compass },
              { to: '/communities', label: 'Communities', icon: Users },
              { to: '/messages', label: 'Messages', icon: MessageCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#141413] text-white shadow-xs'
                        : 'text-[#57534E] hover:text-[#141413]'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {!user ? (
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/auth?mode=login"
                className="px-4 py-2 rounded-full text-sm font-semibold text-[#141413] hover:bg-[#F2EFE9] transition-colors"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=signup"
                className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[#141413] text-white hover:bg-[#6D28D9] transition-all shadow-sm flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-[#A3E635]" />
                Join the Community
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/create-event"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#A3E635] text-[#141413] hover:bg-[#bef264] transition-colors border border-[#84cc16]/30"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Host Meetup
              </Link>

              {user.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#6D28D9] hover:bg-[#DDD6FE]"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Moderation
                </Link>
              )}

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2.5 rounded-full bg-white border border-[#E7E4DC] hover:border-[#141413] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4 text-[#141413]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#6D28D9] text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E7E4DC] shadow-xl p-3 z-50"
                    >
                      <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#F2EFE9]">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-xs font-semibold text-[#6D28D9] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#F2EFE9]">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-[#57534E] py-6 text-center">
                            You’re all caught up!
                          </p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <Link
                              key={n.id}
                              to={n.link || '/dashboard'}
                              className={`block px-2.5 py-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors ${
                                !n.isRead ? 'bg-[#EDE9FE]/30' : ''
                              }`}
                            >
                              <p className="text-xs font-semibold text-[#141413]">{n.title}</p>
                              <p className="text-[11px] text-[#57534E] mt-0.5">{n.body}</p>
                            </Link>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/profile"
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white border border-[#E7E4DC] hover:border-[#141413] transition-colors"
              >
                <Avatar src={user.avatarUrl} name={user.name} size="xs" isOnline={user.showOnlineStatus} />
                <span className="hidden sm:inline text-xs font-semibold text-[#141413] max-w-[90px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              </Link>

              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                className="hidden sm:flex p-2 rounded-full text-[#57534E] hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl bg-white border border-[#E7E4DC]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#FAF8F5] border-b border-[#E7E4DC] px-4 pb-5 pt-2 space-y-2 overflow-hidden"
          >
            {!user ? (
              <>
                <Link to="/discover" className="block px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Discover People
                </Link>
                <Link to="/events" className="block px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Explore Events
                </Link>
                <Link to="/communities" className="block px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Communities
                </Link>
                <button
                  onClick={() => scrollToSection('how-it-works')}
                  className="block w-full text-left px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]"
                >
                  How It Works
                </button>
                <div className="pt-2 flex gap-2">
                  <Link
                    to="/auth?mode=login"
                    className="flex-1 text-center py-2.5 rounded-full border border-[#141413] text-sm font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/auth?mode=signup"
                    className="flex-1 text-center py-2.5 rounded-full bg-[#141413] text-white text-sm font-semibold"
                  >
                    Join Community
                  </Link>
                </div>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="block px-3 py-2 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Dashboard
                </Link>
                <Link to="/discover" className="block px-3 py-2 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Discover People
                </Link>
                <Link to="/events" className="block px-3 py-2 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Explore Events
                </Link>
                <Link to="/communities" className="block px-3 py-2 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Communities
                </Link>
                <Link to="/messages" className="block px-3 py-2 rounded-xl font-semibold text-sm hover:bg-[#F2EFE9]">
                  Messages
                </Link>
                <Link to="/create-event" className="block px-3 py-2 rounded-xl font-semibold text-sm bg-[#ECFCCB] text-[#3F6212]">
                  + Host a Meetup
                </Link>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="block px-3 py-2 rounded-xl font-semibold text-sm text-[#6D28D9]">
                    Admin Moderation
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl font-semibold text-sm text-rose-600"
                >
                  Sign Out
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
