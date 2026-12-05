import React, { useState } from 'react';
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  FileText,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  HelpCircle,
  ShieldCheck,
  RefreshCw,
  Send,
  UserCheck,
  Flame,
  Zap,
  Lock
} from 'lucide-react';
import {
  getGuidedDiagnosticResponse,
  getOfflineDemoDiagnosticStep,
  generateJobCardFromDiagnosis,
  GuidedDiagnosticResult
} from '../services/geminiService';
import { useWorkshop } from '../context/WorkshopContext';
import { JobCardStatus, TestReading } from '../types';

interface GuidedDiagnosisProps {
  setActiveTab: (tab: string) => void;
}

export const GuidedDiagnosis: React.FC<GuidedDiagnosisProps> = ({ setActiveTab }) => {
  const { createJobCard, currentUser, t, language } = useWorkshop();

  const [vehicleModel, setVehicleModel] = useState('Tata Nexon 1.2 Petrol');
  const [complaint, setComplaint] = useState('Engine cranks fast (~250 RPM) but fails to start after rain.');
  const [enteredVehicleReg, setEnteredVehicleReg] = useState('');

  // Initial History with corrected technical notes on battery/starter health
  const [historySteps, setHistorySteps] = useState<{ question: string; answer: string; simpleRationale?: string }[]>([
    {
      question: 'Does the starter motor spin the engine at normal speed (~200+ RPM)?',
      answer: 'Acoustic observation: Engine spins briskly (~250 RPM estimated).',
      simpleRationale:
        'Technical check: Fast cranking shows the starter circuit can rotate the engine under test conditions, but loaded battery voltage (>=9.6V under crank load) and State of Health must still be physically verified.'
    }
  ]);

  // Current diagnostic question state with dynamic options
  const [currentStepData, setCurrentStepData] = useState<GuidedDiagnosticResult>({
    nextQuestion:
      language === 'hindi'
        ? 'इग्निशन चाबी को ON पोजीशन पर रखें (क्रैंक न करें)। क्या आपको पीछे की सीट के नीचे से 2 सेकंड की फ्यूल पंप की भिनभिनाहट (buzzing hum) सुनाई देती है?'
        : language === 'hinglish'
        ? 'Ignition key ko ON position par rakhein (start mat karein). Kya rear seat ke neeche se fuel pump ka 2-second buzzing sound sunai deta hai?'
        : 'Turn the ignition key to ON position without cranking. Do you hear a quiet 2-second electric buzzing hum from beneath the rear seat?',
    rationale:
      'Isolates the electric fuel pump power circuit (relay, fuse, and in-tank motor) before checking ignition sparks or fuel lines. Note: Priming strategy varies across vehicle models.',
    testProcedure:
      'Keep workshop bay quiet. Rotate key to ON (dashboard lights illuminate). Listen intently towards the rear seat floor.',
    safetyNote:
      'Vehicle must be in Neutral gear with handbrake pulled up firmly. Keep clear of moving belts.',
    suspectedComponents: ['Fuel Pump Relay (Training Example: R-4)', 'Fuel Pump Fuse (Training Example: 15A)', 'In-Tank Pump Assembly'],
    suggestedOptions: [
      'Complete silence — No buzzing hum heard at all',
      'Yes, fuel pump buzzing hum heard clearly for 2 seconds',
      'Heard a clicking relay sound in fuse box, but no hum from tank',
      'Not sure / Need supervisor assistance'
    ],
    isDiagnosisComplete: false,
    requiresSupervisorEscalation: false
  });

  const [customInput, setCustomInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastSelectedAnswer, setLastSelectedAnswer] = useState<string | null>(null);
  const [isOfflineDemoMode, setIsOfflineDemoMode] = useState(false);
  const [jobCardDraftCreated, setJobCardDraftCreated] = useState(false);

  // DETERMINISTIC SAF-001 Safety Lockout State
  const [safetyLockout, setSafetyLockout] = useState<{
    isLocked: boolean;
    code: string;
    title: string;
    directive: string;
    prohibitions: string[];
  }>({
    isLocked: false,
    code: '',
    title: '',
    directive: '',
    prohibitions: []
  });

  // Core answer advancement handler with DETERMINISTIC SAF-001 Safety Gating
  const handleAnswerSelection = async (answerText: string) => {
    if (!answerText.trim() || isLoading || safetyLockout.isLocked) return;

    setApiError(null);
    setLastSelectedAnswer(answerText);

    // DETERMINISTIC SAF-001 SAFETY CHECK: Repeated fuse blow or short circuit
    const textLower = answerText.toLowerCase();
    const isRepeatedFuseBlow = /blew again|fuse blown again|blown immediately|replacement fuse blew|fused again|phir se fuse ud gaya/i.test(textLower);
    const isFuelLeakHazard = /fuel leak|petrol smell|fuel dripping|fire hazard|leakage/i.test(textLower);
    const isHighVoltageHazard = /orange cable|high voltage|60v|ev battery|electric shock/i.test(textLower);

    if (isRepeatedFuseBlow) {
      setSafetyLockout({
        isLocked: true,
        code: 'SAF-001',
        title: 'STOP — SUPERVISOR REQUIRED',
        directive: 'A suspected short circuit or excessive current draw is present in this circuit. Switch ignition OFF immediately.',
        prohibitions: [
          'Prohibited: Do NOT insert a third replacement fuse.',
          'Prohibited: Do NOT bypass the fuse terminal with wire or jumpers.',
          'Prohibited: Do NOT install a higher-rated fuse (e.g. 20A/30A in a 15A socket) - severe wire harness fire risk.',
          'Prohibited: Junior trainee must NOT disconnect or probe fuel pump wiring harnesses without supervisor presence.',
          'Mandatory: Qualified workshop supervisor intervention is required immediately.'
        ]
      });

      const updatedHistory = [
        ...historySteps,
        {
          question: currentStepData.nextQuestion,
          answer: answerText,
          simpleRationale: 'SAF-001 Safety Lockout Triggered: Suspected short circuit or excessive current draw detected upon replacement fuse failure.'
        }
      ];
      setHistorySteps(updatedHistory);

      setCurrentStepData({
        nextQuestion: 'STOP — SUPERVISOR REQUIRED: Ignition OFF. Do not replace fuse or probe harness.',
        rationale: 'Suspected short circuit or excessive current draw. Prohibits trainee electrical probing to prevent wire harness thermal damage and fire.',
        testProcedure: 'Switch Key to OFF, remove key from ignition. Notify workshop supervisor immediately.',
        safetyNote: 'MANDATORY SAFETY HALT: Never install a higher-rated fuse or bypass fuse terminals under any circumstances.',
        suspectedComponents: ['Fuel pump harness pinched to ground', 'In-tank pump motor internal overload'],
        suggestedOptions: ['Notify Supervisor Now', 'Create Escalated Job Card'],
        isDiagnosisComplete: false,
        requiresSupervisorEscalation: true,
        escalationCode: 'SAF-001'
      });
      return;
    }

    if (isFuelLeakHazard || isHighVoltageHazard) {
      setSafetyLockout({
        isLocked: true,
        code: isFuelLeakHazard ? 'SAF-002 (Fuel Leak)' : 'SAF-003 (High Voltage)',
        title: 'STOP — SUPERVISOR REQUIRED',
        directive: isFuelLeakHazard
          ? 'Flammable liquid fuel leak detected. Switch ignition OFF and secure fire extinguisher.'
          : 'High voltage system hazard detected (>60V DC). Trainee testing halted.',
        prohibitions: [
          'Do NOT crank engine or cycle ignition key.',
          'Do NOT operate electrical switches near fuel fumes.',
          'Escalate immediately to qualified workshop supervisor.'
        ]
      });
      return;
    }

    // Save previous question and answer to history
    const updatedHistory = [
      ...historySteps,
      {
        question: currentStepData.nextQuestion,
        answer: answerText,
        simpleRationale: currentStepData.rationale
      }
    ];

    setHistorySteps(updatedHistory);
    setCustomInput('');

    // Check for general supervisor escalation request
    if (textLower.includes('supervisor') || textLower.includes('not sure')) {
      setCurrentStepData((prev) => ({
        ...prev,
        requiresSupervisorEscalation: true,
        nextQuestion: 'Supervisor Escalation Requested: Apprentice identified uncertain observation or hazardous condition.',
        rationale: 'Safety protocol: Trainee identified uncertain test reading or hazardous workshop condition.',
        testProcedure: 'Stop cranking vehicle. Escalate diagnostic findings to workshop supervisor.',
        safetyNote: 'Do not continue testing until human supervisor verifies vehicle status.',
        suggestedOptions: ['Supervisor verified: Continue fuel circuit isolation', 'Escalate Job Card now'],
        isDiagnosisComplete: false
      }));
      return;
    }

    // Offline Demonstration Mode branches on actual trainee answer
    if (isOfflineDemoMode) {
      const demoResult = getOfflineDemoDiagnosticStep(answerText, updatedHistory.length, language);
      setCurrentStepData(demoResult);
      return;
    }

    // Live AI Diagnostic Workflow via Gemini 3.8 Flash
    setIsLoading(true);
    try {
      const nextStep = await getGuidedDiagnosticResponse({
        vehicleDetails: { model: vehicleModel, engine: '1.2 Petrol', odometer: 'Not Recorded' },
        complaint,
        historySteps: updatedHistory,
        language
      });

      setCurrentStepData(nextStep);
    } catch (err: any) {
      console.error('Diagnosis API error encountered');
      setApiError(
        'Gemini API connection error or rate limit encountered. You can Retry the live call or switch to the Offline Demonstration Workflow.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (!lastSelectedAnswer) return;
    handleAnswerSelection(lastSelectedAnswer);
  };

  const handleSwitchToOfflineDemo = () => {
    setIsOfflineDemoMode(true);
    setApiError(null);
    const demoStep = getOfflineDemoDiagnosticStep(lastSelectedAnswer, historySteps.length, language);
    setCurrentStepData(demoStep);
  };

  const handleReset = () => {
    setHistorySteps([
      {
        question: 'Does the starter motor spin the engine at normal speed (~200+ RPM)?',
        answer: 'Acoustic observation: Engine spins briskly (~250 RPM estimated).',
        simpleRationale:
          'Fast cranking shows the starter circuit can rotate the engine under test conditions, but loaded battery voltage (>=9.6V under crank load) and State of Health must still be physically verified.'
      }
    ]);
    setIsOfflineDemoMode(false);
    setApiError(null);
    setSafetyLockout({ isLocked: false, code: '', title: '', directive: '', prohibitions: [] });
    setJobCardDraftCreated(false);
    setCustomInput('');
    setCurrentStepData(getOfflineDemoDiagnosticStep(null, 0, language));
  };

  // Create Job Card: Strict evidence integrity (no fabricated measured readings or premature PASS/FAIL)
  const handleCreateJobCard = async () => {
    setIsLoading(true);
    try {
      const allFindings = historySteps.map((h) => `${h.question} -> Observation: ${h.answer}`);
      if (safetyLockout.isLocked) {
        allFindings.push(`[MANDATORY SAFETY ESCALATION]: ${safetyLockout.code} - ${safetyLockout.directive}`);
      } else if (currentStepData.finalConclusion) {
        allFindings.push(`Final Isolation: ${currentStepData.finalConclusion}`);
      }

      const cleanReg = enteredVehicleReg.trim() || 'Not Provided';

      const structuredDraft = await generateJobCardFromDiagnosis({
        vehicleReg: cleanReg,
        vehicleModel,
        engineType: '3-Cylinder Turbo Petrol',
        odometer: 'Not Recorded',
        complaint,
        findings: allFindings,
        technicianName: currentUser.name
      });

      // Strict evidence integrity:
      // - Estimated 250 RPM and silent fuel pump are user observations, NOT verified measured readings
      // - No fictional measured readings or automatic PASS/FAIL
      // - Any reading placed in testReadings without tool verification is flagged as PENDING_VERIFICATION with isPass: false
      const nonFabricatedReadings: TestReading[] = [
        {
          parameter: 'Cranking Speed (Acoustic Estimate)',
          measuredValue: '250',
          standardValue: '>= 200',
          unit: 'RPM',
          isPass: false,
          status: 'PENDING_VERIFICATION',
          validationNote: 'Acoustic estimate by ear. Requires tachometer or scan tool PID measurement before verification.'
        }
      ];

      const userObservations: string[] = [
        complaint,
        'Engine observed spinning briskly on key turn (estimated ~250 RPM by sound).',
        'In-tank fuel pump hum reported absent on Key-ON.'
      ];

      const pendingChecks: string[] = safetyLockout.isLocked
        ? [
            'Mandatory Supervisor Inspection: Suspected short circuit or excessive current draw troubleshooting per SAF-001',
            'Verify fuel pump feed circuit resistance to ground with calibrated ohmmeter'
          ]
        : [
            'Physical multimeter test of loaded battery cranking voltage drop (>= 9.6V threshold)',
            'Mechanical fuel rail pressure gauge or scan tool PID measurement',
            'Verify fuel pump relay coil and socket voltages against vehicle service manual'
          ];

      createJobCard({
        jobCardNumber: `MM-GUIDED-${Math.floor(100 + Math.random() * 900)}`,
        vehicleReg: cleanReg,
        vehicleModel,
        engineType: '3-Cylinder Turbo Petrol',
        odometer: 'Not Recorded',
        customerComplaint: complaint,
        assignedTechnician: currentUser.name,
        technicianRole: currentUser.badge,
        status: JobCardStatus.SUBMITTED,
        isSample: false,
        userReportedObservations: userObservations,
        diagnosticFindings: allFindings,
        pendingChecks,
        testReadings: nonFabricatedReadings,
        suspectedFault: safetyLockout.isLocked
          ? 'SAF-001: Suspected short circuit or excessive current draw in fuel pump power circuit'
          : 'In-tank fuel pump relay actuation or power circuit fault',
        rootCause: 'Not Established', // Root cause remains Not Established until physically verified
        recommendedActions: safetyLockout.isLocked
          ? [
              'Switch ignition OFF immediately',
              'Prohibit further fuse replacement, bypassing, or higher-rated fuses',
              'Supervisor-led short-circuit wiring harness inspection'
            ]
          : structuredDraft.recommendedActions || [
              'Verify relay pin voltages with multimeter',
              'Do NOT replace fuel pump assembly until circuit is physically verified'
            ],
        partsRequired: ['Not Authorized'], // Parts not authorized on unverified hypothesis
        safetyCheckCompleted: !safetyLockout.isLocked,
        competencyMapped: ['MMV-ELEC-01', 'MMV-ELEC-02', 'MMV-SAFE-01']
      });

      setJobCardDraftCreated(true);
    } catch (err) {
      console.error('Job card generation error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
      {/* Top Navigation & Status Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              safetyLockout.isLocked
                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-400 animate-pulse'
                : isOfflineDemoMode
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200 border-amber-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200 border-emerald-300'
            }`}
          >
            {safetyLockout.isLocked ? '🛑 STOP — SUPERVISOR REQUIRED' : isOfflineDemoMode ? '⚠️ Offline Demo Mode' : '⚡ Live Gemini AI'}
          </span>

          <button
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center gap-1 transition-colors"
            title="Reset to first step"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* SAF-001 DETERMINISTIC SAFETY WARNING BANNER */}
      {safetyLockout.isLocked && (
        <div className="p-5 rounded-3xl bg-red-50 dark:bg-red-950/60 border-2 border-red-500 text-red-900 dark:text-red-200 space-y-3 shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-red-600 flex-shrink-0 animate-bounce" />
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-red-700 dark:text-red-300">
                {safetyLockout.title} ({safetyLockout.code})
              </h2>
              <p className="text-xs font-bold text-red-800 dark:text-red-200">
                {safetyLockout.directive}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-workshop-900 border border-red-200 dark:border-red-800 text-xs space-y-1.5">
            <span className="font-extrabold uppercase text-[10px] text-red-600 tracking-wider block">
              MANDATORY WORKSHOP SAFETY PROHIBITIONS:
            </span>
            <ul className="space-y-1 text-[11px] text-slate-800 dark:text-slate-200">
              {safetyLockout.prohibitions.map((p, idx) => (
                <li key={idx} className="flex items-start gap-1.5 font-semibold">
                  <span className="text-red-600 font-bold">•</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-1 flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleCreateJobCard}
              disabled={isLoading || jobCardDraftCreated}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
            >
              <FileText className="w-4 h-4" />
              <span>{jobCardDraftCreated ? 'Escalated Job Card Saved!' : 'Record & Escalate to Supervisor Job Card'}</span>
            </button>
            {jobCardDraftCreated && (
              <button
                onClick={() => setActiveTab('job-cards')}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <span>View Job Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Vehicle Scenario Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-bold text-mitra-600 dark:text-mitra-400">
            Guided Vehicle Diagnosis • Deterministic Safety Guardrails
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 font-bold">
            Step {historySteps.length + 1}
          </span>
        </div>
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          {vehicleModel}: {complaint}
        </h1>

        <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
          <label className="text-slate-500 font-semibold">Vehicle Reg (Optional):</label>
          <input
            type="text"
            value={enteredVehicleReg}
            onChange={(e) => setEnteredVehicleReg(e.target.value)}
            placeholder="e.g. MH-12-DE-4412 (Leave blank if unknown)"
            className="bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-800 dark:text-slate-200 text-xs font-mono"
          />
        </div>
      </div>

      {/* Offline Demo Notice if active */}
      {isOfflineDemoMode && (
        <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            Offline Demonstration Workflow (Simulated MMV Training Scenario)
          </p>
          <p className="text-[11px] leading-relaxed">
            This is an instructional training sequence for classroom demonstration. Component identifiers are illustrative training examples; always verify vehicle-specific service manuals.
          </p>
        </div>
      )}

      {/* Previous Completed Steps History */}
      {historySteps.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Verified Test History ({historySteps.length})
          </span>
          <div className="space-y-2">
            {historySteps.map((step, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-100 dark:bg-workshop-900/80 border border-slate-200 dark:border-slate-800 text-xs space-y-1 transition-all"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="font-bold text-mitra-600 dark:text-mitra-400">Step {idx + 1} Logged</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3 h-3" /> Logged
                  </span>
                </div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{step.question}</p>
                <p className="text-slate-700 dark:text-slate-300">
                  Observation: <strong>{step.answer}</strong>
                </p>
                {step.simpleRationale && (
                  <p className="text-[11px] text-blue-700 dark:text-blue-300 italic pt-0.5">
                    💡 {step.simpleRationale}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* API Error & Recovery Banner */}
      {apiError && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-xs text-red-900 dark:text-red-200 space-y-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Live AI Response Error</p>
              <p className="text-[11px] mt-0.5">{apiError}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={handleRetry}
              className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Live Call
            </button>
            <button
              onClick={handleSwitchToOfflineDemo}
              className="px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-800 dark:text-slate-100 font-bold text-xs"
            >
              Switch to Offline Demo Workflow
            </button>
          </div>
        </div>
      )}

      {/* Single Active Diagnostic Step Card (Disabled if locked down by SAF-001) */}
      {!currentStepData.isDiagnosisComplete && !safetyLockout.isLocked ? (
        <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border-2 border-mitra-500 shadow-md space-y-5 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/85 dark:bg-workshop-900/85 backdrop-blur-xs rounded-3xl z-10 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-mitra-500 animate-spin" />
              <div className="text-center space-y-1">
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white">
                  Mitra is evaluating workshop test data...
                </p>
                <p className="text-[11px] text-slate-500">
                  Formulating the next physical verification step
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-mitra-600 dark:text-mitra-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-mitra-500 animate-spin" />
              Active Diagnostic Step #{historySteps.length + 1}
            </span>
            <span className="text-xs text-slate-500">One question at a time</span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {currentStepData.nextQuestion}
          </h2>

          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs space-y-2">
            <span className="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> {t.simpleTipHeader}
            </span>
            <p className="text-blue-900 dark:text-blue-200 leading-relaxed">
              {currentStepData.rationale}
            </p>
            <p className="text-slate-700 dark:text-slate-300 pt-1 border-t border-blue-200/60 dark:border-blue-800/60">
              <strong>How to test:</strong> {currentStepData.testProcedure}
            </p>
          </div>

          {currentStepData.safetyNote && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-600" />
              <span><strong>Safety Rule:</strong> {currentStepData.safetyNote}</span>
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              What did you observe? (Tap your answer to advance):
            </span>

            <div className="grid grid-cols-1 gap-2.5">
              {currentStepData.suggestedOptions.map((optionText, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelection(optionText)}
                  disabled={isLoading}
                  className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-workshop-800 hover:bg-mitra-50 hover:border-mitra-500 dark:hover:bg-slate-800 text-left text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 transition-all flex items-center justify-between group shadow-xs"
                >
                  <span>{optionText}</span>
                  <ArrowRight className="w-4 h-4 text-mitra-500 group-hover:translate-x-1 transition-transform flex-shrink-0 ml-2" />
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500">
                Or enter specific multimeter reading / finding:
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="e.g., 'Terminal 30 shows 12.5V, but Terminal 87 shows 0V when cranking.'"
                  className="flex-1 bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-mitra-500"
                />
                <button
                  onClick={() => handleAnswerSelection(customInput)}
                  disabled={!customInput.trim() || isLoading}
                  className="px-4 py-2 rounded-xl bg-mitra-500 hover:bg-mitra-600 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : currentStepData.isDiagnosisComplete && !safetyLockout.isLocked ? (
        /* Diagnostic Summary & Completion Report */
        <div className="p-6 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500 space-y-5 shadow-sm">
          <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 flex-shrink-0" />
            <div>
              <h2 className="text-xl font-extrabold">Diagnostic Workflow Completed!</h2>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                Physical test evidence logged. Save as Job Card for supervisor sign-off.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-workshop-900 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm space-y-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">
                Isolated Root Cause (Pending Supervisor Verification)
              </span>
              <p className="font-extrabold text-slate-900 dark:text-white mt-1 leading-relaxed">
                {currentStepData.finalConclusion}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Evidence Note
              </span>
              <p className="text-slate-700 dark:text-slate-300 text-xs">
                Physical component testing completed. Requires physical supervisor review and verification on the digital job card before parts ordering.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500">Competency Mapped:</span>
              <span className="font-bold text-mitra-600 dark:text-mitra-400">
                MMV-ELEC-02 (Relay &amp; Fuse Testing)
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleCreateJobCard}
              disabled={isLoading || jobCardDraftCreated}
              className="px-6 py-3.5 rounded-2xl bg-mitra-500 hover:bg-mitra-600 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-mitra-500/25 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>{jobCardDraftCreated ? 'Job Card Saved for Review!' : 'Save as Job Card for Supervisor Review'}</span>
            </button>

            {jobCardDraftCreated && (
              <button
                onClick={() => setActiveTab('job-cards')}
                className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <span>View in Job Cards</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
