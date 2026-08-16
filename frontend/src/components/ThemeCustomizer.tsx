import React, { useState, useEffect } from 'react';
import { Palette, Check, Sparkles, Monitor, X } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

interface ThemeOption {
  id: string;
  name: string;
  accent: string;
  roleClass: string;
  desc: string;
}

export const ThemeCustomizer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<string>('theme-ADMIN');
  const [scanlines, setScanlines] = useState<boolean>(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('ares_theme_override');
    const savedScanlines = localStorage.getItem('ares_scanlines') === 'true';
    if (savedTheme) {
      setActiveTheme(savedTheme);
      applyThemeClass(savedTheme);
    }
    setScanlines(savedScanlines);
    if (savedScanlines) {
      document.body.classList.add('scanlines-active');
    }
  }, []);

  const applyThemeClass = (themeClass: string) => {
    const appLayout = document.querySelector('.app-layout');
    if (appLayout) {
      appLayout.classList.remove('theme-ADMIN', 'theme-ANALYST', 'theme-VIEWER', 'theme-CRIMSON');
      appLayout.classList.add(themeClass);
    }
  };

  const themes: ThemeOption[] = [
    {
      id: 'theme-ADMIN',
      name: 'Cyber Obsidian (Cyan)',
      accent: '#00f0ff',
      roleClass: 'theme-ADMIN',
      desc: 'Pitch-black OLED with electric cyber cyan & blue accents (Admin standard)',
    },
    {
      id: 'theme-ANALYST',
      name: 'Phantom Synthwave (Purple)',
      accent: '#c084fc',
      roleClass: 'theme-ANALYST',
      desc: 'Obsidian black with neon violet & ultraviolet laser glow (Analyst standard)',
    },
    {
      id: 'theme-VIEWER',
      name: 'Matrix Operator (Emerald)',
      accent: '#34d399',
      roleClass: 'theme-VIEWER',
      desc: 'Deep hacker matrix green with pure OLED contrast (Viewer standard)',
    },
    {
      id: 'theme-CRIMSON',
      name: 'DEFCON-1 Red Alert (Crimson)',
      accent: '#ff1744',
      roleClass: 'theme-CRIMSON',
      desc: 'High-alert tactical red and ember warnings for active breach conditions',
    },
  ];

  const handleSelectTheme = (theme: ThemeOption) => {
    soundEngine.playClick();
    setActiveTheme(theme.roleClass);
    localStorage.setItem('ares_theme_override', theme.roleClass);
    applyThemeClass(theme.roleClass);
  };

  const handleToggleScanlines = () => {
    soundEngine.playClick();
    const next = !scanlines;
    setScanlines(next);
    localStorage.setItem('ares_scanlines', String(next));
    if (next) {
      document.body.classList.add('scanlines-active');
    } else {
      document.body.classList.remove('scanlines-active');
    }
  };

  return (
    <>
      <button
        onClick={() => {
          soundEngine.playClick();
          setIsOpen(true);
        }}
        className="btn btn-secondary btn-sm"
        style={{ padding: '5px 9px', borderRadius: '8px' }}
        title="Customize HUD Theme & FX"
      >
        <Palette size={15} style={{ color: 'var(--role-accent)' }} />
      </button>

      {isOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(16px)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            animation: 'fade-in 0.2s ease-out',
          }}
        >
          <div
            className="card-glass"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'rgba(5, 8, 16, 0.96)',
              border: '1px solid var(--border-accent)',
              borderRadius: '18px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.9), var(--role-accent-glow) 0 0 30px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sparkles size={18} style={{ color: 'var(--role-accent)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>SOC HUD & Pure Black Theme Studio</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Theme Presets */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {themes.map((t) => {
                const isSelected = activeTheme === t.roleClass;
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTheme(t)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      background: isSelected ? 'rgba(255, 255, 255, 0.05)' : 'var(--bg-elevated)',
                      border: `1px solid ${isSelected ? t.accent : 'var(--border-primary)'}`,
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: t.accent,
                          boxShadow: `0 0 12px ${t.accent}`,
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: isSelected ? t.accent : 'var(--text-primary)' }}>
                          {t.name}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t.desc}</div>
                      </div>
                    </div>

                    {isSelected && <Check size={16} style={{ color: t.accent }} />}
                  </div>
                );
              })}
            </div>

            {/* HUD Effects */}
            <div
              style={{
                padding: '14px 18px',
                borderRadius: '12px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Monitor size={16} style={{ color: 'var(--role-accent)' }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>CRT Cyber Scanlines FX</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Render retro-futuristic CRT monitor scanlines</div>
                </div>
              </div>

              <input
                type="checkbox"
                checked={scanlines}
                onChange={handleToggleScanlines}
                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--role-accent)' }}
              />
            </div>

            <button onClick={() => setIsOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>
              Apply & Seal Configuration
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ThemeCustomizer;
