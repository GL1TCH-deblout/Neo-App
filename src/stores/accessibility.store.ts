import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AccessibilitySettings, defaultAccessibility } from '@/types/accessibility';

interface AccessibilityStore extends AccessibilitySettings {
  toggle: (key: keyof AccessibilitySettings) => void;
  setVelocidadeVoz: (v: number) => void;
  setPitchVoz: (p: number) => void;
  ativarModoTotal: () => void;
  resetar: () => void;
}

export const useAccessibilityStore = create<AccessibilityStore>()(
  persist(
    (set) => ({
      ...defaultAccessibility,
      toggle: (key) => set((s) => ({ [key]: !s[key] })),
      setVelocidadeVoz: (velocidadeVoz) => set({ velocidadeVoz }),
      setPitchVoz: (pitchVoz) => set({ pitchVoz }),
      ativarModoTotal: () => set({
        modoAcessivel: true,
        altoContraste: true,
        fonteGrande: true,
        leitorTela: true,
        vibracaoHaptica: true,
      }),
      resetar: () => set(defaultAccessibility),
    }),
    { name: 'neo-accessibility' }
  )
);
