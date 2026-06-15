'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const EMERGENCY_NUMBERS = [
  { name: 'SAMU', number: '192', desc: 'Emergências médicas', icon: '🏥', color: 'hsl(0,85%,55%)' },
  { name: 'Bombeiros', number: '193', desc: 'Incêndios e resgates', icon: '🚒', color: 'hsl(30,90%,55%)' },
  { name: 'Polícia', number: '190', desc: 'Segurança pública', icon: '🚔', color: 'hsl(220,80%,55%)' },
  { name: 'CVV', number: '188', desc: 'Apoio emocional 24h', icon: '💛', color: 'hsl(45,90%,55%)' },
];

export default function EmergencyPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
      () => setLocating(false),
      { enableHighAccuracy: true }
    );
  };

  const shareLocation = () => {
    if (location) {
      const url = `https://maps.google.com/?q=${location.lat},${location.lng}`;
      navigator.share?.({ title: 'Minha localização - Emergência', text: 'Preciso de ajuda! Minha localização:', url })
        .catch(() => navigator.clipboard?.writeText(url));
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'hsl(230,25%,7%)' }}>
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3" style={{ background: 'hsl(230,22%,9%,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid hsl(230,15%,14%)' }}>
        <Link href="/chat" className="p-2 rounded-xl hover:bg-white/5" aria-label="Voltar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="hsl(230,10%,65%)" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
        </Link>
        <h1 className="text-lg font-semibold" style={{ color: 'hsl(0,85%,65%)' }}>Emergência</h1>
      </header>

      <div className="max-w-lg mx-auto p-4 space-y-4">
        {/* Warning */}
        <motion.div className="p-4 rounded-2xl text-center" style={{ background: 'hsl(0,85%,55%,0.1)', border: '1px solid hsl(0,85%,55%,0.25)' }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm font-medium" style={{ color: 'hsl(0,85%,70%)' }}>
            Em caso de emergência real, ligue imediatamente para os números abaixo
          </p>
        </motion.div>

        {/* Emergency numbers */}
        <div className="grid grid-cols-2 gap-3">
          {EMERGENCY_NUMBERS.map((e, i) => (
            <motion.a
              key={e.number}
              href={`tel:${e.number}`}
              className="flex flex-col items-center gap-2 p-5 rounded-2xl text-center transition-all hover:scale-105"
              style={{ background: 'hsl(230,20%,11%)', border: `1px solid ${e.color}33` }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              aria-label={`Ligar para ${e.name}, número ${e.number}`}
            >
              <span className="text-3xl">{e.icon}</span>
              <span className="text-2xl font-bold text-white">{e.number}</span>
              <span className="text-sm font-medium" style={{ color: e.color }}>{e.name}</span>
              <span className="text-xs" style={{ color: 'hsl(230,10%,45%)' }}>{e.desc}</span>
            </motion.a>
          ))}
        </div>

        {/* Location */}
        <div className="rounded-2xl p-4 space-y-3" style={{ background: 'hsl(230,20%,11%)', border: '1px solid hsl(230,15%,16%)' }}>
          <h2 className="text-sm font-semibold text-white">Localização</h2>
          {location ? (
            <div className="space-y-2">
              <p className="text-xs font-mono" style={{ color: 'hsl(230,10%,50%)' }}>
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </p>
              <button onClick={shareLocation}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white"
                style={{ background: 'hsl(152,70%,45%)' }}>
                Compartilhar localização
              </button>
            </div>
          ) : (
            <button onClick={getLocation} disabled={locating}
              className="w-full py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-50"
              style={{ background: 'hsl(246,80%,55%)' }}>
              {locating ? 'Obtendo...' : 'Obter minha localização'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
