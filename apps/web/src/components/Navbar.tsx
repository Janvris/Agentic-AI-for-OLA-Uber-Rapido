import { Link, useLocation } from 'react-router-dom';
import { Home, GitCompare, MapPin, Clock, Settings, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_LINKS = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/compare', icon: GitCompare, label: 'Compare' },
  { path: '/tracking/demo', icon: MapPin, label: 'Track' },
  { path: '/history', icon: Clock, label: 'History' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 border-b border-white/8 bg-[#0A0A0F]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group" id="nav-logo">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center shadow-lg group-hover:shadow-purple-500/30 transition-shadow">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-lg leading-none">RideBot</span>
            <span className="text-purple-400 text-lg font-bold"> AI</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path || (path !== '/' && location.pathname.startsWith(path.replace('/demo', '')));
            return (
              <Link
                key={path}
                to={path}
                id={`nav-${label.toLowerCase()}`}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-white/10 rounded-xl"
                  />
                )}
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </div>

        {/* Mock user avatar */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
            U
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0A0A0F]/95 backdrop-blur-xl border-t border-white/8 flex">
        {NAV_LINKS.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-medium transition-colors ${
                isActive ? 'text-purple-400' : 'text-white/40'
              }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
