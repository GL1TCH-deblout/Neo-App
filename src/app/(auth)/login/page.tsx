'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { loginEmail, loginGoogle, resetPassword } from '@/services/firebase';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      await loginEmail(email, senha);
      router.replace('/chat');
    } catch (err: any) {
      const msg = err.code === 'auth/invalid-credential' ? 'Email ou senha incorretos.'
        : err.code === 'auth/user-not-found' ? 'Usuário não encontrado.'
        : err.code === 'auth/too-many-requests' ? 'Muitas tentativas. Tente mais tarde.'
        : 'Erro ao fazer login. Tente novamente.';
      setErro(msg);
    }
    setCarregando(false);
  };

  const handleGoogle = async () => {
    try {
      await loginGoogle();
      router.replace('/chat');
    } catch {
      setErro('Erro ao fazer login com Google.');
    }
  };

  const handleReset = async () => {
    if (!email) { setErro('Digite seu email para recuperar a senha.'); return; }
    try {
      await resetPassword(email);
      setResetSent(true);
      setErro('');
    } catch {
      setErro('Erro ao enviar email de recuperação.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, hsl(230,25%,7%), hsl(246,30%,10%), hsl(230,25%,7%))' }}>
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-[500px] h-[500px] rounded-full top-[-200px] right-[-100px]"
          style={{ background: 'radial-gradient(circle, hsl(246,80%,60%,0.08), transparent 70%)' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full bottom-[-150px] left-[-100px]"
          style={{ background: 'radial-gradient(circle, hsl(185,95%,55%,0.06), transparent 70%)' }} />
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, hsl(246,80%,60%), hsl(185,95%,55%))' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </motion.div>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
            Bem-vindo de volta
          </h1>
          <p className="text-sm mt-1" style={{ color: 'hsl(230,10%,55%)' }}>
            Acesse o NeoAtendimento AI
          </p>
        </div>

        {/* Form card */}
        <div className="glass rounded-3xl p-8" role="form" aria-label="Formulário de login">
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: 'hsl(230,10%,70%)' }}>
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                aria-required="true"
                className="w-full px-4 py-3.5 rounded-2xl text-white placeholder:text-[hsl(230,10%,35%)] transition-all duration-200 focus:ring-2 focus:ring-[hsl(246,80%,60%)] outline-none"
                style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)' }}
              />
            </div>

            {/* Senha */}
            <div>
              <label htmlFor="senha" className="block text-sm font-medium mb-2" style={{ color: 'hsl(230,10%,70%)' }}>
                Senha
              </label>
              <div className="relative">
                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="••••••••"
                  required
                  aria-required="true"
                  className="w-full px-4 py-3.5 rounded-2xl text-white placeholder:text-[hsl(230,10%,35%)] transition-all duration-200 focus:ring-2 focus:ring-[hsl(246,80%,60%)] outline-none pr-12"
                  style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,22%)' }}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors"
                  style={{ color: 'hsl(230,10%,50%)' }}
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {mostrarSenha ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            {/* Erro */}
            {erro && (
              <motion.div
                className="text-sm p-3 rounded-xl text-center"
                style={{ background: 'hsl(0,85%,60%,0.1)', color: 'hsl(0,85%,70%)' }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
              >
                {erro}
              </motion.div>
            )}

            {resetSent && (
              <motion.div
                className="text-sm p-3 rounded-xl text-center"
                style={{ background: 'hsl(152,70%,50%,0.1)', color: 'hsl(152,70%,60%)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Email de recuperação enviado!
              </motion.div>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={carregando}
              className="w-full py-3.5 rounded-2xl text-white font-semibold text-base transition-all duration-200 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, hsl(246,80%,60%), hsl(246,75%,50%))' }}
              whileHover={{ scale: 1.01, boxShadow: '0 8px 30px hsl(246,80%,60%,0.3)' }}
              whileTap={{ scale: 0.98 }}
            >
              {carregando ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  Entrando...
                </span>
              ) : 'Entrar'}
            </motion.button>
          </form>

          {/* Recuperar senha */}
          <button
            onClick={handleReset}
            className="w-full text-center text-sm mt-4 transition-colors hover:underline"
            style={{ color: 'hsl(246,80%,70%)' }}
          >
            Esqueci minha senha
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px" style={{ background: 'hsl(230,15%,22%)' }} />
            <span className="text-xs" style={{ color: 'hsl(230,10%,40%)' }}>ou</span>
            <div className="flex-1 h-px" style={{ background: 'hsl(230,15%,22%)' }} />
          </div>

          {/* Google */}
          <motion.button
            onClick={handleGoogle}
            className="w-full py-3.5 rounded-2xl font-medium text-white flex items-center justify-center gap-3 transition-all"
            style={{ background: 'hsl(230,20%,15%)', border: '1px solid hsl(230,15%,25%)' }}
            whileHover={{ scale: 1.01, borderColor: 'hsl(230,15%,35%)' }}
            whileTap={{ scale: 0.98 }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Entrar com Google
          </motion.button>

          {/* Cadastro */}
          <p className="text-center text-sm mt-6" style={{ color: 'hsl(230,10%,50%)' }}>
            Não tem conta?{' '}
            <Link href="/register" className="font-medium hover:underline" style={{ color: 'hsl(185,95%,55%)' }}>
              Criar conta
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
