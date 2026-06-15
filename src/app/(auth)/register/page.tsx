'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { registerEmail, salvarUsuario } from '@/services/firebase';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ nome: '', cpf: '', email: '', dataNascimento: '', senha: '', confirmarSenha: '' });
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const formatCPF = (v: string) => {
    const n = v.replace(/\D/g, '').slice(0, 11);
    return n.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    if (form.senha !== form.confirmarSenha) { setErro('As senhas não coincidem.'); return; }
    if (form.senha.length < 6) { setErro('A senha deve ter pelo menos 6 caracteres.'); return; }
    if (form.cpf.replace(/\D/g, '').length !== 11) { setErro('CPF inválido.'); return; }

    setCarregando(true);
    try {
      const cred = await registerEmail(form.email, form.senha);
      await salvarUsuario(cred.user.uid, {
        nome: form.nome,
        cpf: form.cpf,
        email: form.email,
        dataNascimento: form.dataNascimento,
        configuracoes: { tema: 'escuro', velocidadeVoz: 1, modoAcessivel: false, idioma: 'pt-BR' },
      });
      router.replace('/chat');
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use' ? 'Este email já está em uso.'
        : err.code === 'auth/weak-password' ? 'Senha muito fraca.'
        : 'Erro ao criar conta. Tente novamente.';
      setErro(msg);
    }
    setCarregando(false);
  };

  const fields = [
    { id: 'nome', label: 'Nome completo', type: 'text', placeholder: 'João Silva', required: true },
    { id: 'cpf', label: 'CPF', type: 'text', placeholder: '000.000.000-00', required: true, format: formatCPF },
    { id: 'email', label: 'Email', type: 'email', placeholder: 'seu@email.com', required: true },
    { id: 'dataNascimento', label: 'Data de nascimento', type: 'date', required: true },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, hsl(230,25%,7%), hsl(246,30%,10%), hsl(230,25%,7%))' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-[500px] h-[500px] rounded-full top-[-200px] left-[-100px]"
          style={{ background: 'radial-gradient(circle, hsl(185,95%,55%,0.08), transparent 70%)' }} />
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <motion.div
            className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, hsl(185,95%,55%), hsl(246,80%,60%))' }}
            whileHover={{ scale: 1.05 }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </motion.div>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>Criar sua conta</h1>
          <p className="text-sm mt-1" style={{ color: 'hsl(230,10%,55%)' }}>Comece a usar o NeoAtendimento AI</p>
        </div>

        <div className="glass rounded-3xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(f => (
              <div key={f.id}>
                <label htmlFor={f.id} className="block text-sm font-medium mb-1.5" style={{ color: 'hsl(230,10%,70%)' }}>{f.label}</label>
                <input
                  id={f.id}
                  type={f.type}
                  value={form[f.id as keyof typeof form]}
                  onChange={e => set(f.id, f.format ? f.format(e.target.value) : e.target.value)}
                  placeholder={f.placeholder}
                  required={f.required}
                  aria-required={f.required}
                  className="w-full px-4 py-3 rounded-2xl text-white placeholder:text-[hsl(230,10%,35%)] transition-all focus:ring-2 focus:ring-[hsl(246,80%,60%)] outline-none text-sm"
                  style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)' }}
                />
              </div>
            ))}

            {/* Senhas */}
            {['senha', 'confirmarSenha'].map((id, i) => (
              <div key={id}>
                <label htmlFor={id} className="block text-sm font-medium mb-1.5" style={{ color: 'hsl(230,10%,70%)' }}>
                  {i === 0 ? 'Senha' : 'Confirmar senha'}
                </label>
                <div className="relative">
                  <input
                    id={id}
                    type={mostrarSenha ? 'text' : 'password'}
                    value={form[id as keyof typeof form]}
                    onChange={e => set(id, e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full px-4 py-3 rounded-2xl text-white placeholder:text-[hsl(230,10%,35%)] transition-all focus:ring-2 focus:ring-[hsl(246,80%,60%)] outline-none pr-12 text-sm"
                    style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)' }}
                  />
                  {i === 0 && (
                    <button type="button" onClick={() => setMostrarSenha(!mostrarSenha)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1" style={{ color: 'hsl(230,10%,50%)' }}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {erro && (
              <motion.div className="text-sm p-3 rounded-xl text-center" style={{ background: 'hsl(0,85%,60%,0.1)', color: 'hsl(0,85%,70%)' }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="alert">
                {erro}
              </motion.div>
            )}

            <motion.button
              type="submit" disabled={carregando}
              className="w-full py-3.5 rounded-2xl text-white font-semibold transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, hsl(185,95%,45%), hsl(246,80%,55%))' }}
              whileHover={{ scale: 1.01, boxShadow: '0 8px 30px hsl(185,95%,55%,0.3)' }}
              whileTap={{ scale: 0.98 }}
            >
              {carregando ? 'Criando conta...' : 'Criar conta'}
            </motion.button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'hsl(230,10%,50%)' }}>
            Já tem conta?{' '}
            <Link href="/login" className="font-medium hover:underline" style={{ color: 'hsl(246,80%,70%)' }}>Entrar</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
