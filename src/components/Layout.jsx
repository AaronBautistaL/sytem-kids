import { Link, NavLink, Outlet } from 'react-router-dom';
import { Home, Users, BookOpen, Menu, X } from 'lucide-react';
import { useState } from 'react';

const ANIMALS = [
  { emoji: '🐑', top: '12%',  left: '18%', delay: '0s',   size: 'text-3xl', anim: 'animate-float'  },
  { emoji: '🕊️', top: '30%',  left: '12%', delay: '1.5s', size: 'text-2xl', anim: 'animate-float2' },
  { emoji: '🐟', top: '52%',  left: '22%', delay: '0.8s', size: 'text-2xl', anim: 'animate-float'  },
  { emoji: '🦁', top: '70%',  left: '10%', delay: '2s',   size: 'text-3xl', anim: 'animate-float2' },
  { emoji: '⭐', top: '82%',  left: '20%', delay: '0.4s', size: 'text-xl',  anim: 'animate-wiggle' },
  { emoji: '🌟', top: '20%',  left: '75%', delay: '1s',   size: 'text-lg',  anim: 'animate-wiggle' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/',          label: 'Inicio',   icon: Home,     emoji: '🏠' },
    { to: '/maestros',  label: 'Maestros', icon: Users,    emoji: '👩‍🏫' },
    { to: '/grupos',    label: 'Grupos',   icon: BookOpen, emoji: '📚' },
    { to: '/ofrendas',  label: 'Ofrendas', icon: BookOpen, emoji: '💰' },
  ];

  const Sidebar = () => (
    <div className="flex flex-col h-full relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #4c1d95 0%, #5b21b6 40%, #3730a3 100%)' }}
    >
      {/* Floating animals decoration */}
      {ANIMALS.map((a, i) => (
        <span
          key={i}
          className={`absolute select-none pointer-events-none ${a.size} ${a.anim} opacity-25`}
          style={{ top: a.top, left: a.left, animationDelay: a.delay }}
        >
          {a.emoji}
        </span>
      ))}

      {/* Logo */}
      <div className="relative z-10 px-5 pt-6 pb-5">
        <div className="bg-white/10 backdrop-blur rounded-2xl p-4 flex items-center gap-3 border border-white/20 shadow-lg">
          <div className="text-4xl animate-wiggle">✝️</div>
          <div>
            <h1 className="font-extrabold text-white text-base leading-tight">Escuela Dominical</h1>
            <p className="text-violet-300 text-xs mt-0.5">Sistema de Maestros</p>
          </div>
        </div>
      </div>

      {/* Decorative clouds */}
      <div className="relative z-10 px-4 mb-2">
        <div className="text-2xl opacity-20 flex gap-2">☁️ ☁️ ☁️</div>
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex-1 px-4 space-y-1.5">
        {navItems.map(({ to, label, emoji }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={() => setSidebarOpen(false)}
          >
            {({ isActive }) => (
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium cursor-pointer ${
                isActive
                  ? 'bg-white text-violet-800 shadow-md shadow-violet-900/30 scale-[1.02]'
                  : 'text-violet-200 hover:bg-white/10 hover:text-white'
              }`}>
                <span className="text-xl">{emoji}</span>
                <span>{label}</span>
                {isActive && <span className="ml-auto text-violet-400">●</span>}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom animal */}
      <div className="relative z-10 px-5 pb-6 pt-4 mt-auto">
        <div className="text-center opacity-40 text-4xl space-x-2 select-none">
          🐑 🕊️ 🐟
        </div>
        <p className="text-center text-violet-400 text-xs mt-2">
          ¡Enseñando con amor! 💜
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-shrink-0 flex-col shadow-2xl">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex flex-col w-64 shadow-2xl">
            <div className="absolute top-4 right-4 z-50">
              <button onClick={() => setSidebarOpen(false)}
                className="text-white bg-white/20 rounded-full p-1.5 hover:bg-white/30">
                <X className="w-4 h-4" />
              </button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center gap-3 text-white px-4 py-3 shadow-md"
          style={{ background: 'linear-gradient(90deg, #4c1d95, #3730a3)' }}>
          <button onClick={() => setSidebarOpen(true)} className="p-1">
            <Menu className="w-6 h-6" />
          </button>
          <span className="text-xl">✝️</span>
          <span className="font-bold text-sm">Escuela Dominical</span>
        </div>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
