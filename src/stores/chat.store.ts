import { create } from 'zustand';
import { Message, Conversation } from '@/types/chat';
import { enviarMensagemGemini } from '@/services/gemini';
import { criarConversa, buscarConversas, adicionarMensagem, buscarMensagens, deletarConversa } from '@/services/firebase';

interface ChatStore {
  conversas: Conversation[];
  conversaAtualId: string | null;
  mensagens: Message[];
  carregando: boolean;
  enviando: boolean;
  erro: string | null;
  carregarConversas: (uid: string) => Promise<void>;
  novaConversa: (uid: string, titulo: string) => Promise<string>;
  selecionarConversa: (id: string) => Promise<void>;
  enviarMensagem: (texto: string, conversaId: string) => Promise<string>;
  excluirConversa: (id: string) => Promise<void>;
  limpar: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  conversas: [],
  conversaAtualId: null,
  mensagens: [],
  carregando: false,
  enviando: false,
  erro: null,

  carregarConversas: async (uid) => {
    set({ carregando: true });
    try {
      const conversas = await buscarConversas(uid) as Conversation[];
      set({ conversas, carregando: false });
    } catch {
      set({ carregando: false, erro: 'Erro ao carregar conversas' });
    }
  },

  novaConversa: async (uid, titulo) => {
    const id = await criarConversa(uid, titulo);
    set({ conversaAtualId: id, mensagens: [] });
    return id;
  },

  selecionarConversa: async (id) => {
    set({ conversaAtualId: id, carregando: true });
    try {
      const msgs = await buscarMensagens(id) as Message[];
      set({ mensagens: msgs, carregando: false });
    } catch {
      set({ carregando: false });
    }
  },

  enviarMensagem: async (texto, conversaId) => {
    const msgUsuario: Message = {
      id: Date.now().toString(),
      remetente: 'usuario',
      conteudo: texto,
      criadoEm: new Date(),
      tipo: 'texto',
      lida: true,
    };
    set(s => ({ mensagens: [...s.mensagens, msgUsuario], enviando: true }));

    try {
      await adicionarMensagem(conversaId, 'usuario', texto);
      const historico = get().mensagens.slice(-10).map(m => ({
        role: m.remetente === 'usuario' ? 'usuario' : 'ia',
        content: m.conteudo,
      }));
      const resposta = await enviarMensagemGemini(texto, historico);
      const msgIA: Message = {
        id: (Date.now() + 1).toString(),
        remetente: 'ia',
        conteudo: resposta,
        criadoEm: new Date(),
        tipo: 'texto',
        lida: false,
      };
      await adicionarMensagem(conversaId, 'ia', resposta);
      set(s => ({ mensagens: [...s.mensagens, msgIA], enviando: false }));
      return resposta;
    } catch {
      set({ enviando: false, erro: 'Erro ao enviar mensagem' });
      return '';
    }
  },

  excluirConversa: async (id) => {
    await deletarConversa(id);
    set(s => ({
      conversas: s.conversas.filter(c => c.id !== id),
      conversaAtualId: s.conversaAtualId === id ? null : s.conversaAtualId,
      mensagens: s.conversaAtualId === id ? [] : s.mensagens,
    }));
  },

  limpar: () => set({ conversas: [], conversaAtualId: null, mensagens: [], erro: null }),
}));
