import { JobCard, JobCardStatus, CompetencyItem, CompetencyLevel, QuizQuestion, LanguagePreference, TestReading } from './types';

export const UI_TRANSLATIONS: Record<LanguagePreference, {
  appName: string;
  tagline: string;
  greeting: string;
  questionPrompt: string;
  talkToMitra: string;
  talkToMitraSub: string;
  cards: {
    faultTitle: string;
    faultDesc: string;
    scanTitle: string;
    scanDesc: string;
    learnTitle: string;
    learnDesc: string;
    jobsTitle: string;
    jobsDesc: string;
    skillsTitle: string;
    skillsDesc: string;
    supervisorTitle: string;
    supervisorDesc: string;
  };
  home: string;
  back: string;
  next: string;
  aiSuggestion: string;
  humanVerified: string;
  simpleTipHeader: string;
  supervisor: {
    approveBtn: string;
    returnBtn: string;
    rejectBtn: string;
    resubmitBtn: string;
    remarksLabel: string;
    remarksPlaceholder: string;
    evidenceConfirmation: string;
    roleWarning: string;
    traineeNotice: string;
    switchToSupervisor: string;
    pendingQueue: string;
    approvedHistory: string;
    returnedQueue: string;
    rejectedQueue: string;
    correctionResponseLabel: string;
    correctionResponsePlaceholder: string;
    resubmitSuccess: string;
    approvalSuccess: string;
    returnSuccess: string;
    rejectSuccess: string;
    demoRoleNotice: string;
  };
  quiz: {
    title: string;
    subtitle: string;
    questionOf: string;
    checkAnswer: string;
    nextQuestion: string;
    finishQuiz: string;
    completedTitle: string;
    completedSubtitle: string;
    totalQuestions: string;
    correctAnswers: string;
    incorrectAnswers: string;
    finalScore: string;
    percentage: string;
    reviewAnswers: string;
    tryAgain: string;
    backToHome: string;
    backToSummary: string;
    reviewingTitle: string;
    correctBadge: string;
    incorrectBadge: string;
    yourAnswer: string;
    correctAnswer: string;
    shopTip: string;
    feedbackHigh: string;
    feedbackMed: string;
    feedbackLow: string;
  };
}> = {
  english: {
    appName: 'Mechanic Mitra AI',
    tagline: 'Learn Smart. Repair Right.',
    greeting: 'Namaste, Mechanic!',
    questionPrompt: 'How can I help you today?',
    talkToMitra: 'Talk to Mitra',
    talkToMitraSub: 'Tap to speak in English, Hindi, or Hinglish',
    cards: {
      faultTitle: 'Find a Fault',
      faultDesc: 'Step-by-step vehicle diagnosis with deterministic safety checks',
      scanTitle: 'Scan a Part',
      scanDesc: 'Inspect automotive parts & distinguish visible wear from internal defects',
      learnTitle: 'Learn & Practice',
      learnDesc: 'Bite-sized theory & viva questions for ITI MMV apprentices',
      jobsTitle: 'My Jobs',
      jobsDesc: 'View & manage structured digital job cards with audit history',
      skillsTitle: 'My Skills',
      skillsDesc: 'Track workshop competency progress validated by supervisors',
      supervisorTitle: 'Supervisor Sign-off',
      supervisorDesc: 'Review physical test evidence & authorize repairs safely',
    },
    home: 'Home',
    back: 'Back',
    next: 'Next Step',
    aiSuggestion: 'AI Hypothesis (Requires physical test confirmation)',
    humanVerified: 'Verified by Supervisor',
    simpleTipHeader: 'In Simple Words (ELI15):',
    supervisor: {
      approveBtn: 'Approve & Sign Off',
      returnBtn: 'Return for Correction',
      rejectBtn: 'Reject Diagnosis',
      resubmitBtn: 'Resubmit for Supervisor Review',
      remarksLabel: 'Supervisor Review Remarks & Critique',
      remarksPlaceholder: 'Enter verification remarks or instructions for the trainee...',
      evidenceConfirmation: 'I confirm I have physically verified the trainee\'s test readings, tool usage, and workshop safety protocols.',
      roleWarning: 'Trainees are strictly prohibited from approving their own job cards.',
      traineeNotice: 'You are currently in the Trainee (Rahul Verma) role. Only workshop supervisors can approve repair work and award competencies.',
      switchToSupervisor: 'Switch to Supervisor Account (Simulated Demo)',
      pendingQueue: 'Pending Review',
      approvedHistory: 'Approved Jobs',
      returnedQueue: 'Returned for Correction',
      rejectedQueue: 'Rejected Jobs',
      correctionResponseLabel: 'Trainee Correction Notes / Additional Test Evidence',
      correctionResponsePlaceholder: 'Describe the re-test performed or multimeter readings verified...',
      resubmitSuccess: 'Job card successfully resubmitted to supervisor queue!',
      approvalSuccess: 'Job card approved! Relevant ITI competencies have been credited to the trainee portfolio.',
      returnSuccess: 'Job card returned to trainee with correction instructions.',
      rejectSuccess: 'Job card rejected due to unsupported or unsafe diagnostic conclusions.',
      demoRoleNotice: 'Simulation Notice: Workshop roles and approvals are simulated demo features for the Gemini Hackathon.'
    },
    quiz: {
      title: 'Learn & Practice',
      subtitle: 'Verified ITI Motor Mechanic Vehicle (MMV) viva questions.',
      questionOf: 'Question {current} of {total}',
      checkAnswer: 'Check Answer',
      nextQuestion: 'Next Question',
      finishQuiz: 'Finish Quiz',
      completedTitle: 'Quiz Completed!',
      completedSubtitle: 'Here is your learning scorecard for this session.',
      totalQuestions: 'Total Questions',
      correctAnswers: 'Correct Answers',
      incorrectAnswers: 'Incorrect Answers',
      finalScore: 'Final Score',
      percentage: 'Percentage',
      reviewAnswers: 'Review Answers',
      tryAgain: 'Try Again',
      backToHome: 'Back to Home',
      backToSummary: 'Back to Scorecard',
      reviewingTitle: 'Answer Review',
      correctBadge: 'Correct',
      incorrectBadge: 'Incorrect',
      yourAnswer: 'Your Choice',
      correctAnswer: 'Correct Answer',
      shopTip: 'Shop Tip',
      feedbackHigh: 'Outstanding! You have demonstrated strong diagnostic understanding of automotive fundamentals.',
      feedbackMed: 'Good effort! Review the missed questions to master these shop floor diagnostic procedures.',
      feedbackLow: 'Keep learning! Review the practical workshop tips and try again to build your diagnostic confidence.'
    }
  },
  hindi: {
    appName: 'मैकेनिक मित्र AI',
    tagline: 'सही सीखें। सही सुधारें।',
    greeting: 'नमस्ते, मैकेनिक साथी!',
    questionPrompt: 'आज मैं आपकी क्या मदद कर सकता हूँ?',
    talkToMitra: 'मित्र से बात करें',
    talkToMitraSub: 'आवाज़ में पूछें - हिंदी, हिंग्लिश या इंग्लिश में',
    cards: {
      faultTitle: 'गाड़ी का फॉल्ट खोजें',
      faultDesc: 'सुरक्षा प्रोटोकॉल के साथ चरणबद्ध वाहन डायग्नोसिस',
      scanTitle: 'पार्ट की फोटो खींचें',
      scanDesc: 'पार्ट पहचानें और प्रत्यक्ष दोषों की सही जांच करें',
      learnTitle: 'सीखें और अभ्यास करें',
      learnDesc: 'ITI MMV ट्रेनी के लिए सटीक थ्योरी और वायवा सवाल',
      jobsTitle: 'मेरे जॉब कार्ड्स',
      jobsDesc: 'ऑडिट ट्रेल के साथ डिजिटल जॉब कार्ड बनाएं और देखें',
      skillsTitle: 'मेरे हुनर (Skills)',
      skillsDesc: 'सुपरवाइजर द्वारा सत्यापित कार्यशाला दक्षता पोर्टफोलियो',
      supervisorTitle: 'सुपरवाइजर साइन-ऑफ',
      supervisorDesc: 'भौतिक परीक्षण साक्ष्य जांचें और सुरक्षित मंजूरी दें',
    },
    home: 'होम',
    back: 'पीछे जाएं',
    next: 'अगला कदम',
    aiSuggestion: 'AI परिकल्पना (हाथ से नाप कर पुष्टि आवश्यक)',
    humanVerified: 'सुपरवाइजर द्वारा सत्यापित',
    simpleTipHeader: 'सरल शब्दों में समझें:',
    supervisor: {
      approveBtn: 'मंजूर करें और साइन-ऑफ करें (Approve)',
      returnBtn: 'सुधार के लिए वापस भेजें (Return)',
      rejectBtn: 'खारिज करें (Reject Diagnosis)',
      resubmitBtn: 'सुपरवाइजर को दोबारा भेजें (Resubmit)',
      remarksLabel: 'सुपरवाइजर समीक्षा टिप्पणी (Remarks)',
      remarksPlaceholder: 'ट्रेनी के काम पर अपनी समीक्षा या सुधार निर्देश दर्ज करें...',
      evidenceConfirmation: 'मैं पुष्टि करता हूँ कि मैंने ट्रेनी की मल्टीमीटर रीडिंग और सुरक्षा जांच को व्यक्तिगत रूप से सत्यापित किया है।',
      roleWarning: 'ट्रेनी अपना जॉब कार्ड खुद अप्रूव नहीं कर सकते।',
      traineeNotice: 'आप वर्तमान में ट्रेनी (राहुल वर्मा) के रूप में हैं। केवल वर्कशॉप सुपरवाइजर ही जॉब कार्ड मंजूर कर सकते हैं।',
      switchToSupervisor: 'सुपरवाइजर रोल में बदलें (डेमो)',
      pendingQueue: 'मंजूरी हेतु लंबित',
      approvedHistory: 'मंजूर किए गए कार्य',
      returnedQueue: 'सुधार हेतु भेजे गए',
      rejectedQueue: 'खारिज कार्य',
      correctionResponseLabel: 'ट्रेनी सुधार विवरण / नई जांच रीडिंग',
      correctionResponsePlaceholder: 'दोबारा की गई जांच या मल्टीमीटर रीडिंग का विवरण लिखें...',
      resubmitSuccess: 'जॉब कार्ड सुपरवाइजर समीक्षा के लिए दोबारा भेज दिया गया है!',
      approvalSuccess: 'जॉब कार्ड मंजूर! संबंधित ITI कौशल ट्रेनी के रिकॉर्ड में दर्ज कर दिए गए हैं।',
      returnSuccess: 'जॉब कार्ड सुधार निर्देशों के साथ ट्रेनी को वापस भेज दिया गया।',
      rejectSuccess: 'असुरक्षित या अपुष्ट निष्कर्ष के कारण जॉब कार्ड खारिज कर दिया गया।',
      demoRoleNotice: 'डेमो सूचना: वर्कशॉप रोल और अनुमोदन जेमिनी हैकथॉन के लिए प्रोटोटाइप कार्यप्रणाली हैं।'
    },
    quiz: {
      title: 'सीखें और अभ्यास करें',
      subtitle: 'प्रमाणित ITI मोटर मैकेनिक व्हीकल (MMV) वायवा प्रश्नोत्तरी।',
      questionOf: 'प्रश्न {current} / {total}',
      checkAnswer: 'उत्तर जांचें',
      nextQuestion: 'अगला प्रश्न',
      finishQuiz: 'क्विज पूरा करें',
      completedTitle: 'क्विज संपन्न!',
      completedSubtitle: 'इस सत्र का आपका मूल्यांकन स्कोरकार्ड:',
      totalQuestions: 'कुल प्रश्न',
      correctAnswers: 'सही उत्तर',
      incorrectAnswers: 'गलत उत्तर',
      finalScore: 'अंतिम स्कोर',
      percentage: 'प्रतिशत',
      reviewAnswers: 'उत्तरों की समीक्षा करें',
      tryAgain: 'पुनः प्रयास करें',
      backToHome: 'होम पर वापस जाएं',
      backToSummary: 'स्कोरकार्ड पर लौटें',
      reviewingTitle: 'उत्तर समीक्षा',
      correctBadge: 'सही',
      incorrectBadge: 'गलत',
      yourAnswer: 'आपका उत्तर',
      correctAnswer: 'सही उत्तर',
      shopTip: 'वर्कशॉप टिप',
      feedbackHigh: 'शानदार प्रदर्शन! आपने ऑटोमोटिव डायग्नोस्टिक के बुनियादी सिद्धांतों की उत्कृष्ट समझ दिखाई है।',
      feedbackMed: 'अच्छा प्रयास! गलत हुए प्रश्नों की समीक्षा करके अपनी डायग्नोस्टिक समझ को और मजबूत करें।',
      feedbackLow: 'अभ्यास जारी रखें! वर्कशॉप टिप्स ध्यान से पढ़ें और पुनः प्रयास करके अपने कौशल को निखारें।'
    }
  },
  hinglish: {
    appName: 'Mechanic Mitra AI',
    tagline: 'Learn Smart. Repair Right.',
    greeting: 'Namaste, Mechanic Bhai!',
    questionPrompt: 'Aaj workshop me kya help chahiye?',
    talkToMitra: 'Mitra se Baat Karein',
    talkToMitraSub: 'Mic tap karke Hindi ya Hinglish me poochein',
    cards: {
      faultTitle: 'Find a Fault',
      faultDesc: 'Deterministic safety rules ke sath step-by-step vehicle diagnosis',
      scanTitle: 'Scan a Part',
      scanDesc: 'Part inspect karein aur visible wear vs internal defects alag samjhein',
      learnTitle: 'Learn & Practice',
      learnDesc: 'ITI MMV trainees ke liye practical theory aur viva questions',
      jobsTitle: 'My Jobs',
      jobsDesc: 'Job card banayein aur audit history ke sath supervisor review ke liye bhejein',
      skillsTitle: 'My Skills',
      skillsDesc: 'Supervisor-verified workshop competency portfolio track karein',
      supervisorTitle: 'Supervisor Sign-off',
      supervisorDesc: 'Physical test evidence check karke safe repair authorize karein',
    },
    home: 'Home',
    back: 'Peeche',
    next: 'Aage Chalein',
    aiSuggestion: 'AI Hypothesis (Physical multimeter/tool testing zaroori hai)',
    humanVerified: 'Supervisor Verified',
    simpleTipHeader: 'Aasan Bhasha Me:',
    supervisor: {
      approveBtn: 'Approve & Sign Off',
      returnBtn: 'Correction ke liye Wapas Bhejein',
      rejectBtn: 'Diagnosis Reject Karein',
      resubmitBtn: 'Supervisor ko Dobara Resubmit Karein',
      remarksLabel: 'Supervisor Review Remarks',
      remarksPlaceholder: 'Trainee ke liye evaluation feedback ya instructions likhein...',
      evidenceConfirmation: 'Maine trainee ki multimeter readings aur shop floor safety physically check kar li hai.',
      roleWarning: 'Trainee apna job card khud approve nahi kar sakte.',
      traineeNotice: 'Aap abhi Trainee (Rahul Verma) role me hain. Sirf workshop supervisor hi approval de sakte hain.',
      switchToSupervisor: 'Supervisor Account Switch Karein (Demo)',
      pendingQueue: 'Pending Review',
      approvedHistory: 'Approved Jobs',
      returnedQueue: 'Returned for Correction',
      rejectedQueue: 'Rejected Jobs',
      correctionResponseLabel: 'Trainee Correction Notes / Re-test Data',
      correctionResponsePlaceholder: 'Dobara test karne par kya reading aayi yahan likhein...',
      resubmitSuccess: 'Job card supervisor review ke liye dobara submit ho gaya!',
      approvalSuccess: 'Job card approve ho gaya! Trainee portfolio me MMV competency update ho gayi.',
      returnSuccess: 'Job card correction instructions ke sath trainee ko bhej diya gaya.',
      rejectSuccess: 'Job card reject kar diya gaya (unsupported diagnostic evidence).',
      demoRoleNotice: 'Demo Notice: Workshop roles aur approval workflows Gemini Hackathon ke simulated prototype hain.'
    },
    quiz: {
      title: 'Learn & Practice',
      subtitle: 'ITI Motor Mechanic Vehicle (MMV) practical viva questions.',
      questionOf: 'Question {current} of {total}',
      checkAnswer: 'Answer Check Karein',
      nextQuestion: 'Agla Question',
      finishQuiz: 'Quiz Finish Karein',
      completedTitle: 'Quiz Complete!',
      completedSubtitle: 'Ye raha is session ka aapka scorecard:',
      totalQuestions: 'Total Questions',
      correctAnswers: 'Correct Answers',
      incorrectAnswers: 'Incorrect Answers',
      finalScore: 'Final Score',
      percentage: 'Percentage',
      reviewAnswers: 'Answers Review Karein',
      tryAgain: 'Try Again',
      backToHome: 'Back to Home',
      backToSummary: 'Scorecard par Wapas',
      reviewingTitle: 'Answer Review',
      correctBadge: 'Sahi',
      incorrectBadge: 'Galat',
      yourAnswer: 'Aapka Option',
      correctAnswer: 'Correct Option',
      shopTip: 'Shop Tip',
      feedbackHigh: 'Shandar! Aapne automotive diagnostic fundamentals me solid knowledge show kiya hai.',
      feedbackMed: 'Good effort! Jo sawal galat hue unhe review karke apni diagnostic skills improve karein.',
      feedbackLow: 'Practice karte rahein! Workshop tips padhein aur dobara try karke fundamentals clear karein.'
    }
  }
};

/**
 * Validates automotive test readings based on passenger vehicle standard specifications.
 * Enforces strict evidence precedence:
 * - WITHDRAWN / SUPERSEDED readings MUST remain SUPERSEDED and cannot PASS.
 * - PENDING_VERIFICATION readings MUST remain pending until supported by valid physical test evidence.
 * - PASS or FAIL requires an actual recorded measurement, appropriate test conditions, and an applicable reference specification.
 */
export function validateReading(
  parameter: string,
  measuredValue: string,
  unit: string,
  existingStatus?: TestReading['status'],
  isWithdrawn?: boolean
): {
  status: 'PASS' | 'FAIL' | 'FLAGGED_ABNORMAL' | 'SUPERSEDED' | 'PENDING_VERIFICATION';
  isPass: boolean;
  validationNote: string;
} {
  if (isWithdrawn || existingStatus === 'SUPERSEDED') {
    return {
      status: 'SUPERSEDED',
      isPass: false,
      validationNote: 'WITHDRAWN / SUPERSEDED: Reading has been withdrawn from active diagnostic evidence.'
    };
  }

  if (existingStatus === 'PENDING_VERIFICATION' && (!measuredValue || measuredValue.trim() === '' || isNaN(parseFloat(measuredValue)))) {
    return {
      status: 'PENDING_VERIFICATION',
      isPass: false,
      validationNote: 'Pending physical verification by workshop technician/supervisor.'
    };
  }

  const num = parseFloat(measuredValue);

  // Electrical terminal resting / charging voltage for nominal 12V vehicle
  if (/battery|voltage|terminal/i.test(parameter) && /v|volt/i.test(unit)) {
    if (isNaN(num)) {
      return { status: 'PENDING_VERIFICATION', isPass: false, validationNote: 'Unverified reading format.' };
    }
    // Severe abnormal reading (e.g. 23V on nominal 12V vehicle is abnormal and unverified, requiring safe investigation/meter check)
    if (num > 16.0 || num < 5.0) {
      return {
        status: 'FLAGGED_ABNORMAL',
        isPass: false,
        validationNote: `Abnormal Unverified Reading: ${measuredValue}V is severely outside nominal 12V passenger vehicle operating limits. Investigate multimeter calibration, AC scale setting, or potential series jump-start error before re-testing.`
      };
    }
    if (num >= 12.4) {
      return { status: 'PASS', isPass: true, validationNote: 'Within nominal 12V resting specification (subject to ambient temperature and State of Charge).' };
    }
    return { status: 'FAIL', isPass: false, validationNote: 'Undercharged / resting voltage below 12.4V threshold.' };
  }

  // Loaded cranking voltage drop
  if (/crank.*voltage/i.test(parameter) && /v/i.test(unit)) {
    if (isNaN(num)) {
      return { status: 'PENDING_VERIFICATION', isPass: false, validationNote: 'Requires multimeter load measurement during active cranking.' };
    }
    if (num >= 9.6 && num <= 14.0) {
      return { status: 'PASS', isPass: true, validationNote: 'Loaded cranking voltage remained above 9.6V threshold (qualifies starter circuit rotation under test conditions; does not establish total battery State of Health alone).' };
    }
    return { status: 'FAIL', isPass: false, validationNote: 'Loaded cranking voltage dropped below 9.6V threshold.' };
  }

  // Cranking RPM (Acoustic estimates cannot be PASS without tachometer / scan tool PID)
  if (/crank.*rpm|speed/i.test(parameter)) {
    if (isNaN(num)) {
      return { status: 'PENDING_VERIFICATION', isPass: false, validationNote: 'Acoustic estimate only; requires tachometer or OBD-II engine speed PID.' };
    }
    if (num >= 200) {
      return { status: 'PASS', isPass: true, validationNote: 'Instrumented cranking speed adequate (>= 200 RPM).' };
    }
    return { status: 'FAIL', isPass: false, validationNote: 'Sluggish cranking speed (< 200 RPM).' };
  }

  if (existingStatus) {
    return {
      status: existingStatus,
      isPass: existingStatus === 'PASS',
      validationNote: 'Physical verification recorded.'
    };
  }

  return { status: 'PENDING_VERIFICATION', isPass: false, validationNote: 'Physical verification required by supervisor.' };
}

export const INITIAL_JOB_CARDS: JobCard[] = [
  // CORRECTED HISTORICAL RECORD MM-VOICE-774
  {
    id: 'jc-voice-774',
    jobCardNumber: 'MM-VOICE-774',
    sessionId: 'MM-SESS-774',
    vehicleReg: 'Not Provided',
    vehicleModel: 'Maruti Suzuki Brezza 2023 VXI',
    engineType: 'K15C 1.5L DualJet - Petrol + CNG',
    odometer: 'Not Recorded',
    customerComplaint: 'Engine cranks but does not start, including in petrol mode.',
    assignedTechnician: 'Rahul Verma',
    technicianRole: 'ITI 2nd Year Apprentice (MMV)',
    creationDate: '2025-02-22T08:30:00.000Z',
    status: JobCardStatus.CORRECTIONS_REQUESTED,
    isSample: false,
    
    // Explicit evidence separation
    userReportedObservations: [
      'Customer stated vehicle has sequential CNG kit fitted.',
      'Security / key immobilizer indicator light is blinking rapidly on the dashboard cluster.',
      'Engine cranks normally in both petrol and CNG modes but fails to fire up.',
      'Spare key attempted by driver with same no-start symptom.'
    ],
    diagnosticFindings: [
      'Live voice session conducted with Mechanic Mitra AI.',
      'Vehicle confirmed: Maruti Suzuki Brezza 2023 VXI Petrol + CNG (Contradictory 2013 claim resolved).',
      'Immobilizer warning light blinking confirmed as user-reported observation; ECM fuel injection/ignition enable inhibited.'
    ],
    pendingChecks: [
      'Battery terminal resting voltage test with calibrated digital multimeter (expect 12.4V - 12.8V at 25°C)',
      'Loaded battery cranking voltage drop test with multimeter (must not drop below 9.6V under crank load)',
      'OBD-II DTC scan for B-codes / immobilizer transponder key communication codes',
      'BCM / Immobilizer antenna coil wiring harness, connector pins, and power fuse check per service manual'
    ],
    testReadings: [
      {
        parameter: 'Battery Voltage (Reported)',
        measuredValue: '23.0',
        standardValue: '12.4 - 12.8',
        unit: 'V',
        isPass: false,
        status: 'SUPERSEDED',
        isWithdrawn: true,
        validationNote: 'WITHDRAWN / SUPERSEDED: A reported 23V reading on a nominal 12V vehicle is abnormal and unverified. Safe investigation and calibrated meter re-testing required.'
      },
      {
        parameter: 'Cranking Speed (Acoustic Estimate)',
        measuredValue: '250',
        standardValue: '>= 200',
        unit: 'RPM',
        isPass: false,
        status: 'SUPERSEDED',
        isWithdrawn: true,
        validationNote: 'WITHDRAWN / SUPERSEDED: Acoustic estimate without tachometer or scan tool measurement cannot be classified as verified evidence.'
      }
    ],
    suspectedFault: 'Immobilizer security lockout or transponder antenna ring power/communication failure',
    rootCause: 'Not Established',
    recommendedActions: [
      'Do NOT replace any electronic control units, fuel pumps, or immobilizer modules based on AI hypothesis alone.',
      'Perform OBD-II diagnostic scan with scanner to read body control / immobilizer fault codes.',
      'Physically measure battery resting voltage with calibrated digital multimeter against service manual spec.'
    ],
    safetyCheckCompleted: true,
    partsRequired: ['Not Authorized'],
    revisions: [
      {
        revisionNumber: 1,
        timestamp: '2025-02-22T08:45:00.000Z',
        authorName: 'Anil Kumar (Workshop Master)',
        authorRole: 'supervisor',
        changeType: 'SUPERVISOR_RETURN',
        summaryOfChanges: 'Returned for correction: Unsupported 23V battery reading and 250 RPM estimate withdrawn. Complaint updated to remove unmeasured speed claims. Registration set to Not Provided. Root cause set to Not Established. Pending OBD-II DTC scan and physical multimeter re-testing required.',
        previousSnapshot: {
          vehicleReg: 'MH-12-DE-4412',
          rootCause: 'Immobilizer BCM failure',
          suspectedFault: 'BCM unit defective',
          recommendedActions: ['Replace BCM unit'],
          partsRequired: ['Body Control Module'],
          testReadings: [
            { parameter: 'Battery Voltage', measuredValue: '23.0', standardValue: '12.6', unit: 'V', isPass: true }
          ],
          diagnosticFindings: ['Immobilizer blinking; battery 23V PASS']
        }
      }
    ],
    supervisorSignOff: {
      supervisorName: 'Anil Kumar (Workshop Master)',
      supervisorId: 'SUP-MM-004',
      timestamp: '2025-02-22T08:45:00.000Z',
      decision: JobCardStatus.CORRECTIONS_REQUESTED,
      feedback: 'Physical verification failed: A reported 23V reading on a nominal 12V Brezza is abnormal and unverified; it cannot be classified as PASS. Acoustic cranking estimate cannot be accepted as verified RPM. Re-test battery voltage safely and scan for immobilizer DTCs before resubmitting.',
      physicalVerificationConfirmed: false
    },
    competencyMapped: ['MMV-ELEC-01', 'MMV-ELEC-02']
  },

  // SAMPLE DEMO JOBS (Clearly isolated as demonstration records)
  {
    id: 'jc-101',
    jobCardNumber: 'MM-SAMPLE-081',
    vehicleReg: 'MH-12-DE-4412',
    vehicleModel: 'Tata Nexon 1.2 Petrol',
    engineType: '3-Cylinder Turbo Petrol',
    odometer: '48,200 km',
    customerComplaint: 'Engine cranks vigorously at key turn but fails to start after overnight parking.',
    assignedTechnician: 'Rahul Verma',
    technicianRole: 'ITI 2nd Year Apprentice (MMV)',
    creationDate: '2025-02-21T08:00:00.000Z',
    status: JobCardStatus.SUBMITTED,
    isSample: true,
    userReportedObservations: [
      'Customer reports engine cranks fast but fails to fire up after heavy overnight rain.'
    ],
    diagnosticFindings: [
      'Battery resting voltage tested 12.6V with calibrated digital multimeter (Healthy).',
      'Engine cranking speed logged ~250 RPM; loaded voltage drop is 10.5V (Within spec >=9.6V under test conditions).',
      'Fuel pump humming sound completely absent when Key is turned to ON position.',
      'Swapped R4 Relay with Horn Relay -> Fuel pump primed immediately and engine fired up!'
    ],
    pendingChecks: [],
    testReadings: [
      { parameter: 'Battery Resting Voltage', measuredValue: '12.6', standardValue: '>= 12.4', unit: 'V', isPass: true, status: 'PASS', validationNote: 'Normal 12V resting voltage under ambient conditions' },
      { parameter: 'Cranking Speed', measuredValue: '250', standardValue: '>= 200', unit: 'RPM', isPass: true, status: 'PASS', validationNote: 'Instrumented cranking RPM' },
      { parameter: 'Cranking Loaded Voltage', measuredValue: '10.5', standardValue: '>= 9.6', unit: 'V', isPass: true, status: 'PASS', validationNote: 'Loaded voltage drop within specification' },
      { parameter: 'Fuel Pump Prime Sound', measuredValue: 'Silent', standardValue: 'Audible Hum', unit: 'Sound', isPass: false, status: 'FAIL', validationNote: 'Absence of priming buzz on Key-ON' }
    ],
    suspectedFault: 'In-tank fuel pump electrical supply or relay actuation fault',
    rootCause: 'Fuel pump relay (R4) coil failed open-circuit. In-tank pump motor verified fully functional.',
    recommendedActions: [
      'Replace only the small 4-pin 12V 30A micro relay.',
      'Do NOT replace the expensive fuel pump assembly.'
    ],
    safetyCheckCompleted: true,
    partsRequired: ['Automotive 12V 30A Mini Relay'],
    competencyMapped: ['MMV-ELEC-02', 'MMV-FUEL-01']
  },
  {
    id: 'jc-102',
    jobCardNumber: 'MM-SAMPLE-082',
    vehicleReg: 'DL-03-CB-9021',
    vehicleModel: 'Maruti Suzuki Dzire 1.3 Diesel',
    engineType: '4-Cyl CRDi Diesel',
    odometer: '1,12,000 km',
    customerComplaint: 'Black smoke on acceleration and low engine power.',
    assignedTechnician: 'Priya Sharma',
    technicianRole: 'Junior Technician',
    creationDate: '2025-02-20T08:00:00.000Z',
    status: JobCardStatus.APPROVED,
    isSample: true,
    userReportedObservations: ['Driver noticed whistling noise under throttle alongside black exhaust smoke.'],
    diagnosticFindings: [
      'Found small 15mm split crack on turbo boost rubber pipe near intercooler.',
      'Charge air escaping with hissing noise under throttle, causing insufficient air relative to injected fuel (rich mixture producing black smoke).'
    ],
    pendingChecks: [],
    testReadings: [
      { parameter: 'Turbo Boost Pressure', measuredValue: '1.2', standardValue: '1.9 - 2.1', unit: 'Bar', isPass: false, status: 'FAIL', validationNote: 'Low boost pressure caused by split hose' }
    ],
    suspectedFault: 'Turbocharger boost pressure air leak downstream of compressor',
    rootCause: 'Perforated intercooler boost hose leaking intake charge air.',
    recommendedActions: [
      'Replaced split hose with OEM reinforced silicone hose.',
      'Torqued hose clamps to 5.5 Nm.'
    ],
    safetyCheckCompleted: true,
    partsRequired: ['Intercooler Rubber Hose (PN: 13910M86J00)'],
    supervisorSignOff: {
      supervisorName: 'Anil Kumar (Workshop Master)',
      supervisorId: 'SUP-MM-004',
      timestamp: '2025-02-20T14:30:00.000Z',
      decision: JobCardStatus.APPROVED,
      feedback: 'Great diagnostic work. Inspected charge air plumbing before wrongly condemning turbocharger unit.',
      physicalVerificationConfirmed: true
    },
    competencyMapped: ['MMV-ENG-03', 'MMV-SAFE-01']
  }
];

export const INITIAL_COMPETENCIES: CompetencyItem[] = [
  {
    id: 'MMV-ELEC-01',
    code: 'MMV-ELEC-01',
    title: 'Battery & Starting Circuit Test',
    category: 'Electrical & Starting',
    level: CompetencyLevel.SUPERVISOR_VERIFIED,
    attemptsCount: 4,
    verifiedBy: 'Anil Kumar (Chief Supervisor)',
    verifiedAt: '2025-02-14',
    description: 'Use a digital multimeter to measure battery voltage resting and loaded cranking voltage drop according to manufacturer test conditions.',
    eli15Tip: 'A healthy 12V battery shows about 12.4V-12.8V resting at room temperature. While cranking, loaded voltage must remain above 9.6V under standard test conditions.'
  },
  {
    id: 'MMV-ELEC-02',
    code: 'MMV-ELEC-02',
    title: 'Relay & Fuse Testing',
    category: 'Electrical & Starting',
    level: CompetencyLevel.ASSESSED,
    attemptsCount: 2,
    description: 'Find blown fuses using a test light or multimeter, and test electromagnetic relay coils without bypassing or inserting incorrect ratings.',
    eli15Tip: 'A relay is an electromagnetic switch controlled by the car computer. If a replacement fuse blows again, STOP immediately and call your supervisor.'
  },
  {
    id: 'MMV-FUEL-01',
    code: 'MMV-FUEL-01',
    title: 'Fuel Pump & Rail Pressure Check',
    category: 'Fuel & Combustion',
    level: CompetencyLevel.ATTEMPTED,
    attemptsCount: 1,
    description: 'Verify electrical fuel pump priming and measure fuel line pressure safely using a calibrated mechanical pressure gauge or scan tool PID.',
    eli15Tip: 'Fuel pump priming behavior varies by vehicle. A buzzing hum proves electric motor operation, but only a pressure gauge or rail transducer verifies delivered fuel pressure.'
  },
  {
    id: 'MMV-ENG-03',
    code: 'MMV-ENG-03',
    title: 'Turbocharger Boost Pipe Inspection',
    category: 'Engine Mechanical',
    level: CompetencyLevel.SUPERVISOR_VERIFIED,
    attemptsCount: 3,
    verifiedBy: 'Anil Kumar (Chief Supervisor)',
    verifiedAt: '2025-02-18',
    description: 'Check intake rubber hoses for splits, oily residue, and loose hose clamps using smoke testing or physical boost logging.',
    eli15Tip: 'In diesel engines, an intake air leak downstream of the turbo results in insufficient air relative to injected fuel, producing dense black smoke and power loss.'
  },
  {
    id: 'MMV-SAFE-01',
    code: 'MMV-SAFE-01',
    title: 'Workshop Safety & Vehicle Lifting Rules',
    category: 'Safety & Shop Protocol',
    level: CompetencyLevel.SUPERVISOR_VERIFIED,
    attemptsCount: 6,
    verifiedBy: 'Anil Kumar (Chief Supervisor)',
    verifiedAt: '2025-02-10',
    description: 'Apply wheel chocks on stable, level ground, raise at approved manufacturer lift points, and seat mechanical locking jack stands before working underneath.',
    eli15Tip: 'Never crawl under a vehicle held only by a hydraulic trolley jack. Always chock opposite wheels, use level solid ground, and rest the vehicle on rated steel jack stands.'
  }
];

export const MMV_QUIZ_BANK: Record<LanguagePreference, QuizQuestion[]> = {
  english: [
    {
      id: 'q1',
      category: 'Starting & Electrical',
      question: 'When you turn the key, the engine cranks at normal speed (~250 RPM) but does not fire up. What does this normal cranking confirm?',
      options: [
        'The starter circuit can rotate the engine, but loaded battery voltage and overall state of health still require verified testing',
        'The battery has 100% full capacity and is completely healthy',
        'The starter motor and battery are completely defect-free under all conditions',
        'The fuel injection delivery and spark timing are working normally'
      ],
      correctIndex: 0,
      explanation: 'Normal cranking confirms that the starter circuit has enough power to spin the flywheel under current test conditions. However, cranking speed alone does NOT establish complete battery state of health (SOH). An inductive loaded voltage-drop test (must stay >= 9.6V while cranking at 20°C–25°C) is required because an internally degraded battery can spin the motor yet drop voltage so low that the engine control module (ECM) cannot trigger fuel injectors or ignition coils.',
      practicalTip: 'Never assume a battery is healthy just because it cranks. Always attach a digital multimeter to battery terminals during crank — if loaded voltage plunges below 9.6V, ECM processor logic or ignition coils may inhibit start.',
      simpleExplanation: 'Cranking shows the engine can rotate, but you still need a multimeter test to verify that battery voltage does not drop below 9.6V under load!'
    },
    {
      id: 'q2',
      category: 'Fuel Delivery',
      question: 'You turn the ignition key to the ON position (without cranking). What quiet sound should you hear on vehicles equipped with Key-ON priming?',
      options: [
        'A low electric buzzing hum (Fuel pump priming fuel line pressure, though priming strategy varies by vehicle)',
        'A loud continuous horn honk',
        'Water splashing inside the radiator expansion tank',
        'The radiator cooling fan blowing at maximum speed'
      ],
      correctIndex: 0,
      explanation: 'On vehicles configured for Key-ON priming, the in-tank electric fuel pump primes for 2–3 seconds to build line pressure. Note that fuel pump priming strategies vary across manufacturers (some prime at driver door opening, others only upon crank). An audible hum proves electrical motor operation, but only a pressure gauge proves correct delivered fuel pressure.',
      practicalTip: 'If you hear complete silence on a Key-ON priming vehicle, consult the manufacturer service manual before dropping the fuel tank.',
      simpleExplanation: 'The fuel pump wakes up to pump petrol to the fuel rail. However, hearing the pump hum does not prove fuel pressure is correct until you test it with a gauge!'
    },
    {
      id: 'q3',
      category: 'Workshop Safety',
      question: 'Why must you NEVER crawl under a vehicle supported ONLY by a hydraulic trolley jack?',
      options: [
        'Hydraulic seals or valve pressure can fail suddenly and drop the vehicle; wheel chocks and rated mechanical stands on level ground are mandatory',
        'It drains the vehicle 12V battery',
        'It causes tyre pressure to leak out',
        'It scratches the vehicle chassis paint'
      ],
      correctIndex: 0,
      explanation: 'Hydraulic jacks rely on fluid pressure and O-ring seals that can rupture without warning. Proper workshop lifting requires stable level ground, wheel chocks on unlifted wheels, approved lifting points, and rated mechanical steel jack stands.',
      practicalTip: 'Always chock opposite wheels, lift at manufacturer lift points, lower onto rated mechanical jack stands, and push the car firmly with both hands before sliding underneath.',
      simpleExplanation: 'Hydraulic jacks can drop without warning. Solid mechanical steel jack stands and wheel chocks on level ground are mandatory to keep you safe!'
    }
  ],
  hindi: [
    {
      id: 'q1',
      category: 'स्टार्टिंग व इलेक्ट्रिकल',
      question: 'चाबी घुमाने पर इंजन सामान्य गति (~250 RPM) से क्रैंक होता है लेकिन स्टार्ट नहीं होता। यह सामान्य क्रैंकिंग क्या साबित करती है?',
      options: [
        'स्टार्टर सर्किट इंजन को घुमा पा रहा है, लेकिन लोड पर बैटरी वोल्टेज और संपूर्ण सेहत जांचना अभी भी आवश्यक है',
        'बैटरी पूरी तरह 100% स्वस्थ है और इसकी पूरी क्षमता सुरक्षित है',
        'स्टार्टर मोटर और बैटरी हर परिस्थिति में पूर्णतः दोषमुक्त हैं',
        'फ्यूल डिलीवरी और स्पार्क टाइमिंग बिल्कुल सही काम कर रहे हैं'
      ],
      correctIndex: 0,
      explanation: 'सामान्य क्रैंकिंग केवल यह दर्शाती है कि स्टार्टर सर्किट वर्तमान स्थिति में इंजन घुमा पा रहा है। यह बैटरी की पूर्ण स्टेट ऑफ हेल्थ (SOH) सिद्ध नहीं करता। क्रैंकिंग लोड के दौरान टर्मिनल वोल्टेज >=9.6V रहनी चाहिए, अन्यथा कमजोर बैटरी पर ECM इंजेक्टर या स्पार्क पल्स बंद कर देता है।',
      practicalTip: 'सिर्फ क्रैंक होने से बैटरी को 100% सही न समझें। क्रैंकिंग के समय मल्टीमीटर से वोल्टेज मापें — यदि यह 9.6V से नीचे गिरती है, तो ECM काम नहीं करेगा।',
      simpleExplanation: 'क्रैंकिंग से केवल इंजन का घूमना दिखता है, पर लोड पड़ने पर बैटरी वोल्टेज 9.6V से कम नहीं गिरनी चाहिए!'
    },
    {
      id: 'q2',
      category: 'फ्यूल सिस्टम',
      question: 'इग्निशन चाबी को ON पोजीशन पर रखने पर (Key-ON प्राइमिंग वाले वाहनों में) पीछे की सीट के नीचे से 2 सेकंड तक कौन सी हल्की आवाज आनी चाहिए?',
      options: [
        'एक हल्की इलेक्ट्रिक भिनभिनाहट (फ्यूल पंप प्राइमिंग, हालांकि प्राइमिंग तकनीक वाहन अनुसार बदल सकती है)',
        'लगातार बजने वाले हॉर्न की तेज आवाज',
        'रेडिएटर में पानी छलकने की आवाज',
        'रेडिएटर पंखे की अधिकतम गति की आवाज'
      ],
      correctIndex: 0,
      explanation: 'Key-ON प्राइमिंग वाले वाहनों में इलेक्ट्रिक फ्यूल पंप 2-3 सेकंड के लिए प्राइम होता है। ध्यान दें कि प्राइमिंग रणनीति निर्माता के अनुसार बदल सकती है। पंप की आवाज मोटर चलने का प्रमाण है, लेकिन सही प्रेशर केवल प्रेशर गेज से साबित होता है।',
      practicalTip: 'यदि चाबी ON पर पूरी तरह सन्नाटा रहे, तो फ्यूल टैंक खोलने से पहले वाहन के सर्विस मैनुअल के अनुसार वायरिंग और रिले जांचें।',
      simpleExplanation: 'फ्यूल पंप टैंक से पेट्रोल को आगे भेजने के लिए जागता है। पर केवल आवाज से सही प्रेशर सिद्ध नहीं होता, गेज से नापना जरूरी है।'
    },
    {
      id: 'q3',
      category: 'वर्कशॉप सुरक्षा',
      question: 'केवल हाइड्रोलिक ट्रॉली जैक पर टिकी गाड़ी के नीचे कभी भी क्यों नहीं जाना चाहिए?',
      options: [
        'हाइड्रोलिक सील या ऑयल प्रेशर अचानक फेल होकर गाड़ी को नीचे गिरा सकता है; समतल जमीन पर व्हील चॉक और स्टील जैक स्टैंड अनिवार्य हैं',
        'इससे 12V बैटरी डिस्चार्ज हो जाती है',
        'इससे टायर की हवा निकल जाती है',
        'इससे गाड़ी के चेसिस का पेंट खराब हो जाता है'
      ],
      correctIndex: 0,
      explanation: 'हाइड्रोलिक जैक ऑयल सील पर निर्भर होते हैं जो बिना चेतावनी लीक हो सकते हैं। गाड़ी उठाने के लिए समतल जमीन, व्हील चॉक, सही लिफ्टिंग पॉइंट और मैकेनिकल स्टील जैक स्टैंड अनिवार्य हैं।',
      practicalTip: 'हमेशा विपरीत पहियों पर चॉक लगाएं, निर्माता के लिफ्ट पॉइंट्स पर उठाएं, रेटेड जैक स्टैंड पर टिकाएं और हिलाकर मजबूती जांचें।',
      simpleExplanation: 'हाइड्रोलिक जैक कभी भी गिर सकता है। व्हील चॉक और मजबूत स्टील जैक स्टैंड ही जान बचाते हैं!'
    }
  ],
  hinglish: [
    {
      id: 'q1',
      category: 'Starting & Electrical',
      question: 'Key ghumane par engine normal speed (~250 RPM) par crank ho raha hai par start nahi hota. Ye normal cranking kya confirm karti hai?',
      options: [
        'Starter circuit engine ko rotate kar sakta hai, par loaded battery voltage aur complete state of health test karna abhi baaki hai',
        'Battery 100% full capacity aur full health me hai',
        'Starter motor aur battery poori tarah se defect-free hain',
        'Fuel delivery aur ignition spark already properly kaam kar rahe hain'
      ],
      correctIndex: 0,
      explanation: 'Normal cranking sirf ye prove karti hai ki starter circuit engine ko ghumane me capable hai. Ye complete battery health confirm nahi karti; cranking load ke dauran voltage drop (>=9.6V) multimeter se test karna zaroori hai, warna weak battery par ECM injectors fire nahi karega.',
      practicalTip: 'Kabhi bhi sirf crank sound sunkar battery ko 100% ok mat maano. Cranking ke waqt terminal voltage check karo — agar 9.6V se kam drop hui to ECM ignition cut kar dega.',
      simpleExplanation: 'Cranking ka matlab engine rotate ho raha hai, par loaded voltage 9.6V se niche nahi girni chahiye!'
    },
    {
      id: 'q2',
      category: 'Fuel Delivery',
      question: 'Key-ON priming wale vehicles me ignition ON karte hi (start kiye bina) rear seat area se 2 second ke liye kaunsi quiet sound aani chahiye?',
      options: [
        'Low electric buzzing hum (Fuel pump line pressure prime karna, halanki priming strategy vehicle ke anusar vary karti hai)',
        'Loud horn honk ki sound',
        'Radiator me paani chhalakne ki sound',
        'Cooling fan ka full speed par chalna'
      ],
      correctIndex: 0,
      explanation: 'Key-ON priming vehicles me electric fuel pump 2-3 second prime hota hai. Dhyaan rahe ki priming behavior car model ke according alag ho sakta hai. Pump ki sound motor chalna prove karti hai, par correct pressure sirf mechanical gauge se verify hota hai.',
      practicalTip: 'Agar Key-ON par complete silence ho, to tank kholne se pehle car ke service manual wiring aur fuse diagram ko refer karein.',
      simpleExplanation: 'Fuel pump 2 second ke liye pressure build karta hai. Par sound sunne se pressure confirm nahi hota, gauge se test karna zaroori hai!'
    },
    {
      id: 'q3',
      category: 'Workshop Safety',
      question: 'Sirf hydraulic trolley jack par khadi gaadi ke neeche kyu nahi jaana chahiye?',
      options: [
        'Hydraulic seals ya oil pressure achanak leak ho kar gaadi gira sakta hai; level ground par wheel chocks aur rated steel jack stands mandatory hain',
        'Isse gaadi ki battery discharge ho jaati hai',
        'Isse tyre ka air pressure drop ho jaata hai',
        'Isse chassis ka paint scratch ho sakta hai'
      ],
      correctIndex: 0,
      explanation: 'Hydraulic jacks fluid pressure aur O-rings par depend karte hain jo bina warning burst ho sakte hain. Proper lifting ke liye stable level ground, opposite wheels par chocks, approved lifting points, aur solid steel jack stands lagana mandatory hai.',
      practicalTip: 'Hamesha opposite wheels par chocks lagao, chassis lift point use karo, mechanical jack stands par rest karo aur dono haathon se push karke firmness check karo.',
      simpleExplanation: 'Hydraulic jack achanak drop ho sakta hai. Level ground, wheel chocks aur steel jack stands aapko safe rakhte hain!'
    }
  ]
};
