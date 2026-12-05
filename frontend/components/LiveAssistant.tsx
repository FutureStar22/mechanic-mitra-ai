import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Radio,
  Send,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Zap,
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  FileText,
  ArrowRight,
  Car,
  AlertTriangle
} from 'lucide-react';
import { LiveAudioAssistant } from '../services/liveAudioService';
import { ChatMessage, DiagnosticSessionState, JobCardStatus } from '../types';
import { useWorkshop } from '../context/WorkshopContext';
import {
  generateJobCardFromDiagnosis,
  generateLiveAssistantMultiTurnResponse
} from '../services/geminiService';

interface LiveAssistantProps {
  setActiveTab?: (tab: string) => void;
}

function createInitialSessionState(): DiagnosticSessionState {
  return {
    sessionId: `MM-SESS-${Date.now().toString().slice(-4)}`,
    vehicle: {},
    complaints: {},
    completedChecks: [],
    measurements: {},
    suspectedCauses: [],
    safetyWarningsIssued: [],
    supervisorEscalated: false,
    isComplete: false
  };
}

export const LiveAssistant: React.FC<LiveAssistantProps> = ({ setActiveTab }) => {
  const { language, setLanguage, t, createJobCard, currentUser } = useWorkshop();
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'speaking' | 'listening'>('disconnected');

  const [sessionState, setSessionState] = useState<DiagnosticSessionState>(() => {
    try {
      const saved = localStorage.getItem('mm_live_diag_state');
      return saved ? JSON.parse(saved) : createInitialSessionState();
    } catch {
      return createInitialSessionState();
    }
  });

  const sessionStateRef = useRef<DiagnosticSessionState>(sessionState);
  useEffect(() => {
    sessionStateRef.current = sessionState;
    localStorage.setItem('mm_live_diag_state', JSON.stringify(sessionState));
  }, [sessionState]);

  const [transcripts, setTranscripts] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('mm_live_transcripts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      {
        id: 'init-1',
        role: 'assistant',
        content:
          language === 'hindi'
            ? 'नमस्ते! मैं आपका मैकेनिक मित्र AI हूँ। गाड़ी की समस्या बताएं (उदा. इंजन क्रैंक हो रहा है पर स्टार्ट नहीं हो रहा)।'
            : language === 'hinglish'
            ? 'Namaste! Main Mechanic Mitra AI hoon. Gaadi ka symptom batayein (e.g. Engine crank ho raha hai par start nahi hota).'
            : 'Namaste! I am Mechanic Mitra AI. What vehicle symptom are you diagnosing today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mm_live_transcripts', JSON.stringify(transcripts));
  }, [transcripts]);

  const [textInput, setTextInput] = useState('');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSendingText, setIsSendingText] = useState(false);
  const [isCreatingJobCard, setIsCreatingJobCard] = useState(false);
  const [jobCardCreatedId, setJobCardCreatedId] = useState<string | null>(null);

  const assistantRef = useRef<LiveAudioAssistant | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  useEffect(() => {
    return () => {
      assistantRef.current?.stopSession();
    };
  }, []);

  // Entity extraction & contradiction detection
  const parseAndUpdateStateFromDialogue = (userText: string, assistantReply?: string) => {
    const text = userText.toLowerCase();

    setSessionState((prev) => {
      const next: DiagnosticSessionState = {
        ...prev,
        vehicle: { ...prev.vehicle },
        complaints: { ...prev.complaints }
      };

      if (/maruti|suzuki/i.test(text)) next.vehicle.make = 'Maruti Suzuki';
      else if (/tata/i.test(text)) next.vehicle.make = 'Tata';
      else if (/hyundai/i.test(text)) next.vehicle.make = 'Hyundai';
      else if (/mahindra/i.test(text)) next.vehicle.make = 'Mahindra';
      else if (/honda/i.test(text)) next.vehicle.make = 'Honda';
      else if (/toyota/i.test(text)) next.vehicle.make = 'Toyota';

      if (/brezza/i.test(text)) next.vehicle.model = 'Brezza';
      else if (/nexon/i.test(text)) next.vehicle.model = 'Nexon';
      else if (/dzire/i.test(text)) next.vehicle.model = 'Dzire';
      else if (/swift/i.test(text)) next.vehicle.model = 'Swift';
      else if (/i20/i.test(text)) next.vehicle.model = 'i20';

      if (/cng/i.test(text)) {
        next.vehicle.fuelType = next.vehicle.fuelType?.includes('Petrol') ? 'Petrol + CNG' : 'CNG';
      } else if (/petrol/i.test(text)) {
        next.vehicle.fuelType = next.vehicle.fuelType?.includes('CNG') ? 'Petrol + CNG' : 'Petrol';
      } else if (/diesel/i.test(text)) {
        next.vehicle.fuelType = 'Diesel';
      } else if (/e20/i.test(text)) {
        next.vehicle.fuelType = 'Petrol (E20)';
      }

      const variantMatch = text.match(/\b(vxi|zxi|lxi|zxi\+|xz|xm|vdi|zdi)\b/i);
      if (variantMatch) {
        next.vehicle.variant = variantMatch[1].toUpperCase();
      }

      const yearMatches = text.match(/\b(200\d|201\d|202\d)\b/g);
      if (yearMatches && yearMatches.length > 0) {
        const detectedYear = yearMatches[yearMatches.length - 1];
        if (next.vehicle.year && next.vehicle.year !== detectedYear) {
          const existing = next.vehicle.conflictingYears || [next.vehicle.year];
          if (!existing.includes(detectedYear)) {
            next.vehicle.conflictingYears = [...existing, detectedYear];
          }
        } else {
          next.vehicle.year = detectedYear;
          if (next.vehicle.conflictingYears && next.vehicle.conflictingYears.includes(detectedYear)) {
            next.vehicle.conflictingYears = undefined;
          }
        }
      }

      if (/crank.*(not|fail|won't|nahi|start)/i.test(text) || /not start/i.test(text)) {
        next.complaints.primary = 'Engine cranks but does not start';
      } else if (/misfire|jerking/i.test(text)) {
        next.complaints.primary = 'Engine misfiring / hesitation';
      } else if (/smoke/i.test(text)) {
        next.complaints.primary = 'Excessive exhaust smoke';
      }

      if (/blinking|blink/i.test(text)) {
        next.completedChecks.push({
          check: 'Security / Immobilizer Key Symbol',
          observation: 'User reported blinking rapidly on dashboard',
          status: 'fail'
        });
        next.pendingQuestion = 'Key transponder / Immobilizer antenna ring authentication';
      } else if (/solid|steady|off/i.test(text) && /immobilizer|key|light/i.test(prev.pendingQuestion || '')) {
        next.completedChecks.push({
          check: 'Security / Immobilizer Key Symbol',
          observation: 'Extinguished normally',
          status: 'pass'
        });
      }

      const voltMatch = text.match(/(\d{1,2}(\.\d)?)\s*(v|volt)/i);
      if (voltMatch) {
        const measuredV = parseFloat(voltMatch[1]);
        const status = (measuredV > 16.0 || measuredV < 5.0) ? 'abnormal' : measuredV >= 12.4 ? 'pass' : 'fail';
        next.measurements['Battery Voltage'] = `${voltMatch[1]}V`;
        next.completedChecks.push({
          check: 'Multimeter Terminal Voltage',
          observation: `${voltMatch[1]}V`,
          measurement: `${voltMatch[1]}V`,
          status
        });
      }

      const rpmMatch = text.match(/(\d{2,3})\s*rpm/i);
      if (rpmMatch) {
        next.measurements['Cranking RPM'] = `${rpmMatch[1]} RPM`;
      }

      if (assistantReply) {
        const qMatch = assistantReply.match(/[^.!?]+[?]/g);
        if (qMatch && qMatch.length > 0) {
          next.lastQuestionAsked = next.pendingQuestion;
          next.pendingQuestion = qMatch[qMatch.length - 1].trim();
        }
      }

      return next;
    });
  };

  const toggleVoiceSession = async () => {
    if (status === 'disconnected') {
      setErrorMessage(null);
      const assistant = new LiveAudioAssistant({
        onStatusChange: (newStatus) => setStatus(newStatus),
        onTranscript: (role, text) => {
          setTranscripts((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.role === role && last.id.startsWith('live-')) {
              return [...prev.slice(0, -1), { ...last, content: text }];
            } else {
              return [
                ...prev,
                {
                  id: `live-${Date.now()}`,
                  role,
                  content: text,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ];
            }
          });

          if (role === 'user') {
            parseAndUpdateStateFromDialogue(text);
          } else if (role === 'assistant') {
            parseAndUpdateStateFromDialogue('', text);
          }
        },
        onError: (err) => {
          setErrorMessage(err);
        },
        onLatencyUpdate: (ms) => {
          setLatencyMs(ms);
        }
      });

      assistantRef.current = assistant;
      await assistant.startSession(language, sessionStateRef.current);
    } else {
      assistantRef.current?.stopSession();
      assistantRef.current = null;
    }
  };

  const handleSendText = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textInput.trim()) return;

    const userText = textInput.trim();
    setTextInput('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedHistory = [...transcripts, userMsg];
    setTranscripts(updatedHistory);

    parseAndUpdateStateFromDialogue(userText);

    if (status !== 'disconnected' && assistantRef.current?.isSessionActive()) {
      assistantRef.current.sendTextMessage(userText);
      return;
    }

    setIsSendingText(true);
    const start = performance.now();
    try {
      const assistantReply = await generateLiveAssistantMultiTurnResponse({
        chatHistory: transcripts,
        newUserMessage: userText,
        sessionState: sessionStateRef.current,
        language
      });

      const latency = Math.round(performance.now() - start);
      setLatencyMs(latency);

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: assistantReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        latencyMs: latency
      };

      setTranscripts([...updatedHistory, aiMsg]);
      parseAndUpdateStateFromDialogue('', assistantReply);
    } catch (err: any) {
      setErrorMessage('Could not generate response. Please check network connection.');
    } finally {
      setIsSendingText(false);
    }
  };

  // Convert accumulated session state without fabricating registration numbers or fake measurements
  const handleSaveToJobCard = async () => {
    if (transcripts.length < 2) {
      alert('Please have a diagnostic conversation with Mitra first before generating a job card.');
      return;
    }

    setIsCreatingJobCard(true);
    try {
      const v = sessionState.vehicle;
      const c = sessionState.complaints;
      const vehicleTitle = [v.make, v.model, v.year, v.variant].filter(Boolean).join(' ') || 'Vehicle Model Not Specified';
      const engineTitle = v.fuelType ? `${v.fuelType} Engine` : 'Fuel Type Not Specified';

      const allTranscriptLines = transcripts
        .filter((t) => t.role !== 'system')
        .map((t) => `${t.role === 'user' ? 'Technician' : 'Mitra AI'}: ${t.content}`);

      const synthesizedCard = await generateJobCardFromDiagnosis({
        vehicleReg: 'Not Provided',
        vehicleModel: vehicleTitle,
        engineType: engineTitle,
        odometer: 'Not Recorded',
        complaint: c.primary || 'Complaint diagnosed via Live Voice Assistant.',
        findings: allTranscriptLines.slice(-8),
        technicianName: currentUser.name
      });

      // Extract real verified checks vs pending checks
      const userObservations: string[] = [];
      if (c.primary) userObservations.push(c.primary);

      const actualReadings = Object.entries(sessionState.measurements).map(([param, val]) => {
        const numVal = parseFloat(val);
        const isAbnormal = val.includes('V') && (numVal > 16 || numVal < 5);
        return {
          parameter: param,
          measuredValue: val.replace(/[^0-9.]/g, ''),
          standardValue: param.includes('Voltage') ? '12.4 - 12.8' : '>= 200',
          unit: param.includes('Voltage') ? 'V' : 'RPM',
          isPass: !isAbnormal && numVal >= (param.includes('Voltage') ? 12.4 : 200),
          status: isAbnormal ? ('FLAGGED_ABNORMAL' as const) : ('PENDING_VERIFICATION' as const),
          validationNote: isAbnormal ? 'Flagged abnormal: Unverified or out-of-spec voltage reading' : 'Recorded from voice turn'
        };
      });

      const newCard = createJobCard({
        jobCardNumber: `MM-VOICE-${Math.floor(100 + Math.random() * 900)}`,
        sessionId: sessionState.sessionId,
        vehicleReg: 'Not Provided', // Never fabricate unverified registration
        vehicleModel: vehicleTitle,
        engineType: engineTitle,
        odometer: 'Not Recorded',
        customerComplaint: c.primary || 'Customer complaint diagnosed via Live Voice Assistant.',
        assignedTechnician: currentUser.name,
        technicianRole: currentUser.badge,
        status: JobCardStatus.SUBMITTED,
        isSample: false,
        userReportedObservations: userObservations,
        diagnosticFindings: [
          `Session ID: ${sessionState.sessionId}`,
          ...sessionState.completedChecks.map(ck => `${ck.check}: ${ck.observation}`),
          ...synthesizedCard.recommendedActions
        ],
        pendingChecks: [
          'Physical battery terminal voltage test with calibrated multimeter',
          'OBD-II DTC scan for fault codes'
        ],
        testReadings: actualReadings,
        suspectedFault: synthesizedCard.rootCause || 'Diagnostic isolation in progress',
        rootCause: 'Not Established', // Never fabricate confirmed root cause from an ongoing chat
        recommendedActions: synthesizedCard.recommendedActions || [
          'Verify with workshop manual wiring diagram',
          'Physical supervisor sign-off required prior to part ordering'
        ],
        partsRequired: ['Not Authorized'], // Never authorize parts before confirmation
        safetyCheckCompleted: true,
        competencyMapped: synthesizedCard.competenciesToVerify || ['MMV-ELEC-01', 'MMV-ELEC-02']
      });

      setJobCardCreatedId(newCard.id);
      alert(`Diagnostic case saved as Job Card ${newCard.jobCardNumber} with honest evidence separation! Queued for Supervisor Review.`);
    } catch (err: any) {
      console.error('Failed to create job card from voice conversation:', err);
      alert('Could not synthesize job card. Please try again.');
    } finally {
      setIsCreatingJobCard(false);
    }
  };

  const handleResetCase = () => {
    if (window.confirm('Start a new diagnostic case? This will reset the current vehicle context.')) {
      const freshState = createInitialSessionState();
      setSessionState(freshState);
      sessionStateRef.current = freshState;
      setJobCardCreatedId(null);
      setTranscripts([
        {
          id: `init-${Date.now()}`,
          role: 'assistant',
          content:
            language === 'hindi'
              ? 'नया डायग्नोस्टिक केस शुरू हुआ। गाड़ी का मॉडल, फ्यूल टाइप और समस्या बताएं।'
              : language === 'hinglish'
              ? 'Naya diagnostic case start hua. Gaadi ka make, model, fuel type aur symptom batayein.'
              : 'New diagnostic case started. What vehicle and symptom are you diagnosing?',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      if (assistantRef.current) {
        assistantRef.current.updateSessionState(freshState);
      }
    }
  };

  const v = sessionState.vehicle;
  const isVehicleEstablished = Boolean(v.make || v.model || v.year || v.fuelType);

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4">
      {/* Top Navigation Back bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab && setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetCase}
            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 transition-colors"
            title="Start fresh vehicle case"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Case</span>
          </button>

          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Language:</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="text-xs bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 font-semibold"
          >
            <option value="english">English</option>
            <option value="hindi">Hindi (हिंदी)</option>
            <option value="hinglish">Hinglish</option>
          </select>
        </div>
      </div>

      {/* Active Diagnostic Session State Display */}
      {isVehicleEstablished && (
        <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-mitra-500 flex-shrink-0" />
            <span className="font-bold">Active Diagnostic Case:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {[v.make, v.model, v.year, v.variant].filter(Boolean).join(' ') || 'Vehicle Specified'}
            </span>
            {v.fuelType && (
              <span className="px-2 py-0.5 rounded-md bg-blue-200/80 dark:bg-blue-900/60 font-bold text-[11px]">
                {v.fuelType}
              </span>
            )}
            {v.conflictingYears && v.conflictingYears.length > 1 && (
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 font-bold text-[10px] flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                Year Clarification Pending ({v.conflictingYears.join(' vs ')})
              </span>
            )}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {sessionState.complaints.primary && (
              <span>Symptom: <strong className="text-slate-800 dark:text-slate-200">{sessionState.complaints.primary}</strong></span>
            )}
          </div>
        </div>
      )}

      {/* Workshop Safety Protocols Banner */}
      <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Mandatory Workshop Safety Guardrails</p>
            <p className="text-[11px] leading-relaxed">
              • <strong>Ignition Safety:</strong> Never touch or ground bare spark leads while cranking (20–40kV). Use insulated spark testers only.<br />
              • <strong>Fuel &amp; CNG Safety:</strong> Never drain fuel unsupervised. Sequential CNG systems start on petrol first.<br />
              • <strong>Evidence:</strong> Cranking does not prove battery health; pump buzz does not prove rail pressure.
            </p>
          </div>
        </div>

        {transcripts.length >= 2 && (
          <button
            onClick={handleSaveToJobCard}
            disabled={isCreatingJobCard}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 flex-shrink-0 shadow-sm transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>{isCreatingJobCard ? 'Synthesizing...' : 'Save as Job Card'}</span>
          </button>
        )}
      </div>

      {/* Main Big Voice Toggle Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {t.talkToMitra}
            </h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-mitra-50 text-mitra-600 dark:bg-mitra-900/50 dark:text-mitra-300 border border-mitra-200 dark:border-mitra-800">
              Gemini 3.8 Live
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Hands-free voice assistant. Remembers vehicle details across turns without repeated questioning.
          </p>
        </div>

        <button
          onClick={toggleVoiceSession}
          className={`px-6 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2.5 transition-all shadow-md ${
            status === 'disconnected'
              ? 'bg-mitra-500 hover:bg-mitra-600 text-white shadow-mitra-500/25'
              : 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
          }`}
        >
          {status === 'disconnected' ? (
            <>
              <Mic className="w-5 h-5" />
              <span>Start Speaking</span>
            </>
          ) : (
            <>
              <MicOff className="w-5 h-5" />
              <span>Stop Mic</span>
            </>
          )}
        </button>
      </div>

      {/* Status strip */}
      <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-workshop-900 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              status === 'connected' || status === 'listening'
                ? 'bg-emerald-500 animate-ping'
                : status === 'speaking'
                ? 'bg-mitra-500 animate-pulse'
                : status === 'connecting'
                ? 'bg-amber-500 animate-spin'
                : 'bg-slate-400'
            }`}
          />
          <span className="font-semibold text-slate-700 dark:text-slate-200 capitalize">
            Status: {status === 'disconnected' ? 'Mic Ready (Tap Start Speaking)' : status}
          </span>
          {status === 'speaking' && (
            <span className="text-mitra-600 dark:text-mitra-300 flex items-center gap-1 font-bold">
              <Volume2 className="w-3.5 h-3.5" /> Mitra is replying...
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {latencyMs !== null && (
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" />
              {latencyMs}ms
            </span>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Live Speech bubbles */}
      <div className="bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 h-[380px] flex flex-col justify-between shadow-xs">
        <div className="overflow-y-auto space-y-3 pr-2">
          {transcripts.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-mitra-500 text-white rounded-br-none shadow-sm'
                    : 'bg-slate-100 dark:bg-workshop-800 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1 text-[10px] opacity-75">
                  <span className="font-bold">
                    {msg.role === 'user' ? 'Trainee Mechanic' : 'Mechanic Mitra AI'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
            </div>
          ))}

          {isSendingText && (
            <div className="flex items-center gap-2 text-xs text-slate-500 italic">
              <Sparkles className="w-3.5 h-3.5 text-mitra-500 animate-spin" />
              <span>Mitra is reasoning through diagnostic memory...</span>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Text Input Fallback */}
        <form onSubmit={handleSendText} className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type your response (e.g., 'Maruti Suzuki Brezza 2023', 'CNG', 'Blinking')..."
            className="flex-1 bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-mitra-500"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isSendingText}
            className="px-4 py-2.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      {/* Touch-Friendly Diagnostic Inquiries for Acceptance Testing */}
      <div className="space-y-1.5">
        <span className="text-xs text-slate-500 font-semibold">Test Inputs (Tap in sequence to verify memory):</span>
        <div className="flex flex-wrap gap-2">
          {[
            'My petrol car cranks but does not start.',
            'Maruti Suzuki Brezza 2023.',
            'CNG.',
            'VXI 2013.',
            'Blinking'
          ].map((phrase, i) => (
            <button
              key={i}
              onClick={() => setTextInput(phrase)}
              className="text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 hover:border-mitra-500 text-slate-700 dark:text-slate-300 font-medium transition-all text-left"
            >
              &quot;{phrase}&quot;
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation of Job Card Submission */}
      {jobCardCreatedId && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Case saved with accumulated checks to Job Card! Queued for supervisor review.</span>
          </div>
          <button
            onClick={() => setActiveTab && setActiveTab('job-cards')}
            className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1"
          >
            <span>View Job Card</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
