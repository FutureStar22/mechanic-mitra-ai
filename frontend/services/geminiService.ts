import { GoogleGenAI, Type } from '@google/genai';
import { ChatMessage, DiagnosticSessionState } from '../types';

// Shared model constant for text reasoning and multimodal image analysis
export const GEMINI_MODEL = 'gemini-3.8-flash';

// Initialize with Vertex AI standard configuration as per guidelines.
// Sourced strictly from process.env.API_KEY without client exposure or logging.
const ai = new GoogleGenAI({
  apiKey: process.env.API_KEY,
  vertexai: true
});

export interface GuidedDiagnosticResult {
  nextQuestion: string;
  rationale: string;
  testProcedure: string;
  safetyNote?: string;
  suspectedComponents: string[];
  suggestedOptions: string[];
  isDiagnosisComplete: boolean;
  finalConclusion?: string;
  requiresSupervisorEscalation?: boolean;
  escalationCode?: 'SAF-001' | 'SAF-002' | 'SAF-003';
}

/**
 * Multi-Turn Live Assistant Intelligence: Maintains full conversation memory and structured diagnostic state
 */
export async function generateLiveAssistantMultiTurnResponse(params: {
  chatHistory: ChatMessage[];
  newUserMessage: string;
  sessionState: DiagnosticSessionState;
  language?: 'english' | 'hindi' | 'hinglish';
}): Promise<string> {
  const lang = params.language || 'hinglish';
  const langPrompt =
    lang === 'hindi'
      ? 'Respond strictly in simple, spoken Hindi (Devanagari script).'
      : lang === 'hinglish'
      ? 'Respond in friendly Indian workshop Hinglish (e.g., "Sabse pehle ignition OFF karo. Ab multimeter se battery voltage check karenge.").'
      : 'Respond in clear technician English (ELI15 - Explain Like I am 15).';

  const v = params.sessionState.vehicle;
  const c = params.sessionState.complaints;
  const checks = params.sessionState.completedChecks;

  const stateSummary = `
CURRENT STRUCTURED DIAGNOSTIC SESSION STATE:
- Established Make: ${v.make || 'Not yet stated'}
- Established Model: ${v.model || 'Not yet stated'}
- Established Year: ${v.year || 'Not yet stated'}${v.conflictingYears && v.conflictingYears.length > 1 ? ` (CONFLICT DETECTED: [${v.conflictingYears.join(', ')}]. You MUST ask ONE targeted clarification on which year is correct!)` : ''}
- Established Variant: ${v.variant || 'Not yet stated'}
- Established Fuel Type: ${v.fuelType || 'Not yet stated'}
- Primary Complaint: ${c.primary || 'Not yet stated'}
- Last Pending Question Asked: ${params.sessionState.pendingQuestion || 'None'}
- Completed Diagnostic Checks: ${checks.map(ck => `${ck.check}: ${ck.observation}`).join('; ') || 'None'}
`;

  const systemInstruction = `You are "Mechanic Mitra AI", an expert automotive workshop mentor for ITI trainees, apprentice mechanics, and junior technicians.
Language preference: ${langPrompt}

${stateSummary}

MANDATORY SAFETY ESCALATION PROTOCOL (SAF-001 - DETERMINISTIC):
1. REPEATED FUSE BLOW: If the user indicates that a replacement fuse blew again:
   - STOP trainee diagnosis immediately.
   - Instruct trainee: "Ignition turant OFF karein. Aur fuse mat badlein aur bypass bilkul na karein."
   - Do NOT tell the trainee to disconnect or probe fuel pump wiring harnesses.
   - State clearly: "STOP — SUPERVISOR REQUIRED. Suspected short circuit or excessive current draw detected."
   - Hand over the issue to a qualified supervisor.
2. HIGH-VOLTAGE IGNITION: NEVER instruct or allow trainees to hold, touch, or ground bare spark plug wires or ignition leads while cranking (20,000V–40,000V shock hazard). ALWAYS recommend an insulated inline spark tester with supervisor oversight.
3. HAZARDOUS ESCALATIONS: Draining fuel, pressurized Common Rail / CNG line disconnections, vehicle lifting without wheel chocks and rated mechanical stands, and EV high-voltage (>60V DC) MUST be escalated to a qualified supervisor.
4. E20 FUEL COMPATIBILITY: Do not assume E20 caused a no-start without verified manufacturer specifications and physical evidence. Never instruct junior trainees to drain fuel tanks.
5. EVIDENCE-BASED DIAGNOSTICS:
   - Ask exactly ONE concise diagnostic question at a time (1 to 2 sentences max).
   - Cranking speed (~250 RPM) proves starter circuit rotation only; loaded voltage drop (>=9.6V under crank load) is required to verify battery State of Health.
   - Fuel pump humming proves electrical priming only; it does not confirm fuel rail pressure.
   - A reported 23V reading on a nominal 12V vehicle is an abnormal, unverified reading requiring safe investigation and meter check; do not label it physically impossible.
   - Do not authorize parts replacement based solely on an AI hypothesis.
6. ASR ERROR CORRECTION:
   - Automatically correct speech recognition misinterpretations: "crack" -> "crank", "T20"/"G20" -> "E20", "fused" -> "fuse", "relieve" -> "relay".`;

  const formattedContents: { role: 'user' | 'model'; parts: [{ text: string }] }[] = [];
  const recentHistory = params.chatHistory.slice(-10);
  for (const msg of recentHistory) {
    if (msg.role === 'user') {
      formattedContents.push({ role: 'user', parts: [{ text: msg.content }] });
    } else if (msg.role === 'assistant') {
      formattedContents.push({ role: 'model', parts: [{ text: msg.content }] });
    }
  }

  formattedContents.push({ role: 'user', parts: [{ text: params.newUserMessage }] });

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: formattedContents,
    config: {
      systemInstruction
    }
  });

  return (
    response.text?.trim() ||
    'Checking your diagnostic observation. Let us proceed with the next specific test step.'
  );
}

/**
 * Perform guided automotive diagnostic questioning and analysis via Gemini 3.8 Flash
 */
export async function getGuidedDiagnosticResponse(params: {
  vehicleDetails: { model: string; engine: string; odometer: string };
  complaint: string;
  historySteps: { question: string; answer: string }[];
  language?: 'english' | 'hindi' | 'hinglish';
}): Promise<GuidedDiagnosticResult> {
  const langPrompt =
    params.language === 'hindi'
      ? 'Respond strictly in simple, spoken Hindi (Devanagari script) suitable for an ITI student.'
      : params.language === 'hinglish'
      ? 'Respond in simple, friendly Indian workshop Hinglish (e.g., "Sabse pehle ignition OFF karo. Ab multimeter se check karenge...").'
      : 'Respond in simple, clear technician English (ELI15 - Explain Like I am 15).';

  const prompt = `You are "Mechanic Mitra AI", an automotive workshop master and ITI Motor Mechanic Vehicle (MMV) instructor.
Vehicle: ${params.vehicleDetails.model} (${params.vehicleDetails.engine}), Odo: ${params.vehicleDetails.odometer}
Customer Complaint: "${params.complaint}"

Diagnostic test history performed by apprentice so far:
${
  params.historySteps.length === 0
    ? 'No tests performed yet. Provide the logical first diagnostic step.'
    : params.historySteps.map((s, i) => `Step ${i + 1}: ${s.question} -> Trainee Answer: "${s.answer}"`).join('\n')
}

MANDATORY SAFETY ESCALATION & DIAGNOSTIC RULES:
1. REPEATED FUSE BLOW (SAF-001): If the apprentice notes that a replacement fuse blew again immediately:
   - Flag requiresSupervisorEscalation: true and escalationCode: "SAF-001".
   - Set nextQuestion to instruct turning ignition OFF immediately and calling the supervisor.
   - Do NOT instruct trainee to probe or disconnect fuel pump wiring harnesses.
2. HIGH VOLTAGE IGNITION SAFETY: NEVER instruct trainees to touch, hold, or ground bare ignition leads or spark plug wires against the engine block while cranking (20,000V–40,000V shock hazard). ALWAYS recommend a manufacturer-approved insulated inline spark tester under qualified supervisor guidance.
3. HAZARDOUS OPERATION ESCALATION: Fuel tank draining, opening high-pressure fuel lines (>200 Bar CRDi/GDI), vehicle lifting without wheel chocks and rated stands, and EV high-voltage (>60V DC) MUST be escalated to a qualified supervisor. Flag requiresSupervisorEscalation: true.
4. E20 PETROL COMPATIBILITY: Recognize E20 as petrol with ~20% ethanol. Do NOT assume E20 is incompatible or caused a no-start without verified manufacturer specs. Never directly instruct a junior trainee to drain fuel.
5. EVIDENCE-BASED REASONING:
   - Ask only ONE simple, targeted physical/electrical test question at a time.
   - Provide 2 to 4 simple, realistic answer options for the apprentice.
   - NEVER recommend replacing costly parts (ECU, fuel pump, starter) based solely on AI hypothesis.
   - Cranking at ~250 RPM shows starter circuit rotation, but does NOT prove full battery health without loaded voltage-drop test (>=9.6V under crank load).
   - Fuel pump humming proves electrical priming only; it does not verify delivered fuel pressure or flow rate.
6. If the fault is conclusively isolated by verified physical evidence, set isDiagnosisComplete: true.

Language: ${langPrompt}

Return strictly a JSON object conforming to the schema.`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          nextQuestion: {
            type: Type.STRING,
            description: 'The single next test question for the mechanic'
          },
          rationale: {
            type: Type.STRING,
            description: 'Why this test is done, in simple ELI15 language'
          },
          testProcedure: {
            type: Type.STRING,
            description: 'Clear, step-by-step instructions using workshop tools'
          },
          safetyNote: {
            type: Type.STRING,
            description: 'Safety precaution before performing this test'
          },
          suspectedComponents: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Parts currently being tested or ruled out'
          },
          suggestedOptions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 4 simple answer choices for the apprentice'
          },
          isDiagnosisComplete: {
            type: Type.BOOLEAN,
            description: 'True when the fault is confirmed'
          },
          finalConclusion: {
            type: Type.STRING,
            description: 'Explanation of root cause and repair once complete'
          },
          requiresSupervisorEscalation: {
            type: Type.BOOLEAN,
            description: 'True if hazardous or out of apprentice scope'
          },
          escalationCode: {
            type: Type.STRING,
            description: 'SAF-001 for repeated fuse blow, SAF-002 for high-voltage, etc.'
          }
        },
        propertyOrdering: [
          'nextQuestion',
          'rationale',
          'testProcedure',
          'safetyNote',
          'suspectedComponents',
          'suggestedOptions',
          'isDiagnosisComplete'
        ]
      }
    }
  });

  const parsedText = response.text?.trim() || '{}';
  const parsed = JSON.parse(parsedText) as GuidedDiagnosticResult;

  if (!parsed.suggestedOptions || parsed.suggestedOptions.length === 0) {
    parsed.suggestedOptions = ['Yes / Normal Reading', 'No / Value Out of Spec', 'Need Supervisor Help'];
  }

  return parsed;
}

/**
 * Offline Pre-scripted Training Workflow
 * Branches based on actual trainee answer, enforces SAF-001 on repeated fuse blow,
 * and labels component IDs as training demonstration examples.
 */
export function getOfflineDemoDiagnosticStep(
  lastAnswer: string | null,
  historyCount: number,
  language: 'english' | 'hindi' | 'hinglish' = 'english'
): GuidedDiagnosticResult {
  const isHindi = language === 'hindi';
  const isHinglish = language === 'hinglish';
  const answerLower = (lastAnswer || '').toLowerCase();

  // SAF-001 GATING IN OFFLINE DEMO
  if (/blew again|fuse blown again|blown immediately|replacement fuse blew|fused again|phir se fuse ud gaya/i.test(answerLower)) {
    return {
      nextQuestion: isHindi
        ? 'रोकें — सुपरवाइजर की आवश्यकता (SAF-001): इग्निशन तुरंत OFF करें। सर्किट में शॉर्ट सर्किट या अत्यधिक करंट फ्लो का संदेह है।'
        : isHinglish
        ? 'STOP — SUPERVISOR REQUIRED (SAF-001): Ignition turant OFF karein. Circuit me suspected short circuit ya excessive current draw hai.'
        : 'STOP — SUPERVISOR REQUIRED (SAF-001): Turn ignition OFF immediately. Suspected short circuit or excessive current draw detected.',
      rationale: isHindi
        ? 'नया फ्यूज तुरंत उड़ना शॉर्ट सर्किट का संकेत है। आगे फ्यूज बदलना या बायपास करना वायरिंग हार्नेस को जला सकता है।'
        : isHinglish
        ? 'Replacement fuse ka turant blow hona short circuit ka sanket hai. Further fuse badalna ya bypass karna fire hazard hai.'
        : 'A replacement fuse blowing immediately indicates a low-resistance short to ground or severe actuator overload. Prohibits further fuse replacement or bypass.',
      testProcedure: 'Switch Key to OFF, remove key, secure fire extinguisher, and report to workshop supervisor.',
      safetyNote: 'MANDATORY SAFETY PROTOCOL: Do NOT insert a higher-amp fuse, do NOT bridge with wire, and do NOT probe pump harness.',
      suspectedComponents: ['Fuel pump power feed harness', 'In-tank pump motor internal winding'],
      suggestedOptions: ['Notify Workshop Supervisor Now', 'Record in Job Card and Halt'],
      isDiagnosisComplete: false,
      requiresSupervisorEscalation: true,
      escalationCode: 'SAF-001'
    };
  }

  // Branch 1: Initial Question (Fuel pump priming acoustic check)
  if (historyCount === 0 || !lastAnswer) {
    return {
      nextQuestion: isHindi
        ? 'इग्निशन की को ON पोजीशन पर रखें। क्या आपको पीछे की सीट के नीचे से फ्यूल पंप की 2 सेकंड की भिनभिनाहट (buzz) सुनाई देती है?'
        : isHinglish
        ? 'Ignition key ko ON position par rakhein. Kya rear seat ke neeche se fuel pump ka 2-second buzzing hum sunai deta hai?'
        : 'Turn ignition key to ON (without cranking). Do you hear a quiet 2-second electric buzzing hum from beneath the rear seat?',
      rationale: isHindi
        ? 'यह जांचने के लिए कि इन-टैंक फ्यूल पंप को पेट्रोल इंजन तक पहुंचाने के लिए करंट मिल रहा है या नहीं। (नोट: कुछ वाहनों में प्राइमिंग रणनीति अलग हो सकती है)।'
        : isHinglish
        ? 'Isse pata chalta hai ki fuel pump ko priming current mil raha hai ya line dead hai.'
        : 'Checks if the electric fuel pump primes to deliver fuel pressure before cranking. (Priming strategy varies by vehicle model).',
      testProcedure: 'Cabin silent, switch key to ON. Listen carefully near fuel tank area.',
      safetyNote: 'Ensure car is in Neutral and park brake is fully engaged.',
      suspectedComponents: ['Fuel Pump Relay (Training Example: R-4)', 'Fuel Pump Fuse (Training Example: 15A)', 'In-Tank Pump Motor'],
      suggestedOptions: [
        'Complete silence — No fuel pump hum heard at all',
        'Yes, heard fuel pump hum clearly for 2 seconds',
        'Hear a clicking sound from fuse box, but no fuel pump hum'
      ],
      isDiagnosisComplete: false
    };
  }

  // Branch 2: Trainee reported silence or clicking -> inspect fuse
  if (/silence|no fuel pump|click|hum missing/i.test(answerLower) && historyCount <= 2) {
    return {
      nextQuestion: isHindi
        ? 'फ्यूज बॉक्स में फ्यूल पंप फ्यूज (प्रशिक्षण उदाहरण: F-14 15A — सर्विस मैनुअल अनुसार जांचें) निकालें। क्या इसका फिलामेंट सही है?'
        : isHinglish
        ? 'Fuse box me fuel pump fuse (Training spec: 15A) check karein. Kya fuse wire intact hai ya blown?'
        : 'Inspect fuel pump circuit fuse (Training Example: 15A — always verify against vehicle manual). Is the fuse wire intact or blown?',
      rationale: 'Checking the fuse is a quick initial electrical test before inspecting relays or wiring.',
      testProcedure: 'Use fuse puller tool with key OFF. Inspect wire filament visually or test continuity with multimeter (0 Ohms = Good).',
      safetyNote: 'Switch Key to OFF before pulling any automotive fuses.',
      suspectedComponents: ['Fuel Pump Circuit Fuse', 'Fuel Pump Relay'],
      suggestedOptions: [
        'Fuse is intact (Continuous wire, 0 Ohms reading)',
        'Fuse is blown / burnt black',
        'Replaced fuse, but replacement fuse blew again immediately!'
      ],
      isDiagnosisComplete: false
    };
  }

  // Branch 3: Trainee reported fuse intact -> check relay swap or coil circuit
  if (/fuse is intact|0 ohms|continuous/i.test(answerLower)) {
    return {
      nextQuestion: isHindi
        ? 'फ्यूल पंप रिले (प्रशिक्षण उदाहरण: R-4) को उसी रेटिंग के रिले से बदलकर देखें। क्या अब पंप की आवाज आती है और गाड़ी स्टार्ट होती है?'
        : isHinglish
        ? 'Fuel pump relay ko identical rating ke relay se swap karein. Kya ab pump chalu hua aur engine start hua?'
        : 'Swap the fuel pump relay with an identical known-good relay of the exact same rating. Does the pump prime and engine start?',
      rationale: 'Swapping identical micro-relays tests for an open-circuit relay coil without purchasing new parts.',
      testProcedure: 'Verify pin schematic (Pins 30, 85, 86, 87). Insert firmly and cycle ignition key to ON.',
      safetyNote: 'Never bridge relay socket terminals with uninsulated jumper wires.',
      suspectedComponents: ['Relay internal coil', 'Ground connection'],
      suggestedOptions: [
        'Relay swap worked! Fuel pump primes and engine starts immediately!',
        'Still no fuel pump hum even after relay swap',
        'Escalate to workshop supervisor for wiring harness pinout check'
      ],
      isDiagnosisComplete: false
    };
  }

  // Branch 4: Relay swap worked -> Fault isolated, subject to supervisor verification
  if (/relay swap worked|engine starts/i.test(answerLower)) {
    return {
      nextQuestion: 'Diagnosis Completed (Pending Supervisor Verification)',
      rationale: 'Hypothesis supported: Fuel pump relay coil failed open-circuit. High-cost pump preserved.',
      testProcedure: 'Document findings on Digital Job Card for physical supervisor sign-off.',
      safetyNote: 'Always install an OEM rated replacement relay matching manufacturer specifications.',
      suspectedComponents: ['Fuel Pump Relay (Training Example: R-4)'],
      suggestedOptions: ['Save as Digital Job Card', 'Review Verified Test History'],
      isDiagnosisComplete: true,
      finalConclusion: isHindi
        ? 'खराबी की पुष्टि (सुपरवाइजर साइन-ऑफ लंबित): फ्यूल पंप रिले की इंटरनल कॉइल ओपन पाई गई। रिले बदलने से इंजन चालू हुआ। महंगा फ्यूल पंप बदलने की आवश्यकता नहीं है।'
        : isHinglish
        ? 'Fault Isolated (Supervisor Sign-off Pending): Fuel pump relay coil open-circuit isolated. Relay replacement restored operation. In-tank fuel pump assembly preserved.'
        : 'Fault Isolated (Supervisor Sign-off Pending): Fuel pump relay coil failure isolated via component swap testing. Replacing only the relay restored fuel priming. Unnecessary replacement of in-tank fuel pump assembly avoided.'
    };
  }

  // Default fallback progression
  return {
    nextQuestion: 'Escalate to Workshop Supervisor for Physical Circuit Testing',
    rationale: 'Observation requires instrumented multimeter voltage-drop and scan tool data.',
    testProcedure: 'Halt cranking and consult workshop supervisor with service manual wiring diagram.',
    safetyNote: 'Do not probe wiring harnesses or bypass circuits without supervisor oversight.',
    suspectedComponents: ['Wiring harness / Ground connection', 'ECU control circuit'],
    suggestedOptions: ['Escalate to Supervisor', 'Record Findings in Job Card'],
    isDiagnosisComplete: false,
    requiresSupervisorEscalation: true
  };
}

/**
 * Multimodal Inspection of Automotive Component from Camera / Image Upload via Gemini 3.8 Flash
 * Strict categorization: Identified component, directly visible features, observed defects, possible defects needing verification, safety.
 * Training cutaway safeguard: Explicitly tags sectioned/cutaway training parts as non-installable.
 */
export async function analyzeAutomotiveComponentImage(
  base64Image: string,
  mimeType: string,
  userNotes?: string
): Promise<{
  componentName: string;
  systemSubsystem: string;
  primaryFunction: string;
  directlyVisibleFeatures: string[];
  observedDefects: string[];
  possibleDefectsNeedingVerification: string[];
  recommendedPhysicalChecks: string[];
  confidenceScore: number;
  safetyCaution: string;
  isTrainingCutawayComponent: boolean;
}> {
  const prompt = `You are Mechanic Mitra AI's expert visual diagnostic module for automotive shop floors.
Analyze this component photo taken by an ITI apprentice or technician.
User comments / context: "${userNotes || 'Inspect this automotive component for identity and visible wear/damage.'}"

AUTOMOTIVE RULES & STRICT CATEGORIZATION:
1. Identify the exact automotive component (e.g., Common Rail Fuel Injector, Alternator Rectifier, Brake Caliper, Spark Plug, Starter Solenoid, Turbo Wastegate Actuator, Timing Belt, etc.).
2. DIRECTLY VISIBLE FEATURES: State what is physically visible in the image (connectors, casing, housing, terminals, carbon crust, etc.).
3. OBSERVED DEFECTS: State only clearly visible physical defects (cracks, heavy carbon crust, burnt pins, oil leaks).
4. POSSIBLE DEFECTS REQUIRING PHYSICAL VERIFICATION: Defects that cannot be proven by 2D photo alone (internal solenoid open circuit, needle valve wear, micro-cracks).
5. TRAINING CUTAWAY SAFEGUARD: If the component is a cutaway, sectioned, or demonstrator teaching model (exposed internal pistons, colored cutaway casing), set isTrainingCutawayComponent: true and explicitly state in safetyCaution that it is a training model and MUST NEVER be installed in an operational vehicle.
6. AVOID UNSUPPORTED CONFIDENCE CLAIMS: Base confidenceScore strictly on image clarity and feature visibility (range 60-95, never claim 100%).
7. Provide practical ITI MMV guidance.

Return strictly a JSON object conforming to the schema.`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: {
      role: 'user',
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType || 'image/jpeg'
          }
        },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          componentName: { type: Type.STRING },
          systemSubsystem: { type: Type.STRING },
          primaryFunction: { type: Type.STRING },
          directlyVisibleFeatures: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          observedDefects: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          possibleDefectsNeedingVerification: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          recommendedPhysicalChecks: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          confidenceScore: { type: Type.NUMBER, description: 'Percentage 60-95 based on image clarity' },
          safetyCaution: { type: Type.STRING },
          isTrainingCutawayComponent: { type: Type.BOOLEAN }
        },
        propertyOrdering: [
          'componentName',
          'systemSubsystem',
          'primaryFunction',
          'directlyVisibleFeatures',
          'observedDefects',
          'possibleDefectsNeedingVerification',
          'recommendedPhysicalChecks',
          'confidenceScore',
          'safetyCaution',
          'isTrainingCutawayComponent'
        ]
      }
    }
  });

  const parsed = JSON.parse(response.text?.trim() || '{}');
  return parsed;
}

/**
 * Generate Structured Digital Job Card draft from diagnosis notes via Gemini 3.8 Flash
 */
export async function generateJobCardFromDiagnosis(data: {
  vehicleReg: string;
  vehicleModel: string;
  engineType: string;
  odometer: string;
  complaint: string;
  findings: string[];
  technicianName: string;
}): Promise<{
  rootCause: string;
  recommendedActions: string[];
  partsRequired: string[];
  competenciesToVerify: string[];
  suggestedTestReadings: {
    parameter: string;
    measuredValue: string;
    standardValue: string;
    unit: string;
    isPass: boolean;
  }[];
}> {
  const prompt = `Synthesize an official Digital Job Card draft for workshop supervisor sign-off.
Vehicle: ${data.vehicleReg} - ${data.vehicleModel} (${data.engineType})
Customer Complaint: ${data.complaint}
Technician Findings:
${data.findings.map(f => `- ${f}`).join('\n')}

DIAGNOSTIC EVIDENCE RULES:
1. Do NOT confirm root cause or authorize replacement parts if diagnosis is incomplete or unverified. Set rootCause to "Not Established".
2. If replacement fuse blew again or short circuit suspected, state "Suspected short circuit or excessive current draw" and require supervisor escalation.
3. Acoustic estimates (e.g. estimated cranking speed) must NOT be marked as verified PASS. Mark as unverified observations.
4. Recommend only manufacturer-specified verification steps.

Return strictly JSON.`;

  const res = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rootCause: { type: Type.STRING },
          recommendedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          partsRequired: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          competenciesToVerify: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          suggestedTestReadings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                parameter: { type: Type.STRING },
                measuredValue: { type: Type.STRING },
                standardValue: { type: Type.STRING },
                unit: { type: Type.STRING },
                isPass: { type: Type.BOOLEAN }
              },
              propertyOrdering: ['parameter', 'measuredValue', 'standardValue', 'unit', 'isPass']
            }
          }
        },
        propertyOrdering: [
          'rootCause',
          'recommendedActions',
          'partsRequired',
          'competenciesToVerify',
          'suggestedTestReadings'
        ]
      }
    }
  });

  return JSON.parse(res.text?.trim() || '{}');
}
