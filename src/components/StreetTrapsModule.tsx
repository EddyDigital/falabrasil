import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Flame,
  MessageSquareQuote,
  RotateCcw,
  Search,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import type { UiLanguage, UserProfile } from '../types';
import {
  FALSE_FRIEND_TRAPS,
  STREET_PORTUGUESE_ITEMS,
  type StreetCategory,
} from '../data/streetTrapsData';
import { getStreetTrapsStrings } from '../utils/streetTrapsI18n';
import {
  buildRapidFireQuestion,
  computeComboMultiplier,
  computeQuestionPoints,
  type RapidFireMode,
  type RapidFireQuestion,
} from '../utils/streetTrapsQuiz';
import { stopSpeaking, type SpeechRate } from '../utils/speech';
import { AudioButton } from './AudioButton';

export type StreetTrapsSubTab = 'traps' | 'street' | 'quiz';

interface StreetTrapsModuleProps {
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onToggleBookmark: (itemId: string) => void;
  onCompleteRapidFire: (payload: {
    score: number;
    maxStreak: number;
    masteredItemIds: string[];
  }) => void;
  onLogWeakSpot: (entry: {
    source: 'quiz' | 'dictation' | 'verb' | 'tutor';
    promptPt: string;
    expectedPt: string;
    explanation?: string;
    darijaAr?: string;
    darijaLat?: string;
  }) => void;
  initialSubTab?: StreetTrapsSubTab;
}

const TOTAL_CATALOG_ITEMS = FALSE_FRIEND_TRAPS.length + STREET_PORTUGUESE_ITEMS.length;

export function StreetTrapsModule({
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onToggleBookmark,
  onCompleteRapidFire,
  onLogWeakSpot,
  initialSubTab = 'traps',
}: StreetTrapsModuleProps) {
  const s = getStreetTrapsStrings(uiLang);
  const [subTab, setSubTab] = useState<StreetTrapsSubTab>(initialSubTab);

  // Sync if launched from Dashboard spotlight directly to a specific tab
  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Tab 1: False Friends state
  const [trapQuery, setTrapQuery] = useState('');
  const [trapFilter, setTrapFilter] = useState<'all' | 'saved' | 'mastered'>('all');
  const [revealedTrapIds, setRevealedTrapIds] = useState<Record<string, boolean>>({});

  // Tab 2: Real Street PT state
  const [streetCat, setStreetCat] = useState<'all' | StreetCategory>('all');

  // Tab 3: 60-Second Rapid-Fire Quiz state
  const [quizMode, setQuizMode] = useState<RapidFireMode>('mixed');
  const [quizStage, setQuizStage] = useState<'ready' | 'playing' | 'summary'>('ready');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [currentQ, setCurrentQ] = useState<RapidFireQuestion | null>(null);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const recentIdsRef = useRef<string[]>([]);
  const masteredRunRef = useRef<Set<string>>(new Set());
  const scoreRef = useRef(0);
  const maxStreakRef = useRef(0);
  const advanceTimeoutRef = useRef<number | null>(null);
  const finalizedRef = useRef(false);

  const progress = profile.streetTraps ?? {
    bookmarkedIds: [],
    masteredIds: [],
    bestRapidFireScore: 0,
    bestRapidFireStreak: 0,
  };

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (advanceTimeoutRef.current) window.clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  const finalizeSprint = () => {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    if (advanceTimeoutRef.current) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    const finalScore = scoreRef.current;
    const finalMaxStreak = maxStreakRef.current;
    const masteredIds = Array.from(masteredRunRef.current);
    setIsNewBest(finalScore > (progress.bestRapidFireScore || 0) && finalScore > 0);
    onCompleteRapidFire({
      score: finalScore,
      maxStreak: finalMaxStreak,
      masteredItemIds: masteredIds,
    });
    setQuizStage('summary');
  };

  // Countdown timer for active sprint
  useEffect(() => {
    if (quizStage !== 'playing') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finalizeSprint();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [quizStage]);

  const startSprint = () => {
    stopSpeaking();
    if (advanceTimeoutRef.current) window.clearTimeout(advanceTimeoutRef.current);
    finalizedRef.current = false;
    recentIdsRef.current = [];
    masteredRunRef.current = new Set();
    scoreRef.current = 0;
    maxStreakRef.current = 0;

    setSecondsLeft(60);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setMissedCount(0);
    setIsNewBest(false);
    setPickedOption(null);

    const first = buildRapidFireQuestion(quizMode, uiLang, []);
    recentIdsRef.current = [first.itemId];
    setCurrentQ(first);
    setQuizStage('playing');
  };

  const handlePickOption = (opt: string) => {
    if (!currentQ || pickedOption !== null || quizStage !== 'playing') return;
    setPickedOption(opt);
    setAnsweredCount((n) => n + 1);

    const isRight = opt === currentQ.correctOption;
    if (isRight) {
      const nextStreak = streak + 1;
      const pts = computeQuestionPoints(nextStreak);
      const nextScore = scoreRef.current + pts;
      scoreRef.current = nextScore;
      maxStreakRef.current = Math.max(maxStreakRef.current, nextStreak);
      masteredRunRef.current.add(currentQ.itemId);

      setScore(nextScore);
      setStreak(nextStreak);
      setMaxStreak(maxStreakRef.current);
      setCorrectCount((n) => n + 1);
    } else {
      setStreak(0);
      setMissedCount((n) => n + 1);
      onLogWeakSpot({
        source: 'quiz',
        promptPt: currentQ.weakSpotPromptPt,
        expectedPt: currentQ.weakSpotExpectedPt,
        explanation: currentQ.explanation,
        darijaAr: currentQ.darijaAr,
        darijaLat: currentQ.darijaLat,
      });
    }

    advanceTimeoutRef.current = window.setTimeout(() => {
      if (finalizedRef.current) return;
      const nextQ = buildRapidFireQuestion(quizMode, uiLang, recentIdsRef.current.slice(-12));
      recentIdsRef.current = [...recentIdsRef.current.slice(-15), nextQ.itemId];
      setPickedOption(null);
      setCurrentQ(nextQ);
    }, isRight ? 420 : 850);
  };

  const filteredTraps = useMemo(() => {
    const q = trapQuery.trim().toLowerCase();
    return FALSE_FRIEND_TRAPS.filter((item) => {
      if (trapFilter === 'saved' && !progress.bookmarkedIds.includes(item.id)) return false;
      if (trapFilter === 'mastered' && !progress.masteredIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.pt.toLowerCase().includes(q) ||
        item.realMeaning[uiLang].toLowerCase().includes(q) ||
        item.trapGuess[uiLang].toLowerCase().includes(q) ||
        item.darijaLat.toLowerCase().includes(q)
      );
    });
  }, [trapQuery, trapFilter, progress.bookmarkedIds, progress.masteredIds, uiLang]);

  const filteredStreet = useMemo(() => {
    if (streetCat === 'all') return STREET_PORTUGUESE_ITEMS;
    return STREET_PORTUGUESE_ITEMS.filter((item) => item.category === streetCat);
  }, [streetCat]);

  const comboMult = computeComboMultiplier(streak);
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div className="space-y-6" data-testid="street-traps-module">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-amber-700">{s.moduleBadge}</p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{s.title}</h2>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">{s.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-3.5 py-2">
            <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5 tabular-nums">
              <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
              <span data-testid="street-traps-best-score">
                {s.bestScorePill(progress.bestRapidFireScore)}
              </span>
            </p>
          </div>
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl px-3.5 py-2">
            <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 tabular-nums">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span data-testid="street-traps-mastered-count">
                {s.masteredPill(progress.masteredIds.length, TOTAL_CATALOG_ITEMS)}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 3 Sub-Tabs Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
        {(
          [
            { id: 'traps' as const, label: s.tabs.traps, icon: AlertTriangle },
            { id: 'street' as const, label: s.tabs.street, icon: MessageSquareQuote },
            { id: 'quiz' as const, label: s.tabs.quiz, icon: Zap },
          ]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`st-tab-${tab.id}`}
              onClick={() => {
                stopSpeaking();
                setSubTab(tab.id);
              }}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: FALSE FRIENDS (26 TRAPS) ================= */}
      {subTab === 'traps' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={trapQuery}
                onChange={(e) => setTrapQuery(e.target.value)}
                placeholder={s.traps.searchPlaceholder}
                className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all' as const, label: s.traps.filterAll },
                  {
                    id: 'saved' as const,
                    label: s.traps.filterBookmarked(
                      FALSE_FRIEND_TRAPS.filter((t) => progress.bookmarkedIds.includes(t.id)).length
                    ),
                  },
                  {
                    id: 'mastered' as const,
                    label: s.traps.filterMastered(
                      FALSE_FRIEND_TRAPS.filter((t) => progress.masteredIds.includes(t.id)).length
                    ),
                  },
                ]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTrapFilter(f.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    trapFilter === f.id
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs font-medium text-slate-500 tabular-nums">
            {s.traps.countLabel(filteredTraps.length, FALSE_FRIEND_TRAPS.length)}
          </p>

          {filteredTraps.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              {s.traps.emptyBookmarks}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTraps.map((item) => {
                const isRevealed = Boolean(revealedTrapIds[item.id]);
                const isSaved = progress.bookmarkedIds.includes(item.id);
                const isMastered = progress.masteredIds.includes(item.id);

                return (
                  <article
                    key={item.id}
                    data-testid={`trap-card-${item.id}`}
                    className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                      isRevealed ? 'border-emerald-300' : 'border-slate-200 hover:border-rose-200'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Card Top Row: Category badges on Row 1, PT word + Audio cleanly aligned on Row 2 */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200">
                              {item.trapSource}
                            </span>
                            {isMastered && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>{s.traps.masteredBadge}</span>
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            data-testid={`bookmark-trap-${item.id}`}
                            onClick={() => onToggleBookmark(item.id)}
                            aria-label={isSaved ? s.traps.bookmarkedBtn : s.traps.bookmarkBtn}
                            className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                              isSaved
                                ? 'bg-amber-50 border-amber-300 text-amber-700'
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-4 h-4" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-xl font-extrabold text-slate-900 leading-snug break-words">
                              {item.pt}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">{item.phonetic}</p>
                          </div>
                          <AudioButton
                            text={item.pt}
                            rate={speechSpeed}
                            uiLang={uiLang}
                            onRateChange={onSpeechSpeedChange}
                            compact
                          />
                        </div>
                      </div>

                      {/* The Trap Box */}
                      <div className="bg-rose-50/75 border border-rose-200 rounded-xl p-3 space-y-0.5">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                          {s.traps.trapLabel}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-rose-950 leading-snug">
                          {item.trapGuess[uiLang]}
                        </p>
                      </div>

                      {/* Flipped / Revealed Real Meaning + Example */}
                      {isRevealed && (
                        <div className="space-y-3 pt-1">
                          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-2.5">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                              {s.traps.realMeaningLabel}
                            </p>
                            <p className="text-sm font-bold text-emerald-950 leading-snug">
                              {item.realMeaning[uiLang]}
                            </p>
                            <div className="pt-2 border-t border-emerald-200/70 space-y-1.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-900/10 text-[10px] font-bold tracking-wide text-emerald-900 uppercase">
                                Darija
                              </span>
                              <div className="rounded-lg bg-white/80 border border-emerald-200/70 px-3 py-2 space-y-1">
                                <p
                                  dir="rtl"
                                  lang="ar"
                                  className="font-arabic text-sm text-slate-900 text-right leading-relaxed"
                                >
                                  {item.darijaAr}
                                </p>
                                <p className="text-xs text-slate-700 font-medium pt-1 border-t border-slate-100">
                                  {item.darijaLat}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                {s.traps.exampleLabel}
                              </p>
                              <AudioButton
                                text={item.examplePt}
                                rate={speechSpeed}
                                uiLang={uiLang}
                                onRateChange={onSpeechSpeedChange}
                                compact
                              />
                            </div>
                            <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                              “{item.examplePt}”
                            </p>
                            <p className="text-xs text-slate-600">
                              {item.exampleTranslation[uiLang]}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      data-testid={`flip-trap-${item.id}`}
                      onClick={() =>
                        setRevealedTrapIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                        isRevealed
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isRevealed ? s.traps.hideBtn : s.traps.revealBtn}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: REAL STREET PORTUGUESE (26) ================= */}
      {subTab === 'street' && (
        <div className="space-y-4">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all' as const, label: s.street.allCategories },
                { id: 'contractions' as const, label: s.street.categories.contractions },
                { id: 'reactions' as const, label: s.street.categories.reactions },
                { id: 'social' as const, label: s.street.categories.social },
                { id: 'practical' as const, label: s.street.categories.practical },
              ]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-testid={`street-cat-${cat.id}`}
                onClick={() => setStreetCat(cat.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  streetCat === cat.id
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredStreet.map((item) => {
              const isSaved = progress.bookmarkedIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  data-testid={`street-row-${item.id}`}
                  className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5"
                >
                  {/* Side-by-Side Textbook vs Real Brazil */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
                    {/* Textbook Side */}
                    <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          {s.street.textbookCol}
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-slate-800 mt-1">
                          {item.textbookPt}
                        </p>
                      </div>
                      <div className="flex justify-end">
                        <AudioButton
                          text={item.textbookPt}
                          rate={speechSpeed}
                          uiLang={uiLang}
                          showSpeedToggle={false}
                          compact
                        />
                      </div>
                    </div>

                    {/* Arrow Connector */}
                    <div className="hidden md:flex md:col-span-1 items-center justify-center text-emerald-600">
                      <ArrowRight className="w-5 h-5" />
                    </div>

                    {/* Real Brazil Street Side */}
                    <div className="md:col-span-6 bg-emerald-50/75 border border-emerald-200 rounded-xl p-3.5 flex flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                            {s.street.streetCol}
                          </p>
                          <p className="text-base sm:text-lg font-extrabold text-emerald-950 mt-1">
                            {item.streetPt}
                          </p>
                          <p className="text-xs text-emerald-800/80 mt-0.5">{item.phonetic}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(item.id)}
                          aria-label={isSaved ? s.street.bookmarkedBtn : s.street.bookmarkBtn}
                          className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                            isSaved
                              ? 'bg-amber-50 border-amber-300 text-amber-700'
                              : 'bg-white border-emerald-200 text-slate-500 hover:bg-emerald-50'
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <div className="flex justify-end">
                        <AudioButton
                          text={item.streetPt}
                          rate={speechSpeed}
                          uiLang={uiLang}
                          onRateChange={onSpeechSpeedChange}
                          compact
                        />
                      </div>
                    </div>
                  </div>

                  {/* Meaning, Usage Note & Structured Darija Block */}
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                    <p className="text-sm font-bold text-slate-900">{item.meaning[uiLang]}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.usageNote[uiLang]}
                    </p>
                    <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-900/5 border border-slate-900/10 text-[10px] font-bold tracking-wide text-slate-600 uppercase">
                        Darija
                      </span>
                      <div className="rounded-lg bg-white border border-slate-200/70 px-3 py-2 space-y-1">
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-sm text-slate-900 text-right leading-relaxed"
                        >
                          {item.darijaAr}
                        </p>
                        <p className="text-xs text-slate-600 font-medium pt-1 border-t border-slate-100">
                          {item.darijaLat}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Real-Life Example */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs sm:text-sm">
                    <p className="text-slate-800">
                      <span className="font-semibold text-slate-500 mr-1.5">
                        {s.street.examplePrefix}
                      </span>
                      <span className="font-semibold text-slate-900">“{item.examplePt}”</span>
                    </p>
                    <AudioButton
                      text={item.examplePt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      showSpeedToggle={false}
                      compact
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: 60-SECOND RAPID-FIRE QUIZ ================= */}
      {subTab === 'quiz' && (
        <div className="max-w-3xl mx-auto">
          {quizStage === 'ready' && (
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <Zap className="w-4 h-4" />
                  <span>60s Sprint</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">{s.quiz.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.quiz.subtitle}</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">{s.quiz.modeLabel}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'traps' as const, label: s.quiz.modes.traps },
                      { id: 'street' as const, label: s.quiz.modes.street },
                      { id: 'mixed' as const, label: s.quiz.modes.mixed },
                    ]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      data-testid={`quiz-mode-${m.id}`}
                      onClick={() => setQuizMode(m.id)}
                      className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors ${
                        quizMode === m.id
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-600 tabular-nums">
                  {s.quiz.bestScore}:{' '}
                  <strong className="text-slate-900">{progress.bestRapidFireScore} pts</strong>
                </div>
                <button
                  type="button"
                  data-testid="start-rapid-fire-btn"
                  onClick={startSprint}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  <span>{s.quiz.startBtn}</span>
                </button>
              </div>
            </section>
          )}

          {quizStage === 'playing' && currentQ && (
            <section
              data-testid="rapid-fire-active"
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-5"
            >
              {/* Live HUD */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 tabular-nums">
                <div
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-sm font-extrabold ${
                    secondsLeft <= 10
                      ? 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <Timer className="w-4 h-4" />
                  <span data-testid="rapid-fire-timer">{secondsLeft}s</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-xs sm:text-sm font-bold text-slate-700">
                    {s.quiz.scoreLabel}:{' '}
                    <span data-testid="rapid-fire-score" className="text-emerald-700 font-extrabold">
                      {score}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-amber-700">
                    <Flame className="w-4 h-4" />
                    <span data-testid="rapid-fire-streak">{streak}</span>
                  </div>
                  {comboMult > 1 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-extrabold">
                      {s.quiz.comboBadge(comboMult)}
                    </span>
                  )}
                </div>
              </div>

              {/* Question Card */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 text-center space-y-3">
                <p className="text-xs font-bold text-emerald-700">
                  {currentQ.kind === 'trap' ? s.quiz.promptTrap : s.quiz.promptStreet}
                </p>
                <h3
                  data-testid="rapid-fire-prompt"
                  className="text-2xl sm:text-3xl font-extrabold text-slate-900"
                >
                  {currentQ.promptPt}
                </h3>
                <div className="flex justify-center">
                  <AudioButton
                    text={currentQ.promptPt}
                    rate={speechSpeed}
                    uiLang={uiLang}
                    onRateChange={onSpeechSpeedChange}
                    compact
                  />
                </div>
              </div>

              {/* 4 Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, idx) => {
                  const revealed = pickedOption !== null;
                  const isPicked = pickedOption === opt;
                  const isRight = opt === currentQ.correctOption;

                  let cls =
                    'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40';
                  if (revealed) {
                    if (isRight) {
                      cls = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold';
                    } else if (isPicked) {
                      cls = 'border-rose-500 bg-rose-50 text-rose-950 font-semibold';
                    } else {
                      cls = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={`${currentQ.itemId}-${idx}`}
                      type="button"
                      data-testid={`rapid-fire-opt-${idx}`}
                      data-correct={isRight ? 'true' : 'false'}
                      disabled={revealed}
                      onClick={() => handlePickOption(opt)}
                      className={`text-left min-h-[64px] p-4 rounded-xl border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span className="leading-snug">{opt}</span>
                      {revealed && isRight && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {revealed && isPicked && !isRight && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Feedback Line */}
              {pickedOption !== null && (
                <div
                  className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold ${
                    pickedOption === currentQ.correctOption
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border border-rose-200 text-rose-900'
                  }`}
                >
                  {pickedOption === currentQ.correctOption
                    ? s.quiz.correctFeedback
                    : s.quiz.wrongFeedback(currentQ.correctOption)}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  data-testid="rapid-fire-finish-early"
                  onClick={finalizeSprint}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline underline-offset-2"
                >
                  {s.quiz.summaryTitle.replace('!', '')}
                </button>
              </div>
            </section>
          )}

          {quizStage === 'summary' && (
            <section
              data-testid="rapid-fire-summary"
              className="bg-white border border-emerald-300 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  {isNewBest && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{s.quiz.newBestBadge}</span>
                    </span>
                  )}
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {s.quiz.summaryTitle}
                  </h3>
                </div>
                <p className="text-3xl font-extrabold text-emerald-700 tabular-nums">
                  {score} <span className="text-sm font-semibold text-slate-500">pts</span>
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <p className="text-xs text-slate-500">{s.quiz.finalScore}</p>
                  <p className="text-lg font-extrabold text-slate-900 mt-0.5">{score}</p>
                </div>
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <p className="text-xs text-slate-500">{s.quiz.bestScore}</p>
                  <p className="text-lg font-extrabold text-emerald-800 mt-0.5">
                    {Math.max(progress.bestRapidFireScore, score)}
                  </p>
                </div>
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <p className="text-xs text-slate-500">{s.quiz.accuracy}</p>
                  <p className="text-lg font-extrabold text-slate-900 mt-0.5">{accuracy}%</p>
                </div>
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5">
                  <p className="text-xs text-slate-500">{s.quiz.maxStreak}</p>
                  <p className="text-lg font-extrabold text-amber-700 mt-0.5">{maxStreak}</p>
                </div>
              </div>

              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-xs sm:text-sm text-amber-950 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  {missedCount > 0 ? s.quiz.weakSpotsAdded(missedCount) : s.quiz.noWeakSpots}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={startSprint}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{s.quiz.playAgainBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQuizStage('ready')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {s.quiz.modeLabel}
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
