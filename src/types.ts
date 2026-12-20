export type TabId =
  | 'hoje'
  | 'trilha'
  | 'cards'
  | 'pratica'
  | 'converse'
  | 'phrasebook'
  | 'exame';

export type UiLanguage = 'en' | 'fr' | 'darija' | 'pt';

export type VoiceGender = 'female' | 'male';

export type DailyGoalMinutes = 10 | 15 | 30;

export type FlashcardSessionSize = 10 | 15 | 20;

export type FlashcardStudyDirection = 'pt-to-meaning' | 'meaning-to-pt' | 'audio-only';

export type ModuleStepId = 'explicacao' | 'dialogo' | 'vocabulario' | 'quiz';

export type LevelCode = 'Pre-A1' | 'A1' | 'A1+' | 'A2' | 'A2+' | 'B1';

export interface DisplayOptions {
  showDarijaAr: boolean;
  showDarijaLat: boolean;
  showMeaningEnFr: boolean;
  showPhonetics: boolean;
  showFrenchBridge: boolean;
}

export type FlashcardCategory =
  | 'Survival'
  | 'Supermarket & Food'
  | 'Health & Pharmacy'
  | 'Polícia Federal & Docs'
  | 'Banking & Business'
  | 'Verbs & Connectors'
  | 'Street Slang'
  | 'False Friends (FR vs. PT)';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  cardId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: number; // timestamp ms
  lastReviewedAt: number; // timestamp ms
}

export interface FlashcardItem {
  id: string;
  category: FlashcardCategory;
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  meaningEn?: string;
  meaningFr?: string;
  frenchBridge?: string;
  isFalseFriend?: boolean;
  examplePt: string;
  exampleDarijaAr: string;
  exampleDarijaLat: string;
  isCustom?: boolean;
}

export interface ComparisonRow {
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  note?: string;
}

export interface GrammarSection {
  heading: string;
  explanationDarijaAr: string;
  explanationDarijaLat: string;
  brazilianShortcut?: string;
  frenchBridge?: string;
  falseFriendWarning?: string;
  table?: ComparisonRow[];
}

export interface DialogueLine {
  speaker: string;
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  frenchBridge?: string;
}

export interface ModuleVocab {
  id: string;
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  frenchBridge?: string;
  isFalseFriend?: boolean;
  examplePt: string;
  exampleDarijaAr: string;
  exampleDarijaLat: string;
  category: FlashcardCategory;
}

export type QuizQuestionType = 'multiple-choice' | 'fill-blank' | 'word-order';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  promptPt: string;
  promptDarijaAr: string;
  promptDarijaLat: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  words?: string[];
  explanationDarijaAr: string;
  explanationDarijaLat: string;
}

export interface CurriculumModule {
  id: string;
  number: number;
  phase: 1 | 2 | 3 | 4;
  phaseTitle: string;
  cefrLevel: 'A1' | 'A1–A2' | 'A2' | 'A2–B1';
  titlePt: string;
  titleDarijaAr: string;
  titleDarijaLat: string;
  summaryPt: string;
  skillFocus: 'auditiva' | 'leitora' | 'escrita' | 'oral';
  sections: GrammarSection[];
  dialogueContext: string;
  dialogue: DialogueLine[];
  vocabulary: ModuleVocab[];
  quiz: QuizQuestion[];
}

export interface DictationItem {
  id: string;
  level: 'A1' | 'A2' | 'B1';
  topic: string;
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  distractorWords: string[];
}

export interface SpeakingItem {
  id: string;
  focus: string;
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  tipDarijaLat: string;
  tipDarijaAr: string;
}

export interface RoleplayOption {
  id: string;
  pt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  naturalness: 'natural' | 'acceptable' | 'trap';
  feedbackDarijaAr: string;
  feedbackDarijaLat: string;
  nextNodeId: string | null;
}

export interface RoleplayNode {
  id: string;
  npcName: string;
  npcRole: string;
  npcPt: string;
  npcPhonetic: string;
  npcDarijaAr: string;
  npcDarijaLat: string;
  options: RoleplayOption[];
}

export interface RoleplayScenario {
  id: string;
  titlePt: string;
  titleDarijaAr: string;
  titleDarijaLat: string;
  setting: string;
  difficulty: 'A1' | 'A2' | 'B1';
  startNodeId: string;
  nodes: Record<string, RoleplayNode>;
}

export interface ExamMcqQuestion {
  id: string;
  passageId: string;
  questionPt: string;
  options: string[];
  correctIndex: number;
  explanationDarijaAr: string;
  explanationDarijaLat: string;
}

export interface ExamAudioPassage {
  id: string;
  title: string;
  context: string;
  transcriptPt: string;
}

export interface ExamReadingPassage {
  id: string;
  title: string;
  sourceType: string;
  contentPt: string;
}

export interface ExamWritingTask {
  title: string;
  promptPt: string;
  promptDarijaAr: string;
  promptDarijaLat: string;
  minWords: number;
  maxWords: number;
  checklist: string[];
  rubricCriteria: { id: string; label: string; maxPoints: number; description: string }[];
  modelAnswerPt: string;
}

export interface ExamOralQuestion {
  id: string;
  examinerQuestionPt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  suggestedPoints: string[];
  sampleAnswerPt: string;
}

export interface MecMockExam {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  listeningPassages: ExamAudioPassage[];
  listeningQuestions: ExamMcqQuestion[];
  readingPassages: ExamReadingPassage[];
  readingQuestions: ExamMcqQuestion[];
  writingTask: ExamWritingTask;
  oralQuestions: ExamOralQuestion[];
}

export interface ExamAttemptRecord {
  id: string;
  examId: string;
  examTitle: string;
  completedAt: string;
  listeningScore: number;
  readingScore: number;
  writingScore: number;
  oralScore: number;
  totalScore: number;
  passed: boolean;
  writingText: string;
  wrongAnswers: {
    part: 'Auditiva' | 'Leitora';
    questionPt: string;
    chosen: string;
    correct: string;
    explanationDarijaAr: string;
    explanationDarijaLat: string;
  }[];
}

export interface TutorCoachingNote {
  isNatural: boolean;
  naturalPt: string;
  explanation: string;
  phonetic?: string;
  darijaAr?: string;
  darijaLat?: string;
}

export interface LevelEvaluationRecord {
  id: string;
  completedAt: string;
  mode: 'conversation' | 'guided-test';
  level: LevelCode;
  levelLabel: string;
  mecReadinessPercent: number;
  skills: {
    grammar: number;
    vocabulary: number;
    naturalness: number;
    clarity: number;
  };
  strengths: string[];
  weaknesses: {
    issue: string;
    moduleId: string;
    moduleTitle: string;
  }[];
  corrections: {
    original: string;
    naturalPt: string;
    explanation: string;
    phonetic?: string;
    darijaAr?: string;
    darijaLat?: string;
  }[];
}

export interface WeakSpotItem {
  id: string;
  source: 'quiz' | 'dictation' | 'verb' | 'tutor';
  promptPt: string;
  expectedPt: string;
  explanation?: string;
  darijaAr?: string;
  darijaLat?: string;
  moduleId?: string;
  correctStreak: number;
  createdAt: string;
}

export interface QuickHelperResult {
  naturalPt: string;
  formalPt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  explanation: string;
  frenchBridge?: string;
  source: 'ai' | 'offline';
}

export type CelpeBrasBand =
  | 'Básico'
  | 'Intermediário'
  | 'Intermediário Superior'
  | 'Avançado';

export interface ExamPrepWeakSpotDraft {
  promptPt: string;
  expectedPt: string;
  explanation?: string;
  darijaAr?: string;
  darijaLat?: string;
}

export interface OralInterviewEvaluation {
  id: string;
  completedAt: string;
  scores: {
    comprehension: number;
    fluency: number;
    grammar: number;
    vocabulary: number;
  };
  averageScore: number;
  band: CelpeBrasBand;
  strengthsFixes: string[];
  weakSpots: ExamPrepWeakSpotDraft[];
  source: 'ai' | 'offline';
}

export interface MiniTaskImprovement {
  original: string;
  improved: string;
}

export interface MiniTaskEvaluation {
  taskId: string;
  completedAt: string;
  taskCompletionScore: number;
  toneScore: number;
  overallScore: number;
  correctedPt: string;
  keyImprovements: MiniTaskImprovement[];
  explanation: string;
  weakSpots: ExamPrepWeakSpotDraft[];
  source: 'ai' | 'offline';
}

export interface ExamPrepProgress {
  bestOralBand: CelpeBrasBand | null;
  bestOralAverage: number;
  completedTaskIds: string[];
  taskScores: Record<string, number>;
  oralHistory: OralInterviewEvaluation[];
}

export interface StreetTrapsProgress {
  bookmarkedIds: string[];
  masteredIds: string[];
  bestRapidFireScore: number;
  bestRapidFireStreak: number;
}

export interface UserProfile {
  id: 'profile_1' | 'profile_2';
  name: string;
  dailyGoalMinutes: DailyGoalMinutes;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  targetExamDate: string;
  voiceGender: VoiceGender;
  completedModules: string[];
  moduleStepsCompleted: Record<string, ModuleStepId[]>;
  moduleScores: Record<string, number>;
  srsState: Record<string, SrsCardState>;
  customCards: FlashcardItem[];
  savedVocabIds: string[];
  favoriteCardIds: string[];
  studyQueueCardIds: string[];
  displayOptions: DisplayOptions;
  flashcardSessionSize: FlashcardSessionSize;
  customNotes: Record<string, string>;
  practiceStats: {
    dictationsCompleted: number;
    speakingCompleted: number;
    roleplaysCompleted: string[];
    roleplaySimCompleted: string[];
    listenQuizCompleted: number;
    matchPairsCompleted: number;
    sentenceBuilderCompleted: number;
    verbsCompleted: number;
  };
  examHistory: ExamAttemptRecord[];
  examPrep: ExamPrepProgress;
  streetTraps: StreetTrapsProgress;
  levelHistory: LevelEvaluationRecord[];
  weakSpots: WeakSpotItem[];
  dailyRoutineDoneDate: string | null;
  dailyMiniDrillDoneDate: string | null;
}

export interface AppStateData {
  version: number;
  uiLanguage: UiLanguage;
  activeProfileId: 'profile_1' | 'profile_2';
  showFrenchBridgeGlobal: boolean;
  speechSpeed: 1.0 | 0.75;
  onboardingCompleted: boolean;
  lastSyncedFingerprint: string | null;
  profiles: {
    profile_1: UserProfile;
    profile_2: UserProfile;
  };
}

export interface AiWritingFeedback {
  scoreOutOf10: number;
  correctedText: string;
  summaryDarijaAr: string;
  summaryDarijaLat: string;
  corrections: {
    original: string;
    corrected: string;
    explanationDarijaAr: string;
    explanationDarijaLat: string;
  }[];
  frenchWarning?: string;
}
