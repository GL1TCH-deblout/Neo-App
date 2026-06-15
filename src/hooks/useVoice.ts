'use client';
import { useState, useCallback, useRef, useEffect } from 'react';

interface UseVoiceOptions {
  lang?: string;
  continuous?: boolean;
  onResult?: (text: string) => void;
  onEnd?: () => void;
}

export function useVoice({ lang = 'pt-BR', continuous = true, onResult, onEnd }: UseVoiceOptions = {}) {
  const [escutando, setEscutando] = useState(false);
  const [texto, setTexto] = useState('');
  const [suportado, setSuportado] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSuportado(!!SR);
    if (SR) {
      const r = new SR();
      r.lang = lang;
      r.continuous = continuous;
      r.interimResults = true;
      r.onresult = (e) => {
        let final = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) {
            final += e.results[i][0].transcript;
          }
        }
        if (final) {
          setTexto(final);
          onResult?.(final);
        }
      };
      r.onend = () => {
        setEscutando(false);
        onEnd?.();
      };
      r.onerror = () => setEscutando(false);
      recognitionRef.current = r;
    }
    return () => { recognitionRef.current?.abort(); };
  }, [lang, continuous]);

  const iniciar = useCallback(() => {
    if (recognitionRef.current && !escutando) {
      recognitionRef.current.start();
      setEscutando(true);
      setTexto('');
    }
  }, [escutando]);

  const parar = useCallback(() => {
    recognitionRef.current?.stop();
    setEscutando(false);
  }, []);

  const alternar = useCallback(() => {
    escutando ? parar() : iniciar();
  }, [escutando, iniciar, parar]);

  return { escutando, texto, suportado, iniciar, parar, alternar };
}
