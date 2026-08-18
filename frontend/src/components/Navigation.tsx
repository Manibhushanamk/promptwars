import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAppStore } from '../store';

export function Navigation() {
  const [location] = useLocation();
  const { analysisResult } = useAppStore();

  const links = [
    { href: '/', label: 'HOME' },
    { href: '/analyze', label: 'ANALYZE' },
  ];

  if (analysisResult) {
    links.push(
      { href: '/results', label: 'RESULTS' },
      { href: '/feed', label: 'MY FEED' },
      { href: '/role', label: 'ROLE' },
      { href: '/learn', label: 'LEARN' }
    );
  }

  return (
    <nav style={{ borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 50, background: 'rgba(10,10,15,0.85)' }}>
      <div className="page-width flex items-center justify-between py-3">
        <Link href="/">
          <a className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span style={{ fontSize: '1.1rem' }}>🧬</span>
            <span className="text-xs font-bold tracking-widest" style={{ color: 'var(--muted)', letterSpacing: '0.12em' }}>
              THE ALGORITHM
            </span>
          </a>
        </Link>
        
        <div className="hidden md:flex items-center gap-6">
          {links.map(link => (
            <Link key={link.href} href={link.href}>
              <a className={`text-xs font-bold tracking-wider transition-colors ${location === link.href ? 'text-indigo-400' : 'text-gray-500 hover:text-gray-300'}`}>
                {link.label}
              </a>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className={`pulse-dot w-1.5 h-1.5 rounded-full ${analysisResult?.mode === 'demo' ? 'bg-amber-400' : 'bg-green-400'}`} />
            <span className="text-[10px] font-bold uppercase" style={{ color: analysisResult?.mode === 'demo' ? 'var(--amber)' : 'var(--green)' }}>
              AI {analysisResult?.mode === 'demo' ? 'DEMO' : 'LIVE'}
            </span>
          </div>
          <a href="/admin" className="text-xs text-gray-500 hover:text-gray-300">Admin</a>
        </div>
      </div>
    </nav>
  );
}
