import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';
import { auth, onAuthStateChanged, buscarUsuario, salvarUsuario } from '@/services/firebase';
import { UserSettings, defaultSettings } from '@/types/user';

interface AuthState {
  user: FirebaseUser | null;
  perfil: Record<string, unknown> | null;
  carregando: boolean;
  erro: string | null;
  inicializar: () => void;
  setPerfil: (p: Record<string, unknown>) => void;
  setErro: (e: string | null) => void;
  limpar: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  perfil: null,
  carregando: true,
  erro: null,
  inicializar: () => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        const perfil = await buscarUsuario(user.uid);
        set({ user, perfil, carregando: false });
      } else {
        set({ user: null, perfil: null, carregando: false });
      }
    });
  },
  setPerfil: (p) => set({ perfil: p }),
  setErro: (e) => set({ erro: e }),
  limpar: () => set({ user: null, perfil: null, erro: null }),
}));
