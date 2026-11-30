import { getInterviewLanguage } from '@/lib/i18n/languages';
import type { InterviewSession } from '@/lib/server/store';

export type LiveTalkState =
  | 'disconnected'
  | 'ready'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'error';

export type VoiceGender = 'female' | 'male';
export type VoiceProfile = 'gentle_female' | 'calm_male';

export const DEFAULT_VOICE_PROFILE: VoiceProfile = 'gentle_female';

export function isVoiceProfile(value: unknown): value is VoiceProfile {
  return value === 'gentle_female' || value === 'calm_male';
}

export interface RealtimeSessionBootstrap {
  realtimeToken: string;
  expiresAt: string;
  transport: string;
  interviewToken: string;
  interviewLang: string;
  bcp47: string;
  dir: 'ltr' | 'rtl';
}

export interface LiveTalkTurnResponse {
  userTranscript: string;
  assistantReply: string;
  audioBase64: string | null;
  audioMimeType: string | null;
  session: InterviewSession;
}

export interface RealtimeVoiceClientCallbacks {
  onStateChange: (state: LiveTalkState) => void;
  onAudioLevel: (level: number) => void;
  onTurnComplete: (turn: LiveTalkTurnResponse) => void;
  onError: (message: string) => void;
}

/**
 * Saubere Echtzeit-Audio-Client-Architektur für den Sykodoc Live-Talk.
 *
 * Grundsätze:
 * - Aktiviert Mikrofon und AudioContext ausschließlich nach explizitem Aufruf von `start()`.
 * - Bezieht zunächst ein kurzlebiges Sitzungstoken von `/api/realtime/session`.
 * - Unterstützt Stummschaltung, sofortige Unterbrechung (`interrupt()`) inkl. Abbruch
 *   laufender Requests & Audioausgabe sowie vollständige Ressourcenfreigabe (`stop()`).
 *
 * TODO (Optionales WebRTC-Upgrade):
 * Falls ein externer WebRTC-SDP-Endpunkt angebunden wird, kann `start()` hier eine
 * `RTCPeerConnection` mit dem von `/api/realtime/session` gelieferten Token öffnen,
 * ohne die UI-Komponente zu verändern.
 */
export class RealtimeVoiceClient {
  private authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  private callbacks: RealtimeVoiceClientCallbacks;

  private sessionInfo: RealtimeSessionBootstrap | null = null;
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private levelRafId: number | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private activeAudioEl: HTMLAudioElement | null = null;
  private activeAudioUrl: string | null = null;
  private turnAbortController: AbortController | null = null;

  private state: LiveTalkState = 'disconnected';
  private muted = false;
  private voiceProfile: VoiceProfile = 'gentle_female';
  private interviewLang: string | null = null;

  constructor(
    authFetch: (input: string, init?: RequestInit) => Promise<Response>,
    callbacks: RealtimeVoiceClientCallbacks
  ) {
    this.authFetch = authFetch;
    this.callbacks = callbacks;
  }

  private setState(next: LiveTalkState) {
    this.state = next;
    this.callbacks.onStateChange(next);
  }

  public getState(): LiveTalkState {
    return this.state;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVoiceProfile(next: VoiceProfile) {
    this.voiceProfile = next;
  }

  public setVoiceGender(next: VoiceGender) {
    this.voiceProfile = next === 'male' ? 'calm_male' : 'gentle_female';
  }

  public setInterviewLang(nextLang: string) {
    this.interviewLang = nextLang;
    if (this.sessionInfo) {
      const meta = getInterviewLanguage(nextLang);
      this.sessionInfo = {
        ...this.sessionInfo,
        interviewLang: meta.code,
        bcp47: meta.bcp47,
        dir: meta.dir,
      };
    }
  }

  public async start(interviewToken: string): Promise<boolean> {
    if (this.state !== 'disconnected' && this.state !== 'error') {
      return true;
    }

    try {
      this.setState('ready');

      // 1. Kurzlebiges Realtime-Session-Token vom Server anfordern
      const res = await this.authFetch('/api/realtime/session', {
        method: 'POST',
        body: JSON.stringify({ interviewToken }),
      });

      const data = (await res.json()) as RealtimeSessionBootstrap & { error?: string };
      if (!res.ok || !data.realtimeToken) {
        throw new Error(data.error || 'Sitzungstoken konnte nicht erstellt werden.');
      }
      this.sessionInfo = data;

      // 2. Mikrofon explizit erst jetzt nach Benutzerklick anfordern
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Mikrofonzugriff wird von diesem Browser nicht unterstützt.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      this.mediaStream = stream;
      this.muted = false;

      // 3. Ruhige Audiopegel-Messung über Web Audio AnalyserNode
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
        const source = this.audioContext.createMediaStreamSource(stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);
        this.startLevelLoop();
      }

      this.beginRecordingUtterance();
      return true;
    } catch (err) {
      this.cleanupResources();
      this.setState('error');
      const msg =
        err instanceof Error
          ? err.message
          : 'Mikrofon konnte nicht aktiviert werden.';
      this.callbacks.onError(msg);
      return false;
    }
  }

  private startLevelLoop() {
    if (!this.analyser) return;
    const buffer = new Uint8Array(this.analyser.frequencyBinCount);

    const tick = () => {
      if (!this.analyser) return;
      if (this.muted || this.state !== 'listening') {
        this.callbacks.onAudioLevel(0);
      } else {
        this.analyser.getByteTimeDomainData(buffer);
        let sumSquares = 0;
        for (let i = 0; i < buffer.length; i++) {
          const normalized = (buffer[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / buffer.length);
        this.callbacks.onAudioLevel(Math.min(1, rms * 3.5));
      }
      this.levelRafId = window.requestAnimationFrame(tick);
    };

    this.levelRafId = window.requestAnimationFrame(tick);
  }

  private pickMimeType(): string {
    if (typeof MediaRecorder === 'undefined') return 'audio/webm';
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
    ];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    }
    return '';
  }

  private beginRecordingUtterance() {
    if (!this.mediaStream) return;

    this.recordedChunks = [];
    const mimeType = this.pickMimeType();
    try {
      this.mediaRecorder = mimeType
        ? new MediaRecorder(this.mediaStream, { mimeType })
        : new MediaRecorder(this.mediaStream);
    } catch {
      this.mediaRecorder = new MediaRecorder(this.mediaStream);
    }

    this.mediaRecorder.ondataavailable = (ev: BlobEvent) => {
      if (ev.data && ev.data.size > 0) {
        this.recordedChunks.push(ev.data);
      }
    };

    this.mediaRecorder.start(250);
    this.setState('listening');
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (this.mediaStream) {
      for (const track of this.mediaStream.getAudioTracks()) {
        track.enabled = !nextMuted;
      }
    }
    if (nextMuted) {
      this.callbacks.onAudioLevel(0);
    }
  }

  /**
   * Schließt den aktuellen Sprachbeitrag ab und sendet ihn an den Live-Talk-Endpunkt.
   */
  public async submitSpokenTurn(): Promise<void> {
    if (!this.sessionInfo || this.state !== 'listening' || !this.mediaRecorder) {
      return;
    }

    const recorder = this.mediaRecorder;
    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(
          new Blob(this.recordedChunks, {
            type: recorder.mimeType || 'audio/webm',
          })
        );
      };
      if (recorder.state !== 'inactive') {
        recorder.stop();
      } else {
        resolve(new Blob(this.recordedChunks, { type: 'audio/webm' }));
      }
    });

    this.mediaRecorder = null;
    this.recordedChunks = [];

    if (blob.size < 400) {
      // Zu kurz — ruhig weiter zuhören
      this.beginRecordingUtterance();
      return;
    }

    const base64 = await this.blobToBase64(blob);
    await this.dispatchTurn({
      audioBase64: base64,
      audioMimeType: blob.type || 'audio/webm',
    });
  }

  /**
   * Stiller Text-Fallback innerhalb des Live-Talks (z. B. ohne Mikrofon).
   */
  public async submitTextFallback(
    interviewToken: string,
    text: string
  ): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (!this.sessionInfo) {
      const res = await this.authFetch('/api/realtime/session', {
        method: 'POST',
        body: JSON.stringify({ interviewToken }),
      });
      const data = (await res.json()) as RealtimeSessionBootstrap & { error?: string };
      if (!res.ok || !data.realtimeToken) {
        this.callbacks.onError(data.error || 'Sitzung konnte nicht gestartet werden.');
        return;
      }
      this.sessionInfo = data;
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
      this.mediaRecorder = null;
    }

    await this.dispatchTurn({ textFallback: trimmed });
  }

  private async dispatchTurn(payload: {
    audioBase64?: string;
    audioMimeType?: string;
    textFallback?: string;
  }) {
    if (!this.sessionInfo) return;

    this.setState('thinking');
    this.callbacks.onAudioLevel(0);
    this.turnAbortController = new AbortController();

    try {
      const res = await this.authFetch('/api/live-talk/turn', {
        method: 'POST',
        signal: this.turnAbortController.signal,
        body: JSON.stringify({
          realtimeToken: this.sessionInfo.realtimeToken,
          interviewToken: this.sessionInfo.interviewToken,
          interviewLang: this.interviewLang ?? this.sessionInfo.interviewLang,
          voiceProfile: this.voiceProfile,
          voiceGender: this.voiceProfile === 'calm_male' ? 'male' : 'female',
          ...payload,
        }),
      });

      const data = (await res.json()) as LiveTalkTurnResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not process voice turn.');
      }

      this.callbacks.onTurnComplete(data);

      if (data.session.status === 'completed') {
        this.stop();
        return;
      }

      if (data.audioBase64) {
        await this.playWavBase64(data.audioBase64, data.audioMimeType || 'audio/wav');
      } else if (data.assistantReply) {
        const langMeta = getInterviewLanguage(
          this.interviewLang ?? data.session.interviewLang ?? this.sessionInfo.interviewLang
        );
        await this.speakFallbackText(data.assistantReply, langMeta.bcp47);
      }

      if (this.mediaStream && this.state !== 'disconnected') {
        this.beginRecordingUtterance();
      } else if (this.state !== 'disconnected') {
        this.setState('ready');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // Bewusste Unterbrechung durch Nutzer
        if (this.mediaStream) {
          this.beginRecordingUtterance();
        } else {
          this.setState('ready');
        }
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Verbindung kurz unterbrochen.';
      this.callbacks.onError(msg);
      if (this.mediaStream) {
        this.beginRecordingUtterance();
      } else {
        this.setState('error');
      }
    } finally {
      this.turnAbortController = null;
    }
  }

  private async playWavBase64(base64: string, mimeType: string): Promise<void> {
    this.stopAudioPlayback();
    this.setState('speaking');

    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    const url = URL.createObjectURL(blob);
    this.activeAudioUrl = url;

    const audio = new Audio(url);
    this.activeAudioEl = audio;

    await new Promise<void>((resolve) => {
      audio.onended = () => {
        this.stopAudioPlayback();
        resolve();
      };
      audio.onerror = () => {
        this.stopAudioPlayback();
        resolve();
      };
      audio.play().catch(() => {
        this.stopAudioPlayback();
        resolve();
      });
    });
  }

  private async speakFallbackText(text: string, langBcp47: string): Promise<void> {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof window.SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }
    this.stopAudioPlayback();
    this.setState('speaking');
    await new Promise<void>((resolve) => {
      try {
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = langBcp47;
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      } catch {
        resolve();
      }
    });
  }

  private stopAudioPlayback() {
    if (this.activeAudioEl) {
      this.activeAudioEl.pause();
      this.activeAudioEl.currentTime = 0;
      this.activeAudioEl = null;
    }
    if (this.activeAudioUrl) {
      URL.revokeObjectURL(this.activeAudioUrl);
      this.activeAudioUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  /**
   * Unterbricht laufendes Nachdenken oder Sprechen sofort und kehrt ruhig zum Zuhören zurück.
   */
  public interrupt() {
    if (this.turnAbortController) {
      this.turnAbortController.abort();
      this.turnAbortController = null;
    }
    this.stopAudioPlayback();
    if (this.mediaStream) {
      this.beginRecordingUtterance();
    } else if (this.state !== 'disconnected') {
      this.setState('ready');
    }
  }

  public stop() {
    if (this.turnAbortController) {
      this.turnAbortController.abort();
      this.turnAbortController = null;
    }
    this.stopAudioPlayback();
    this.cleanupResources();
    this.sessionInfo = null;
    this.setState('disconnected');
  }

  private cleanupResources() {
    if (this.levelRafId !== null) {
      window.cancelAnimationFrame(this.levelRafId);
      this.levelRafId = null;
    }
    this.callbacks.onAudioLevel(0);

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // Ignore stop race
      }
    }
    this.mediaRecorder = null;
    this.recordedChunks = [];

    if (this.mediaStream) {
      for (const track of this.mediaStream.getTracks()) {
        track.stop();
      }
      this.mediaStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.analyser = null;
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIndex = result.indexOf(',');
        resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
      };
      reader.onerror = () => reject(new Error('Audio konnte nicht gelesen werden.'));
      reader.readAsDataURL(blob);
    });
  }
}
