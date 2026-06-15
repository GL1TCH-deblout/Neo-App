'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore } from '@/stores/chat.store';
import { useSettingsStore } from '@/stores/settings.store';
import { useVoice } from '@/hooks/useVoice';
import { useSpeech } from '@/hooks/useSpeech';
import { logout } from '@/services/firebase';
import Link from 'next/link';

export default function ChatPage() {
  const router = useRouter();
  const { user, perfil, carregando: authLoading } = useAuthStore();
  const { conversas, conversaAtualId, mensagens, enviando, carregarConversas, novaConversa, selecionarConversa, enviarMensagem, excluirConversa } = useChatStore();
  const velocidadeVoz = useSettingsStore(s => s.velocidadeVoz);
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { falar, parar: pararFala, falando } = useSpeech({ rate: velocidadeVoz });

  const handleVoiceResult = useCallback((text: string) => {
    setInput(text);
  }, []);

  const { escutando, suportado, alternar: alternarVoz } = useVoice({ onResult: handleVoiceResult });

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) carregarConversas(user.uid);
  }, [user, carregarConversas]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens]);

  const handleSend = async () => {
    if (!input.trim() || enviando) return;
    const texto = input.trim();
    setInput('');
    let convId = conversaAtualId;
    if (!convId && user) {
      convId = await novaConversa(user.uid, texto.slice(0, 50));
    }
    if (convId) {
      const resposta = await enviarMensagem(texto, convId);
      if (resposta && autoRead) falar(resposta);
      if (user) carregarConversas(user.uid);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const nome = (perfil as any)?.nome || user?.displayName || 'Usuário';
  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(230,25%,7%)' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 rounded-full border-2 border-transparent"
          style={{ borderTopColor: 'hsl(246,80%,60%)', borderRightColor: 'hsl(185,95%,55%)' }} />
      </div>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden" style={{ background: 'hsl(230,25%,7%)' }}>
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div className="fixed inset-0 bg-black/50 z-40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSidebarOpen(false)} />
            <motion.aside
              className="fixed lg:relative z-50 h-full w-72 flex flex-col"
              style={{ background: 'hsl(230,22%,10%)', borderRight: '1px solid hsl(230,15%,16%)' }}
              initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="p-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Conversas</h2>
                <button onClick={async () => { if (user) { const id = await novaConversa(user.uid, 'Nova conversa'); await selecionarConversa(id); await carregarConversas(user.uid); } }}
                  className="p-2 rounded-xl transition-colors hover:bg-white/5" style={{ color: 'hsl(185,95%,55%)' }} aria-label="Nova conversa">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-2 space-y-1">
                {conversas.map((c: any) => (
                  <button key={c.id}
                    onClick={() => { selecionarConversa(c.id); setSidebarOpen(false); }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all group flex items-center justify-between ${conversaAtualId === c.id ? 'bg-white/10 text-white' : 'text-[hsl(230,10%,55%)] hover:bg-white/5 hover:text-white'}`}>
                    <span className="truncate flex-1">{c.titulo || 'Sem título'}</span>
                    <button onClick={(e) => { e.stopPropagation(); excluirConversa(c.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/10 transition-all" style={{ color: 'hsl(0,85%,65%)' }} aria-label="Excluir conversa">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </button>
                ))}
              </div>
              {/* Sidebar footer */}
              <div className="p-4 space-y-2" style={{ borderTop: '1px solid hsl(230,15%,16%)' }}>
                <Link href="/settings" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-white/5" style={{ color: 'hsl(230,10%,60%)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v2m0 18v2m-9-11h2m18 0h2m-4.2-6.8l-1.4 1.4M6.6 17.4l-1.4 1.4m0-14.8l1.4 1.4m11.4 11.4l1.4 1.4"/></svg>
                  Configurações
                </Link>
                <Link href="/emergency" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-white/5" style={{ color: 'hsl(0,85%,65%)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  Emergência
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-white/5" style={{ color: 'hsl(230,10%,45%)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  Sair
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 shrink-0" style={{ borderBottom: '1px solid hsl(230,15%,14%)', background: 'hsl(230,22%,9%,0.8)', backdropFilter: 'blur(12px)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl hover:bg-white/5 transition-colors" aria-label="Menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="hsl(230,10%,65%)" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <div>
              <h1 className="text-sm font-semibold text-white">{saudacao}, {nome.split(' ')[0]}</h1>
              <p className="text-xs" style={{ color: 'hsl(230,10%,45%)' }}>NeoAtendimento AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setAutoRead(!autoRead)}
              className={`p-2 rounded-xl transition-colors ${autoRead ? 'bg-[hsl(246,80%,60%,0.15)]' : 'hover:bg-white/5'}`}
              style={{ color: autoRead ? 'hsl(246,80%,70%)' : 'hsl(230,10%,45%)' }}
              aria-label={autoRead ? 'Desativar leitura automática' : 'Ativar leitura automática'}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 010 7.07"/><path d="M19.07 4.93a10 10 0 010 14.14"/></svg>
            </button>
            {falando && (
              <button onClick={pararFala} className="p-2 rounded-xl hover:bg-white/5" style={{ color: 'hsl(0,85%,65%)' }} aria-label="Parar leitura">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              </button>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {mensagens.length === 0 && !conversaAtualId && (
            <motion.div className="flex flex-col items-center justify-center h-full text-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
                style={{ background: 'linear-gradient(135deg, hsl(246,80%,60%,0.15), hsl(185,95%,55%,0.1))' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="hsl(246,80%,65%)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">{saudacao}, {nome.split(' ')[0]}!</h2>
              <p className="text-sm max-w-sm" style={{ color: 'hsl(230,10%,50%)' }}>
                Como posso ajudar você hoje? Digite ou use o microfone para falar.
              </p>
              <div className="flex flex-wrap gap-2 mt-6 justify-center">
                {['O que você pode fazer?', 'Me ajude com acessibilidade', 'Leia uma página para mim'].map(s => (
                  <button key={s} onClick={() => { setInput(s); }}
                    className="px-4 py-2 rounded-2xl text-sm transition-all hover:scale-105"
                    style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)', color: 'hsl(230,10%,65%)' }}>
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {mensagens.map((msg, i) => (
            <motion.div
              key={msg.id || i}
              className={`flex ${msg.remetente === 'usuario' ? 'justify-end' : 'justify-start'}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.remetente === 'usuario' ? 'rounded-br-md' : 'rounded-bl-md'}`}
                style={msg.remetente === 'usuario'
                  ? { background: 'linear-gradient(135deg, hsl(246,80%,55%), hsl(246,75%,45%))', color: 'white' }
                  : { background: 'hsl(230,20%,13%)', border: '1px solid hsl(230,15%,18%)', color: 'hsl(230,10%,85%)' }
                }
              >
                <p className="whitespace-pre-wrap">{msg.conteudo}</p>
                {msg.remetente === 'ia' && (
                  <button onClick={() => falar(msg.conteudo)} className="mt-2 flex items-center gap-1 text-xs transition-colors hover:opacity-80"
                    style={{ color: 'hsl(246,80%,70%)' }} aria-label="Ouvir resposta">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg>
                    Ouvir
                  </button>
                )}
              </div>
            </motion.div>
          ))}

          {enviando && (
            <motion.div className="flex justify-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="px-4 py-3 rounded-2xl rounded-bl-md flex items-center gap-1.5"
                style={{ background: 'hsl(230,20%,13%)', border: '1px solid hsl(230,15%,18%)' }}>
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-2 h-2 rounded-full" style={{ background: 'hsl(246,80%,60%)' }}
                    animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                ))}
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="shrink-0 p-4" style={{ borderTop: '1px solid hsl(230,15%,14%)', background: 'hsl(230,22%,9%,0.8)', backdropFilter: 'blur(12px)' }}>
          <div className="flex items-end gap-3 max-w-3xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Digite sua mensagem..."
                rows={1}
                className="w-full px-4 py-3 rounded-2xl text-white placeholder:text-[hsl(230,10%,30%)] resize-none transition-all focus:ring-2 focus:ring-[hsl(246,80%,60%)] outline-none text-sm"
                style={{ background: 'hsl(230,20%,13%)', border: '1px solid hsl(230,15%,20%)', maxHeight: '120px' }}
                aria-label="Campo de mensagem"
              />
            </div>

            {/* Voice button */}
            {suportado && (
              <motion.button
                onClick={alternarVoz}
                className={`p-3 rounded-2xl shrink-0 transition-all relative ${escutando ? '' : 'hover:bg-white/5'}`}
                style={escutando
                  ? { background: 'linear-gradient(135deg, hsl(0,85%,55%), hsl(0,75%,45%))' }
                  : { background: 'hsl(230,20%,13%)', border: '1px solid hsl(230,15%,20%)' }
                }
                whileTap={{ scale: 0.9 }}
                aria-label={escutando ? 'Parar gravação' : 'Iniciar gravação de voz'}
              >
                {escutando && (
                  <motion.div className="absolute inset-0 rounded-2xl border-2 border-[hsl(0,85%,55%,0.5)]"
                    animate={{ scale: [1, 1.4], opacity: [0.6, 0] }} transition={{ duration: 1, repeat: Infinity }} />
                )}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={escutando ? 'white' : 'hsl(230,10%,55%)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </motion.button>
            )}

            {/* Send button */}
            <motion.button
              onClick={handleSend}
              disabled={!input.trim() || enviando}
              className="p-3 rounded-2xl shrink-0 disabled:opacity-30 transition-all"
              style={{ background: 'linear-gradient(135deg, hsl(246,80%,60%), hsl(185,95%,50%))' }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Enviar mensagem"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
