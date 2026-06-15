'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useSettingsStore } from '@/stores/settings.store';
import { useAccessibilityStore } from '@/stores/accessibility.store';

export function Providers({ children }: { children: React.ReactNode }) {
  const inicializar = useAuthStore(s => s.inicializar);
  const tema = useSettingsStore(s => s.tema);
  const altoContraste = useAccessibilityStore(s => s.altoContraste);
  const fonteGrande = useAccessibilityStore(s => s.fonteGrande);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    inicializar();
    setMounted(true);
  }, [inicializar]);

  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    html.classList.toggle('dark', tema === 'escuro');
    html.classList.toggle('high-contrast', altoContraste);
    html.classList.toggle('font-large', fonteGrande);
  }, [tema, altoContraste, fonteGrande, mounted]);

  if (!mounted) {
    return <div className="min-h-screen bg-[hsl(230,25%,7%)]" />;
  }

  return <>{children}</>;
}
