import { NavLink, Outlet } from 'react-router-dom';
import { Home, Users, BookOpen, Wallet, Menu, X, Sparkles } from 'lucide-react';
import { useState } from 'react';

const ANIMALS = [
  { emoji: '🐑', top: '10%',  left: '15%', delay: '0s',   size: 'text-3xl', anim: 'animate-float'  },
  { emoji: '🕊️', top: '28%',  left: '10%', delay: '1.5s', size: 'text-2xl', anim: 'animate-float2' },
  { emoji: '🐟', top: '48%',  left: '20%', delay: '0.8s', size: 'text-2xl', anim: 'animate-float'  },
  { emoji: '🦁', top: '68%',  left: '8%',  delay: '2s',   size: 'text-3xl', anim: 'animate-float2' },
  { emoji: '⭐', top: '82%',  left: '18%', delay: '0.4s', size: 'text-xl',  anim: 'animate-wiggle' },
  { emoji: '🌟', top: '20%',  left: '78%', delay: '1s',   size: 'text-lg',  anim: 'animate-wiggle' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/',          label: 'Inicio',   icon: Home,     emoji: '🏠' },
    { to: '/maestros',  label: 'Maestros', icon: Users,    emoji: '👩‍🏫' },
    { to: '/grupos',    label: 'Grupos',   icon: BookOpen, emoji: '📚' },
    { to: '/ofrendas',  label: 'Ofrendas', icon: Wallet,   emoji: '💰' },
  ];

  const Sidebar = () => (
    <div className="flex flex-col h-full relative overflow-hidden bg-gradient-to-b from-orange-600 via-orange-500 to-amber-600 border-r-2 border-black/10 shadow-2xl">
      {/* Floating animals decoration */}
      {ANIMALS.map((a, i) => (
        <span
          key={i}
          className={`absolute select-none pointer-events-none ${a.size} ${a.anim} opacity-25 drop-shadow`}
          style={{ top: a.top, left: a.left, animationDelay: a.delay }}
        >
          {a.emoji}
        </span>
      ))}

      {/* Top decorative badge */}
      <div className="relative z-10 px-5 pt-6 pb-4">
        <div className="bg-black/90 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 border-2 border-orange-400/30 shadow-xl">
          <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center text-2xl shadow-inner animate-wiggle">
            ✝️
          </div>
          <div>
            <h1 className="font-extrabold text-white text-base leading-tight tracking-wide flex items-center gap-1.5">
              Escuela Dominical
            </h1>
            <span className="inline-block bg-orange-500/30 text-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 border border-orange-300/20">
              Sistema Niños 🎈
            </span>
          </div>
        </div>
      </div>

      {/* Decorative divider clouds */}
      <div className="relative z-10 px-5 mb-3 flex items-center justify-between text-xs text-orange-100/60 font-bold tracking-widest uppercase">
        <span>Menú Principal</span>
        <span className="text-base">✨</span>
      </div>

      {/* Navigation Links */}
      <nav className="relative z-10 flex-1 px-4 space-y-2">
        {navItems.map(({ to, label, emoji }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setSidebarOpen(false)}
          >
            {({ isActive }) => (
              <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 font-bold text-sm cursor-pointer ${
                isActive
                  ? 'bg-white text-black shadow-lg shadow-black/10 scale-[1.02] border-2 border-black/80'
                  : 'text-white hover:bg-black/20 hover:text-white'
              }`}>
                <span className="text-2xl filter drop-shadow">{emoji}</span>
                <span className="tracking-wide">{label}</span>
                {isActive && (
                  <span className="ml-auto w-2.5 h-2.5 rounded-full bg-orange-500 border border-black animate-pulse" />
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer info box */}
      <div className="relative z-10 px-5 pb-6 pt-4 mt-auto">
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10 text-center">
          <div className="text-2xl space-x-2 select-none mb-1">
            🐑 🕊️ 🐟 🦁
          </div>
          <p className="text-white font-bold text-xs">
            ¡Enseñando con amor! 🧡
          </p>
          <p className="text-orange-200 text-[11px] mt-0.5 opacity-80">
            Aprender y Crecer
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#fff8f5]">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-shrink-0 flex-col shadow-2xl">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex flex-col w-64 shadow-2xl z-10">
            <div className="absolute top-4 right-4 z-50">
              <button onClick={() => setSidebarOpen(false)}
                className="text-white bg-black/40 rounded-full p-2 hover:bg-black/60 border border-white/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center justify-between text-white px-5 py-3.5 bg-black shadow-lg border-b-2 border-orange-500">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl bg-orange-500/20 text-orange-400 hover:bg-orange-500/30">
              <Menu className="w-6 h-6" />
            </button>
            <span className="text-2xl">✝️</span>
            <div>
              <span className="font-black text-sm block leading-tight text-white">Escuela Dominical</span>
              <span className="text-[10px] text-orange-400 font-semibold">Sistema de Niños</span>
            </div>
          </div>
          <div className="text-xs font-bold bg-orange-500 text-black px-2.5 py-1 rounded-full border border-black">
            Naranja & Blanco
          </div>
        </div>

        {/* Dynamic Outlet */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
