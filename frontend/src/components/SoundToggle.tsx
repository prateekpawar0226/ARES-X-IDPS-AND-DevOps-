import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

export const SoundToggle: React.FC = () => {
  const [isMuted, setIsMuted] = useState(soundEngine.getMuted());

  useEffect(() => {
    const handleSoundChange = (e: any) => {
      setIsMuted(e.detail?.isMuted ?? soundEngine.getMuted());
    };
    window.addEventListener('ares_sound_change', handleSoundChange);
    return () => window.removeEventListener('ares_sound_change', handleSoundChange);
  }, []);

  const handleToggle = () => {
    const nextState = soundEngine.toggleMute();
    setIsMuted(nextState);
    if (!nextState) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playClick();
    }
  };

  return (
    <button
      onClick={handleToggle}
      className="btn btn-secondary btn-sm"
      style={{
        padding: '5px 9px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '8px',
        border: isMuted ? '1px solid var(--border-primary)' : '1px solid var(--border-accent)',
        boxShadow: isMuted ? 'none' : '0 0 10px var(--role-accent-glow)',
      }}
      title={isMuted ? 'Unmute Tactical Audio FX (Currently Muted)' : 'Mute Tactical Audio FX (Currently ON)'}
    >
      {isMuted ? (
        <VolumeX size={15} style={{ color: 'var(--text-muted)' }} />
      ) : (
        <Volume2 size={15} style={{ color: 'var(--role-accent)' }} />
      )}
    </button>
  );
};

export default SoundToggle;

