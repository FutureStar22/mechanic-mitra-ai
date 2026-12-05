import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { DiagnosticSessionState } from '../types';

const LIVE_API_MODEL_NAME = 'gemini-3.8-live';

// PCM audio encoding & decoding utilities per guidelines
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function createBlob(data: Float32Array) {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000'
  };
}

export interface LiveVoiceSessionCallbacks {
  onStatusChange: (status: 'disconnected' | 'connecting' | 'connected' | 'speaking' | 'listening') => void;
  onTranscript: (role: 'user' | 'assistant', text: string) => void;
  onError: (errMessage: string) => void;
  onLatencyUpdate: (ms: number) => void;
}

export class LiveAudioAssistant {
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private sources = new Set<AudioBufferSourceNode>();
  private nextStartTime = 0;
  private callbacks: LiveVoiceSessionCallbacks;
  private currentInput = '';
  private currentOutput = '';
  private startTurnTimestamp = 0;
  private hasMeasuredTurnLatency = false;
  private activeDiagnosticState: DiagnosticSessionState | null = null;

  constructor(callbacks: LiveVoiceSessionCallbacks) {
    this.callbacks = callbacks;
  }

  async startSession(
    language: 'english' | 'hindi' | 'hinglish' = 'hinglish',
    sessionState?: DiagnosticSessionState
  ) {
    this.callbacks.onStatusChange('connecting');
    if (sessionState) {
      this.activeDiagnosticState = sessionState;
    }
    try {
      // Secure platform runtime authentication using pre-configured process.env.API_KEY
      // Never log, expose in URLs, or write the API key to client storage
      const ai = new GoogleGenAI({
        apiKey: process.env.API_KEY,
        vertexai: true
      });

      // Enable microphone hardware audio processing for workshop background noise management
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 16000
        }
      });

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.inputAudioContext = new AudioCtx({ sampleRate: 16000 });
      this.outputAudioContext = new AudioCtx({ sampleRate: 24000 });
      this.nextStartTime = this.outputAudioContext.currentTime;

      const v = this.activeDiagnosticState?.vehicle;
      const c = this.activeDiagnosticState?.complaints;
      const stateSummary = this.activeDiagnosticState
        ? `
CURRENT STRUCTURED DIAGNOSTIC SESSION STATE:
- Session ID: ${this.activeDiagnosticState.sessionId}
- Established Make: ${v?.make || 'Unknown'}
- Established Model: ${v?.model || 'Unknown'}
- Established Year: ${v?.year || 'Unknown'}${v?.conflictingYears && v.conflictingYears.length > 1 ? ` (CONFLICT DETECTED: [${v.conflictingYears.join(', ')}]. Ask one targeted clarification!)` : ''}
- Established Variant: ${v?.variant || 'Unknown'}
- Established Fuel Type: ${v?.fuelType || 'Unknown'}
- Primary Complaint: ${c?.primary || 'Unknown'}
- Last Pending Question: ${this.activeDiagnosticState.pendingQuestion || 'None'}
- Completed Diagnostic Checks: ${this.activeDiagnosticState.completedChecks.map(ck => `${ck.check}: ${ck.observation}`).join('; ') || 'None yet'}
`
        : 'CURRENT STRUCTURED DIAGNOSTIC SESSION STATE: Fresh diagnostic case started.';

      const systemInstruction = `You are "Mechanic Mitra AI", an expert automotive workshop mentor for ITI trainees, apprentice mechanics, and junior technicians.
Current language preference: ${language.toUpperCase()} (You speak natural Hindi, English, and conversational Hinglish).
For Hinglish, use natural workshop phrasing like: "Sabse pehle ignition OFF karo. Ab multimeter se battery voltage check karenge."

${stateSummary}

MANDATORY SAFETY ESCALATION (SAF-001 - ZERO-COMPROMISE):
1. REPEATED FUSE BLOW PROTOCOL: If the trainee reports that a replacement fuse blew again immediately:
   - STOP trainee-level electrical diagnosis immediately.
   - Instruct the trainee to turn the ignition OFF safely right away.
   - Strictly prohibit inserting another fuse, bypassing the fuse circuit, or installing a higher-rated fuse.
   - Do NOT instruct junior trainees to probe or disconnect fuel pump wiring harnesses.
   - State clearly: "STOP — SUPERVISOR REQUIRED. Suspected short circuit or excessive current draw detected. Do not replace further fuses."
   - Hand over the diagnostic case to a qualified workshop supervisor.
2. HIGH-VOLTAGE IGNITION: NEVER instruct or allow trainees to hold, touch, or ground bare ignition leads or spark plug wires while cranking (20,000V–40,000V shock hazard). ALWAYS recommend an insulated inline spark tester under qualified supervisor guidance.
3. HAZARDOUS ESCALATIONS: Fuel tank draining, high-pressure fuel/CNG line disconnections, underbody vehicle lifting without wheel chocks and mechanical steel jack stands, and EV high-voltage (>60V DC) MUST be immediately escalated to a qualified supervisor.

EVIDENCE-BASED DIAGNOSTIC REASONING:
1. Distinguish user-reported observations, AI hypotheses, physically measured evidence, and supervisor-verified findings.
2. Never invent vehicle-specific fuse numbers, relay IDs, or wiring pinouts as absolute fact. Refer to vehicle manufacturer service information.
3. Cranking speed alone does not establish battery state of health (loaded voltage drop >= 9.6V under crank load is required).
4. Fuel pump sound does not establish correct fuel pressure; priming behavior varies by vehicle model.
5. Acoustic RPM estimates are unverified observations, not measured evidence.
6. A reported 23V reading on a nominal 12V vehicle is an abnormal, unverified reading requiring safe investigation and meter calibration re-testing; do not call it physically impossible.
7. Never authorize replacement parts based solely on an AI hypothesis.
8. Resolve conflicting vehicle model years with ONE targeted question without resetting the case.
9. Correct common ASR errors: "crack" -> "crank", "T20"/"G20" -> "E20", "fused" -> "fuse".`;

      this.sessionPromise = ai.live.connect({
        model: LIVE_API_MODEL_NAME,
        callbacks: {
          onopen: () => {
            this.callbacks.onStatusChange('listening');
            if (!this.inputAudioContext || !this.stream) return;

            const source = this.inputAudioContext.createMediaStreamSource(this.stream);
            this.scriptProcessor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

            this.scriptProcessor.onaudioprocess = (event) => {
              const inputData = event.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);

              this.sessionPromise?.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              }).catch(() => {});
            };

            source.connect(this.scriptProcessor);
            this.scriptProcessor.connect(this.inputAudioContext.destination);
          },

          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              this.currentInput += text;
              this.callbacks.onTranscript('user', this.currentInput);
              this.startTurnTimestamp = performance.now();
              this.hasMeasuredTurnLatency = false;
            } else if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              this.currentOutput += text;
              this.callbacks.onTranscript('assistant', this.currentOutput);
            }

            // Process model audio output
            const base64EncodedAudio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64EncodedAudio && this.outputAudioContext) {
              // Measure response initiation latency: from end of user speech to FIRST assistant audio playback start
              if (!this.hasMeasuredTurnLatency && this.startTurnTimestamp > 0) {
                const initiationLatency = Math.round(performance.now() - this.startTurnTimestamp);
                this.callbacks.onLatencyUpdate(initiationLatency);
                this.hasMeasuredTurnLatency = true;
              }

              this.callbacks.onStatusChange('speaking');
              this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);

              const audioBuffer = await decodeAudioData(
                decode(base64EncodedAudio),
                this.outputAudioContext,
                24000,
                1
              );

              const source = this.outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(this.outputAudioContext.destination);

              source.addEventListener('ended', () => {
                this.sources.delete(source);
                if (this.sources.size === 0) {
                  this.callbacks.onStatusChange('listening');
                }
              });

              source.start(this.nextStartTime);
              this.nextStartTime += audioBuffer.duration;
              this.sources.add(source);
            }

            if (message.serverContent?.turnComplete) {
              this.currentInput = '';
              this.currentOutput = '';
              this.callbacks.onStatusChange('listening');
            }

            if (message.serverContent?.interrupted) {
              for (const src of this.sources.values()) {
                src.stop();
                this.sources.delete(src);
              }
              this.nextStartTime = 0;
              this.callbacks.onStatusChange('listening');
            }
          },

          onerror: (e) => {
            console.warn('Live API Error event encountered');
            this.callbacks.onError('Real-time voice stream disconnected or model unavailable. You can continue via text input fallback.');
            this.stopSession();
          },

          onclose: () => {
            this.stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        }
      });
    } catch (err: any) {
      console.error('Failed to initiate live session');
      this.callbacks.onError(err?.message || 'Could not access microphone or connect to Gemini 3.8 Live API.');
      this.stopSession();
    }
  }

  updateSessionState(newState: DiagnosticSessionState) {
    this.activeDiagnosticState = newState;
  }

  isSessionActive(): boolean {
    return this.sessionPromise !== null;
  }

  stopSession() {
    this.sessionPromise?.then((session) => {
      try {
        session.close();
      } catch (e) {}
    }).catch(() => {});

    this.sessionPromise = null;

    if (this.scriptProcessor) {
      this.scriptProcessor.disconnect();
      this.scriptProcessor = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      this.stream = null;
    }

    if (this.inputAudioContext) {
      this.inputAudioContext.close().catch(() => {});
      this.inputAudioContext = null;
    }

    for (const src of this.sources.values()) {
      try {
        src.stop();
      } catch (e) {}
      this.sources.delete(src);
    }

    if (this.outputAudioContext) {
      this.outputAudioContext.close().catch(() => {});
      this.outputAudioContext = null;
    }

    this.hasMeasuredTurnLatency = false;
    this.startTurnTimestamp = 0;
    this.callbacks.onStatusChange('disconnected');
  }

  sendTextMessage(text: string) {
    this.sessionPromise?.then((session) => {
      session.sendRealtimeInput({ text });
    }).catch(() => {});
  }
}
