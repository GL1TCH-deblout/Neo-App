'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/stores/auth.store';

export default function SplashPage() {
  const router = useRouter();
  const { user, carregando } = useAuthStore();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showSplash && !carregando) {
      router.replace(user ? '/chat' : '/login');
    }
  }, [showSplash, carregando, user, router]);

  return (
    <AnimatePresence>
      {showSplash && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center overflow-hidden"
          style={{ background: 'linear-gradient(135deg, hsl(246,80%,12%), hsl(230,25%,7%), hsl(185,50%,8%))' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Animated background orbs */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute w-96 h-96 rounded-full"
              style={{ background: 'radial-gradient(circle, hsl(246,80%,60%,0.15), transparent 70%)', top: '-10%', right: '-10%' }}
              animate={{ scale: [1, 1.3, 1], rotate: [0, 90, 0] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div
              className="absolute w-80 h-80 rounded-full"
              style={{ background: 'radial-gradient(circle, hsl(185,95%,55%,0.1), transparent 70%)', bottom: '-5%', left: '-5%' }}
              animate={{ scale: [1.2, 1, 1.2], rotate: [0, -90, 0] }}
              transition={{ duration: 6, repeat: Infinity }}
            />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-8">
            {/* Logo */}
            <motion.div
              className="relative"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
            >
              <div className="w-28 h-28 rounded-[28px] flex items-center justify-center relative"
                style={{ background: 'linear-gradient(135deg, hsl(246,80%,60%), hsl(185,95%,55%))' }}>
                <motion.div
                  className="absolute inset-0 rounded-[28px]"
                  style={{ background: 'linear-gradient(135deg, hsl(246,80%,60%), hsl(185,95%,55%))' }}
                  animate={{ opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </div>
              {/* Pulse rings */}
              <motion.div
                className="absolute inset-0 rounded-[28px] border-2 border-[hsl(246,80%,60%,0.4)]"
                animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 rounded-[28px] border-2 border-[hsl(185,95%,55%,0.3)]"
                animate={{ scale: [1, 2.2], opacity: [0.4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              />
            </motion.div>

            {/* Title with typewriter */}
            <div className="text-center">
              <motion.h1
                className="text-4xl md:text-5xl font-bold tracking-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'white' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.6 }}
              >
                <span style={{ background: 'linear-gradient(135deg, hsl(246,90%,72%), hsl(185,100%,70%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Neo
                </span>
                Atendimento
              </motion.h1>
              <motion.p
                className="text-lg mt-2 tracking-widest uppercase font-medium"
                style={{ color: 'hsl(185,100%,70%,0.8)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.6 }}
              >
                AI
              </motion.p>
            </div>

            {/* Loading bar */}
            <motion.div
              className="w-48 h-1 rounded-full overflow-hidden mt-4"
              style={{ background: 'hsl(0,0%,100%,0.1)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6 }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, hsl(246,80%,60%), hsl(185,95%,55%))' }}
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ delay: 1.6, duration: 1.2, ease: 'easeInOut' }}
              />
            </motion.div>

            <motion.p
              className="text-sm"
              style={{ color: 'hsl(0,0%,100%,0.4)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
            >
              Assistente acessível com IA
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
