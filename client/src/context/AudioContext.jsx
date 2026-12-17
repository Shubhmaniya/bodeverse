import { createContext, useContext, useState, useEffect } from 'react';
import audioManager from '../audio/AudioManager';

const AudioContext = createContext();

export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
  const [musicEnabled, setMusicEnabledState] = useState(audioManager.musicEnabled);
  const [sfxEnabled, setSfxEnabledState] = useState(audioManager.sfxEnabled);
  const [musicVolume, setMusicVolumeState] = useState(audioManager.musicVolume);
  const [sfxVolume, setSfxVolumeState] = useState(audioManager.sfxVolume);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Setup first user interaction listener to unlock AudioContext safely
  useEffect(() => {
    const handleFirstInteraction = () => {
      audioManager.unlockUserInteraction();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  const toggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabledState(next);
    audioManager.setMusicEnabled(next);
  };

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabledState(next);
    audioManager.setSfxEnabled(next);
  };

  const setMusicVolume = (vol) => {
    const val = parseFloat(vol);
    setMusicVolumeState(val);
    audioManager.setMusicVolume(val);
  };

  const setSfxVolume = (vol) => {
    const val = parseFloat(vol);
    setSfxVolumeState(val);
    audioManager.setSfxVolume(val);
  };

  const playSound = (type) => {
    audioManager.playSound(type);
  };

  const stopMusic = () => {
    audioManager.stopMusic();
  };

  const startMusic = () => {
    audioManager.startMusic();
  };

  const value = {
    musicEnabled,
    sfxEnabled,
    musicVolume,
    sfxVolume,
    showSettingsModal,
    setShowSettingsModal,
    toggleMusic,
    toggleSfx,
    setMusicVolume,
    setSfxVolume,
    playSound,
    stopMusic,
    startMusic,
  };

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
};
