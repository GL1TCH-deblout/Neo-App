import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserSettings, defaultSettings } from '@/types/user';

interface SettingsStore extends UserSettings {
  setTema: (t: 'claro' | 'escuro') => void;
  setVelocidadeVoz: (v: number) => void;
  setModoAcessivel: (m: boolean) => void;
  setAltoContraste: (a: boolean) => void;
  setFonteGrande: (f: boolean) => void;
  setVibracaoHaptica: (v: boolean) => void;
  resetar: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setTema: (tema) => set({ tema }),
      setVelocidadeVoz: (velocidadeVoz) => set({ velocidadeVoz }),
      setModoAcessivel: (modoAcessivel) => set({ modoAcessivel }),
      setAltoContraste: (altoContraste) => set({ altoContraste }),
      setFonteGrande: (fonteGrande) => set({ fonteGrande }),
      setVibracaoHaptica: (vibracaoHaptica) => set({ vibracaoHaptica }),
      resetar: () => set(defaultSettings),
    }),
    { name: 'neo-settings' }
  )
);
