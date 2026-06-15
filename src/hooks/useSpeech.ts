'use client';
import { useState, useCallback, useRef } from 'react';

interface UseSpeechOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
}

export function useSpeech({ lang = 'pt-BR', rate = 1, pitch = 1 }: UseSpeechOptions = {}) {
  const [falando, setFalando] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const falar = useCallback((texto: string, opcoes?: { rate?: number; pitch?: number }) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = lang;
    u.rate = opcoes?.rate ?? rate;
    u.pitch = opcoes?.pitch ?? pitch;

    const voices = window.speechSynthesis.getVoices();
    const ptVoice = voices.find(v => v.lang.startsWith('pt'));
    if (ptVoice) u.voice = ptVoice;

    u.onstart = () => setFalando(true);
    u.onend = () => setFalando(false);
    u.onerror = () => setFalando(false);
    utteranceRef.current = u;
    window.speechSynthesis.speak(u);
  }, [lang, rate, pitch]);

  const parar = useCallback(() => {
    window.speechSynthesis?.cancel();
    setFalando(false);
  }, []);

  return { falando, falar, parar };
}
