export interface Conversation {
  id: string;
  usuarioId: string;
  titulo: string;
  criadoEm: Date;
  atualizadoEm: Date;
  favorita: boolean;
  mensagens: Message[];
}

export interface Message {
  id: string;
  remetente: 'usuario' | 'ia';
  conteudo: string;
  criadoEm: Date;
  tipo: 'texto' | 'voz' | 'imagem';
  lida: boolean;
}

export interface ChatState {
  conversas: Conversation[];
  conversaAtual: Conversation | null;
  mensagens: Message[];
  carregando: boolean;
  enviando: boolean;
  erro: string | null;
}
