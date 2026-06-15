'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/auth.store';
import { useSettingsStore } from '@/stores/settings.store';
import { useAccessibilityStore } from '@/stores/accessibility.store';
import { changePassword, deleteAccount, salvarUsuario } from '@/services/firebase';
import Link from 'next/link';

export default function SettingsPage() {
  const router = useRouter();
  const { user, perfil } = useAuthStore();
  const settings = useSettingsStore();
  const accessibility = useAccessibilityStore();
  const [nome, setNome] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [msg, setMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!user) router.replace('/login');
    if (perfil) setNome((perfil as any).nome || '');
  }, [user, perfil, router]);

  const salvarNome = async () => {
    if (user && nome.trim()) {
      await salvarUsuario(user.uid, { nome });
      setMsg('Nome atualizado!');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const salvarSenha = async () => {
    if (novaSenha.length < 6) { setMsg('Senha deve ter pelo menos 6 caracteres.'); return; }
    try {
      await changePassword(novaSenha);
      setNovaSenha('');
      setMsg('Senha alterada!');
    } catch { setMsg('Erro ao alterar senha. Faça login novamente.'); }
    setTimeout(() => setMsg(''), 3000);
  };

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    try {
      await deleteAccount();
      router.replace('/login');
    } catch { setMsg('Erro ao excluir. Faça login novamente.'); }
  };

  const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) => (
    <button onClick={onChange} className="flex items-center justify-between w-full py-3 group" aria-label={label} role="switch" aria-checked={checked}>
      <span className="text-sm" style={{ color: 'hsl(230,10%,80%)' }}>{label}</span>
      <div className={`w-11 h-6 rounded-full relative transition-colors ${checked ? 'bg-[hsl(246,80%,55%)]' : 'bg-[hsl(230,15%,25%)]'}`}>
        <motion.div className="w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-md" animate={{ left: checked ? 22 : 2 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }} />
      </div>
    </button>
  );

  return (
    <div className="min-h-screen" style={{ background: 'hsl(230,25%,7%)' }}>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3" style={{ background: 'hsl(230,22%,9%,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid hsl(230,15%,14%)' }}>
        <Link href="/chat" className="p-2 rounded-xl hover:bg-white/5" aria-label="Voltar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="hsl(230,10%,65%)" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        </Link>
        <h1 className="text-lg font-semibold text-white">Configurações</h1>
      </header>

      <div className="max-w-lg mx-auto p-4 space-y-4 pb-20">
        {msg && (
          <motion.div className="text-sm p-3 rounded-xl text-center" style={{ background: 'hsl(152,70%,50%,0.1)', color: 'hsl(152,70%,60%)' }}
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>{msg}</motion.div>
        )}

        {/* Perfil */}
        <Section title="Perfil">
          <div className="space-y-3">
            <div>
              <label className="text-xs mb-1 block" style={{ color: 'hsl(230,10%,50%)' }}>Nome</label>
              <div className="flex gap-2">
                <input value={nome} onChange={e => setNome(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl text-white text-sm outline-none focus:ring-2 focus:ring-[hsl(246,80%,60%)]"
                  style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)' }} />
                <button onClick={salvarNome} className="px-4 py-2.5 rounded-xl text-sm font-medium text-white"
                  style={{ background: 'hsl(246,80%,55%)' }}>Salvar</button>
              </div>
            </div>
            <div>
              <label className="text-xs mb-1 block" style={{ color: 'hsl(230,10%,50%)' }}>Nova senha</label>
              <div className="flex gap-2">
                <input type="password" value={novaSenha} onChange={e => setNovaSenha(e.target.value)} placeholder="Mínimo 6 caracteres"
                  className="flex-1 px-3 py-2.5 rounded-xl text-white text-sm outline-none focus:ring-2 focus:ring-[hsl(246,80%,60%)] placeholder:text-[hsl(230,10%,30%)]"
                  style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)' }} />
                <button onClick={salvarSenha} className="px-4 py-2.5 rounded-xl text-sm font-medium text-white"
                  style={{ background: 'hsl(246,80%,55%)' }}>Alterar</button>
              </div>
            </div>
          </div>
        </Section>

        {/* Aparência */}
        <Section title="Aparência">
          <div className="flex gap-2 mb-3">
            {(['claro', 'escuro'] as const).map(t => (
              <button key={t} onClick={() => settings.setTema(t)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${settings.tema === t ? 'text-white' : ''}`}
                style={settings.tema === t
                  ? { background: 'hsl(246,80%,55%)' }
                  : { background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)', color: 'hsl(230,10%,55%)' }}>
                {t === 'claro' ? '☀️ Claro' : '🌙 Escuro'}
              </button>
            ))}
          </div>
        </Section>

        {/* Voz */}
        <Section title="Voz">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm" style={{ color: 'hsl(230,10%,80%)' }}>Velocidade da voz</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-lg" style={{ background: 'hsl(230,20%,15%)', color: 'hsl(246,80%,70%)' }}>{settings.velocidadeVoz.toFixed(1)}x</span>
            </div>
            <input type="range" min="0.5" max="2" step="0.1" value={settings.velocidadeVoz} onChange={e => settings.setVelocidadeVoz(parseFloat(e.target.value))}
              className="w-full accent-[hsl(246,80%,55%)]" />
          </div>
        </Section>

        {/* Acessibilidade */}
        <Section title="Acessibilidade">
          <div className="space-y-1">
            <Toggle checked={accessibility.altoContraste} onChange={() => accessibility.toggle('altoContraste')} label="Alto contraste" />
            <Toggle checked={accessibility.fonteGrande} onChange={() => accessibility.toggle('fonteGrande')} label="Fonte grande" />
            <Toggle checked={accessibility.leitorTela} onChange={() => accessibility.toggle('leitorTela')} label="Modo leitor de tela" />
            <Toggle checked={accessibility.vibracaoHaptica} onChange={() => accessibility.toggle('vibracaoHaptica')} label="Vibração háptica" />
            <Toggle checked={accessibility.reducaoMovimento} onChange={() => accessibility.toggle('reducaoMovimento')} label="Reduzir animações" />
          </div>
          <button onClick={accessibility.ativarModoTotal}
            className="w-full mt-3 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ background: 'hsl(185,95%,55%,0.1)', color: 'hsl(185,95%,55%)', border: '1px solid hsl(185,95%,55%,0.2)' }}>
            Ativar modo acessível completo
          </button>
        </Section>

        {/* Zona de perigo */}
        <Section title="Zona de perigo" danger>
          <button onClick={handleDelete}
            className="w-full py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ background: confirmDelete ? 'hsl(0,85%,55%)' : 'hsl(0,85%,55%,0.1)', color: confirmDelete ? 'white' : 'hsl(0,85%,65%)', border: `1px solid hsl(0,85%,55%,${confirmDelete ? '1' : '0.2'})` }}>
            {confirmDelete ? 'Confirmar exclusão da conta' : 'Excluir minha conta'}
          </button>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children, danger }: { title: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: 'hsl(230,20%,11%)', border: `1px solid ${danger ? 'hsl(0,85%,55%,0.2)' : 'hsl(230,15%,16%)'}` }}>
      <h2 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: danger ? 'hsl(0,85%,65%)' : 'hsl(230,10%,45%)' }}>{title}</h2>
      {children}
    </div>
  );
}
