import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAppStore } from '../store';
import { 
  Dna, 
  Home as HomeIcon, 
  BarChart2, 
  Compass, 
  UserCheck, 
  GraduationCap, 
  Lock, 
  Sparkles, 
  Menu, 
  X,
  Play
} from 'lucide-react';

export function Navigation() {
  const [location, setLocation] = useLocation();
  const { analysisResult, setAnalysis } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const links = [
    { href: '/', label: 'Home', icon: HomeIcon },
    { href: '/analyze', label: 'Analyze', icon: BarChart2 },
  ];

  if (analysisResult) {
    links.push(
      { href: '/results', label: 'Results', icon: Sparkles },
      { href: '/feed', label: 'My Feed', icon: Compass },
      { href: '/role', label: 'Target Role', icon: UserCheck },
      { href: '/learn', label: 'Learning Path', icon: GraduationCap }
    );
  }

  const handleDemo = async () => {
    try {
      const res = await fetch('/data/demo-analysis.json');
      const data = await res.json();
      setAnalysis([], data, true);
      setLocation('/results');
      setMobileMenuOpen(false);
    } catch (e) {
      console.error(e);
      alert('Failed to load demo analysis');
    }
  };

  return (
    <header role="banner" className="sticky top-0 z-50 backdrop-blur-xl bg-[#050038]/90 border-b border-white/10 shadow-2xl">
      <div className="page-width flex items-center justify-between h-16">
        {/* Brand Logo */}
        <Link href="/">
          <a className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl px-1 py-1" aria-label="Prompt Wars Homepage">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 group-hover:border-indigo-500/60 transition-all duration-300 shadow-sm shadow-indigo-500/20">
              <Dna className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-widest text-white group-hover:text-amber-300 transition-colors uppercase font-mono">
                PROMPT WARS
              </span>
              <span className="text-[10px] text-gray-400 font-semibold tracking-wider">
                Interest DNA Engine
              </span>
            </div>
          </a>
        </Link>
        
        {/* Desktop Navigation Links */}
        <nav role="navigation" aria-label="Main Navigation" className="hidden md:flex items-center gap-1 bg-white/[0.03] p-1.5 rounded-2xl border border-white/5">
          {links.map(link => {
            const Icon = link.icon;
            const isActive = location === link.href;
            return (
              <Link key={link.href} href={link.href}>
                <a 
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{link.label}</span>
                </a>
              </Link>
            );
          })}
        </nav>

        {/* Right side controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* Quick Demo Button */}
          <button 
            onClick={handleDemo}
            aria-label="Run Java Trap Scenario Benchmark Demo"
            className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20 hover:border-amber-400/60 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
            title="Run Java Trap scenario demo"
          >
            <Play className="w-3 h-3 fill-amber-300" aria-hidden="true" />
            <span>Java Trap Demo</span>
          </button>

          {/* AI Mode Indicator */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs" role="status" aria-live="polite">
            <span className={`pulse-dot w-2 h-2 rounded-full ${analysisResult?.mode === 'demo' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
            <span className="text-[11px] font-bold font-mono uppercase tracking-wider text-emerald-400">
              AI {analysisResult?.mode === 'demo' ? 'DEMO' : 'LIVE'}
            </span>
          </div>

          <a 
            href="/admin" 
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400"
            title="Admin Console"
            aria-label="Open Admin Console"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-gray-400 hover:text-white bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <nav role="navigation" aria-label="Mobile Navigation" className="md:hidden border-b border-white/10 bg-[#080a10] px-4 pt-3 pb-6 space-y-2">
          <div className="grid grid-cols-2 gap-2 mb-3">
            {links.map(link => {
              const Icon = link.icon;
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <a 
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/[0.03] text-gray-300 border border-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{link.label}</span>
                  </a>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
