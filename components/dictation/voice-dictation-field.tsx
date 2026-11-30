'use client';

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Mic, MicOff, Send, AlertCircle } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';

export type DictationStatus = 'idle' | 'listening' | 'error' | 'unsupported';

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

interface VoiceDictationFieldProps {
  value: string;
  onChange: (nextValue: string, meta?: { usedDictation?: boolean }) => void;
  onSubmit?: () => void;
  speechLang: string;
  dir?: 'ltr' | 'rtl';
  placeholder?: string;
  disabled?: boolean;
  submitLabel?: string;
  showSubmitButton?: boolean;
  showHint?: boolean;
  rows?: number;
  id?: string;
}

function appendDictatedText(
  current: string,
  incoming: string,
  speechLang: string
): string {
  const trimmedIncoming = incoming.trim();
  if (!trimmedIncoming) return current;
  if (!current.length) return trimmedIncoming;

  // Chinese does not use spaces between phrases; Thai uses spaces only between clauses
  if (/^zh/i.test(speechLang)) {
    return `${current}${trimmedIncoming}`;
  }
  const needsSpace = !/\s$/.test(current);
  return `${current}${needsSpace ? ' ' : ''}${trimmedIncoming}`;
}

/**
 * Wiederverwendbare Client-Komponente für Spracheingabe (Dictation / Speech-to-Text)
 * an beliebigen Textfeldern.
 *
 * - Nutzt primär die Browser-Web-Speech-API (`SpeechRecognition` / `webkitSpeechRecognition`)
 *   exakt in der aktiven Gesprächssprache (`speechLang`, z. B. `de-DE`, `en-US`, `th-TH`, `zh-CN`, `ar-SA`).
 * - Verfügt über einen automatischen MediaRecorder-Fallback auf `/api/transcribe` (Gemini 3.5 Transcribe),
 *   falls der Browser keine direkte Web-Speech-Unterstützung für `th-TH` oder `zh-CN` besitzt.
 * - Startet niemals automatisch; erfordert immer einen expliziten Klick auf den Mikrofon-Button.
 */
export function VoiceDictationField({
  value,
  onChange,
  onSubmit,
  speechLang,
  dir = 'ltr',
  placeholder,
  disabled = false,
  submitLabel,
  showSubmitButton = true,
  showHint = true,
  rows = 2,
  id = 'sykodoc-dictation-input',
}: VoiceDictationFieldProps) {
  const { t } = useLocale();
  const [status, setStatus] = useState<DictationStatus>('idle');
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [interimText, setInterimText] = useState<string>('');

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const valueRef = useRef(value);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isSpeechSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const w = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const hasWebSpeech = Boolean(
        w.SpeechRecognition || w.webkitSpeechRecognition
      );
      const hasMediaRecorder =
        typeof MediaRecorder !== 'undefined' &&
        Boolean(navigator.mediaDevices?.getUserMedia);
      return hasWebSpeech || hasMediaRecorder;
    },
    () => true
  );

  const effectiveStatus: DictationStatus = isSpeechSupported
    ? status
    : 'unsupported';

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  // Auto-grow textarea height smoothly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  const stopMediaRecorderFallback = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop race
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }, []);

  // Sauber aufräumen bei Unmount oder Sprachwechsel
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore teardown errors
        }
        recognitionRef.current = null;
      }
      stopMediaRecorderFallback();
    };
  }, [speechLang, stopMediaRecorderFallback]);

  const stopDictation = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop race
      }
      recognitionRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop race
      }
      return;
    }
    stopMediaRecorderFallback();
    setInterimText('');
    setStatus((prev) => (prev === 'unsupported' ? 'unsupported' : 'idle'));
  }, [stopMediaRecorderFallback]);

  const startServerTranscriptionFallback = useCallback(async () => {
    if (
      typeof MediaRecorder === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setErrorDetail(t('dictation.error'));
      setStatus('error');
      return;
    }

    try {
      setErrorDetail(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      recordedChunksRef.current = [];

      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      let pickedMime = '';
      for (const mime of candidates) {
        if (MediaRecorder.isTypeSupported(mime)) {
          pickedMime = mime;
          break;
        }
      }

      const recorder = pickedMime
        ? new MediaRecorder(stream, { mimeType: pickedMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const chunks = recordedChunksRef.current;
        recordedChunksRef.current = [];
        const mimeType = recorder.mimeType || 'audio/webm';
        stopMediaRecorderFallback();

        const blob = new Blob(chunks, { type: mimeType });
        if (blob.size < 350) {
          setInterimText('');
          setStatus('idle');
          return;
        }

        setInterimText('…');
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = typeof reader.result === 'string' ? reader.result : '';
              const comma = res.indexOf(',');
              resolve(comma >= 0 ? res.slice(comma + 1) : res);
            };
            reader.onerror = () => reject(new Error('Read error'));
            reader.readAsDataURL(blob);
          });

          const response = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              audioMimeType: mimeType,
              lang: speechLang,
            }),
          });

          const data = (await response.json()) as { transcript?: string };
          if (response.ok && data.transcript?.trim()) {
            const updated = appendDictatedText(
              valueRef.current,
              data.transcript,
              speechLang
            );
            valueRef.current = updated;
            onChange(updated, { usedDictation: true });
          }
          setInterimText('');
          setStatus('idle');
        } catch {
          setInterimText('');
          setErrorDetail(t('dictation.error'));
          setStatus('error');
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setStatus('listening');
    } catch (err) {
      stopMediaRecorderFallback();
      const isDenied =
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      setErrorDetail(isDenied ? t('dictation.denied') : t('dictation.error'));
      setStatus('error');
    }
  }, [onChange, speechLang, stopMediaRecorderFallback, t]);

  const toggleDictation = useCallback(() => {
    if (disabled || effectiveStatus === 'unsupported') return;

    if (effectiveStatus === 'listening') {
      stopDictation();
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      void startServerTranscriptionFallback();
      return;
    }

    try {
      setErrorDetail(null);
      const recognition = new Ctor();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setStatus('listening');
      };

      recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
        let finalTranscript = '';
        let interim = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalTranscript += text;
          } else {
            interim += text;
          }
        }

        setInterimText(interim.trim());

        if (finalTranscript.trim()) {
          const updated = appendDictatedText(
            valueRef.current,
            finalTranscript,
            speechLang
          );
          valueRef.current = updated;
          onChange(updated, { usedDictation: true });
        }
      };

      recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        setInterimText('');
        recognitionRef.current = null;
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setErrorDetail(t('dictation.denied'));
          setStatus('error');
          return;
        }
        if (event.error === 'no-speech' || event.error === 'aborted') {
          setStatus('idle');
          return;
        }
        if (
          event.error === 'language-not-supported' ||
          event.error === 'network'
        ) {
          // Seamless server fallback when local browser speech engine lacks Thai/Chinese
          void startServerTranscriptionFallback();
          return;
        }
        setErrorDetail(t('dictation.error'));
        setStatus('error');
      };

      recognition.onend = () => {
        setInterimText('');
        recognitionRef.current = null;
        setStatus((prev) =>
          prev === 'error' || prev === 'unsupported' ? prev : 'idle'
        );
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      void startServerTranscriptionFallback();
    }
  }, [
    disabled,
    effectiveStatus,
    onChange,
    speechLang,
    startServerTranscriptionFallback,
    stopDictation,
    t,
  ]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && onSubmit) {
      e.preventDefault();
      if (!disabled && value.trim()) {
        if (status === 'listening') stopDictation();
        onSubmit();
      }
    }
  };

  const handleSendClick = () => {
    if (!onSubmit || disabled || !value.trim()) return;
    if (status === 'listening') stopDictation();
    onSubmit();
  };

  return (
    <div className="space-y-2.5">
      <div
        className={`rounded-2xl border bg-white/85 backdrop-blur-md p-2.5 transition-colors ${
          effectiveStatus === 'listening'
            ? 'border-[#2c4a43]/50 ring-2 ring-[#2c4a43]/15'
            : 'border-[#1c2422]/12 focus-within:border-[#2c4a43]/45'
        }`}
      >
        <textarea
          ref={textareaRef}
          id={id}
          rows={rows}
          dir={dir}
          lang={speechLang}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder ?? t('input.placeholder')}
          aria-label={placeholder ?? t('input.placeholder')}
          className="w-full resize-none bg-transparent px-2 py-1.5 text-base leading-relaxed text-[#1c2422] placeholder:text-[#54625e]/75 focus:outline-none disabled:opacity-55"
        />

        {interimText && (
          <p
            aria-live="polite"
            className="px-2 pb-1 text-sm italic text-[#54625e]"
            dir={dir}
          >
            {t('dictation.interimLabel')} {interimText}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1c2422]/6 pt-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={toggleDictation}
              disabled={disabled || effectiveStatus === 'unsupported'}
              aria-label={
                effectiveStatus === 'listening'
                  ? t('dictation.stop')
                  : t('dictation.start')
              }
              aria-pressed={effectiveStatus === 'listening'}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                effectiveStatus === 'listening'
                  ? 'bg-[#2c4a43] text-[#f8faf9]'
                  : 'bg-[#1c2422]/[0.05] text-[#1c2422] hover:bg-[#1c2422]/[0.09]'
              }`}
            >
              {effectiveStatus === 'listening' ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4 text-[#2c4a43]" aria-hidden="true" />
              )}
              <span>
                {effectiveStatus === 'listening'
                  ? t('dictation.stop')
                  : t('dictation.start')}
              </span>
            </button>

            <span
              role="status"
              aria-live="polite"
              className={`text-xs leading-snug ${
                effectiveStatus === 'error'
                  ? 'text-[#8c3d32]'
                  : effectiveStatus === 'listening'
                  ? 'text-[#2c4a43] font-medium'
                  : 'text-[#54625e]'
              }`}
            >
              {effectiveStatus === 'listening' && t('dictation.listening')}
              {effectiveStatus === 'unsupported' && t('dictation.unsupported')}
              {effectiveStatus === 'error' && (
                <span className="inline-flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errorDetail ?? t('dictation.error')}</span>
                </span>
              )}
              {effectiveStatus === 'idle' && (
                <span className="hidden sm:inline">{t('dictation.idle')}</span>
              )}
            </span>
          </div>

          {showSubmitButton && onSubmit && (
            <button
              type="button"
              onClick={handleSendClick}
              disabled={disabled || !value.trim()}
              aria-label={submitLabel ?? t('btn.send')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2c4a43] px-5 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>{submitLabel ?? t('btn.send')}</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {showHint && (
        <p className="text-xs leading-relaxed text-[#54625e] px-1">
          {t('input.dictate')}
        </p>
      )}
    </div>
  );
}
