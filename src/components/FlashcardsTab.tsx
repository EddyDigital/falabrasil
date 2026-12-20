import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RotateCw,
  Plus,
  Search,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  Headphones,
  BookmarkCheck,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import type {
  DisplayOptions,
  FlashcardCategory,
  FlashcardItem,
  FlashcardSessionSize,
  FlashcardStudyDirection,
  SrsRating,
  UiLanguage,
  UserProfile,
} from '../types';
import { FLASHCARD_CATEGORIES } from '../data/flashcards';
import { getCardEnFrLayer, getCardMeaning } from '../data/translations';
import { formatIntervalPreview, isCardDue } from '../utils/srs';
import { buildDailyFlashcardSession } from '../utils/practiceHelpers';
import { getUiStrings } from '../utils/i18n';
import type { SpeechRate } from '../utils/speech';
import { AudioButton } from './AudioButton';
import { DisplayOptionsPopover } from './DisplayOptionsPopover';
import { MeaningStack } from './MeaningStack';

interface FlashcardsTabProps {
  allCards: FlashcardItem[];
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: 'female' | 'male') => void;
  onUpdateSessionSize: (size: FlashcardSessionSize) => void;
  onRateCard: (cardId: string, rating: SrsRating) => void;
  onAddCustomCard: (card: FlashcardItem) => void;
}

const SESSION_SIZES: FlashcardSessionSize[] = [10, 15, 20];
const DIRECTIONS: FlashcardStudyDirection[] = ['pt-to-meaning', 'meaning-to-pt', 'audio-only'];

export function FlashcardsTab({
  allCards,
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onUpdateSessionSize,
  onRateCard,
  onAddCustomCard,
}: FlashcardsTabProps) {
  const t = getUiStrings(uiLang);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | FlashcardCategory>('ALL');
  const [viewMode, setViewMode] = useState<'study' | 'browse'>('study');
  const [direction, setDirection] = useState<FlashcardStudyDirection>('pt-to-meaning');
  const [flipped, setFlipped] = useState(false);
  const [frontShowPhonetics, setFrontShowPhonetics] = useState(profile.displayOptions.showPhonetics);
  const [practiceAllOverride, setPracticeAllOverride] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Calm daily session snapshot so rating cards advances smoothly from Card 1 -> Card N -> Complete
  const [sessionCardIds, setSessionCardIds] = useState<string[]>([]);
  const [sessionCursor, setSessionCursor] = useState(0);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionSeed, setSessionSeed] = useState(0);

  // Sync front phonetic toggle when displayOptions changes
  useEffect(() => {
    setFrontShowPhonetics(profile.displayOptions.showPhonetics);
  }, [profile.displayOptions.showPhonetics]);

  // Custom card form state
  const [newPt, setNewPt] = useState('');
  const [newPhonetic, setNewPhonetic] = useState('');
  const [newDarijaAr, setNewDarijaAr] = useState('');
  const [newDarijaLat, setNewDarijaLat] = useState('');
  const [newMeaningEn, setNewMeaningEn] = useState('');
  const [newCategory, setNewCategory] = useState<FlashcardCategory>('Survival');
  const [newFrenchBridge, setNewFrenchBridge] = useState('');
  const [newExamplePt, setNewExamplePt] = useState('');
  const [formError, setFormError] = useState('');

  const cardById = useMemo(() => {
    const map = new Map<string, FlashcardItem>();
    for (const c of allCards) map.set(c.id, c);
    return map;
  }, [allCards]);

  const filteredCards = useMemo(() => {
    if (selectedCategory === 'ALL') return allCards;
    return allCards.filter((c) => c.category === selectedCategory);
  }, [allCards, selectedCategory]);

  // Live due count for badge & session-complete summary
  const liveDueCount = useMemo(() => {
    const queueSet = new Set(profile.studyQueueCardIds);
    return filteredCards.filter(
      (c) => queueSet.has(c.id) || isCardDue(profile.srsState[c.id])
    ).length;
  }, [filteredCards, profile.srsState, profile.studyQueueCardIds]);

  const reviewedTodayCount = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const threshold = todayStart.getTime();
    return Object.values(profile.srsState).filter((s) => s.lastReviewedAt >= threshold).length;
  }, [profile.srsState]);

  // Rebuild session snapshot only when learner, category, cap, override, or explicit "Start Another Session" changes
  useEffect(() => {
    const { sessionCards } = buildDailyFlashcardSession(
      filteredCards,
      profile.srsState,
      profile.studyQueueCardIds,
      profile.flashcardSessionSize,
      practiceAllOverride
    );
    setSessionCardIds(sessionCards.map((c) => c.id));
    setSessionCursor(0);
    setSessionReviewed(0);
    setSessionXp(0);
    setSessionDone(false);
    setFlipped(false);
    // Intentionally omit profile.srsState from deps so rating a card doesn't reset the active session mid-way
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    profile.id,
    selectedCategory,
    profile.flashcardSessionSize,
    practiceAllOverride,
    sessionSeed,
    profile.studyQueueCardIds.length,
    allCards.length,
  ]);

  const activeSessionCards = useMemo(
    () => sessionCardIds.map((id) => cardById.get(id)).filter((c): c is FlashcardItem => Boolean(c)),
    [sessionCardIds, cardById]
  );

  const currentCard =
    !sessionDone && activeSessionCards.length > 0
      ? activeSessionCards[Math.min(sessionCursor, activeSessionCards.length - 1)]
      : null;

  const isCurrentQueued = currentCard
    ? profile.studyQueueCardIds.includes(currentCard.id)
    : false;

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!currentCard) return;
      onRateCard(currentCard.id, rating);
      const earned = rating === 'again' ? 4 : 8;
      setSessionReviewed((r) => r + 1);
      setSessionXp((x) => x + earned);
      setFlipped(false);

      if (sessionCursor + 1 >= activeSessionCards.length) {
        setSessionDone(true);
      } else {
        setSessionCursor((c) => c + 1);
      }
    },
    [currentCard, onRateCard, sessionCursor, activeSessionCards.length]
  );

  // Keyboard shortcuts: Space to flip, 1–4 to rate once flipped
  useEffect(() => {
    if (viewMode !== 'study' || showAddModal || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space' && !flipped) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      if (flipped) {
        if (e.key === '1') {
          e.preventDefault();
          handleRate('again');
        } else if (e.key === '2') {
          e.preventDefault();
          handleRate('hard');
        } else if (e.key === '3') {
          e.preventDefault();
          handleRate('good');
        } else if (e.key === '4') {
          e.preventDefault();
          handleRate('easy');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, showAddModal, currentCard, flipped, handleRate]);

  const browseCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredCards;
    return filteredCards.filter((c) => {
      const meaning = getCardMeaning(c, uiLang).toLowerCase();
      const enFr = (getCardEnFrLayer(c, uiLang) ?? '').toLowerCase();
      return (
        c.pt.toLowerCase().includes(q) ||
        c.darijaLat.toLowerCase().includes(q) ||
        c.darijaAr.includes(q) ||
        meaning.includes(q) ||
        enFr.includes(q) ||
        (c.frenchBridge ?? '').toLowerCase().includes(q)
      );
    });
  }, [filteredCards, searchQuery, uiLang]);

  const handleSaveCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPt.trim() || (!newDarijaLat.trim() && !newMeaningEn.trim())) {
      setFormError(t.cards.validationError);
      return;
    }
    const created: FlashcardItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      pt: newPt.trim(),
      phonetic: newPhonetic.trim() || newPt.trim(),
      darijaAr: newDarijaAr.trim() || newDarijaLat.trim() || newMeaningEn.trim(),
      darijaLat: newDarijaLat.trim() || newMeaningEn.trim(),
      meaningEn: newMeaningEn.trim() || undefined,
      meaningFr: newMeaningEn.trim() || undefined,
      frenchBridge: newFrenchBridge.trim() || undefined,
      examplePt: newExamplePt.trim() || newPt.trim(),
      exampleDarijaAr: newDarijaAr.trim() || newDarijaLat.trim() || newMeaningEn.trim(),
      exampleDarijaLat: newDarijaLat.trim() || newMeaningEn.trim(),
      isCustom: true,
    };
    onAddCustomCard(created);
    setNewPt('');
    setNewPhonetic('');
    setNewDarijaAr('');
    setNewDarijaLat('');
    setNewMeaningEn('');
    setNewFrenchBridge('');
    setNewExamplePt('');
    setFormError('');
    setShowAddModal(false);
  };

  const progressPct =
    activeSessionCards.length > 0
      ? Math.round(
          ((sessionDone ? activeSessionCards.length : sessionCursor) / activeSessionCards.length) *
            100
        )
      : 0;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">{t.cards.kicker(allCards.length)}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{t.cards.title}</h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            {t.cards.dueInCategory(liveDueCount, reviewedTodayCount)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('study')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'study'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.cards.modeStudy}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('browse')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'browse'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.cards.modeBrowse}
            </button>
          </div>

          <DisplayOptionsPopover
            options={profile.displayOptions}
            uiLang={uiLang}
            onChange={onUpdateDisplayOptions}
            voiceGender={profile.voiceGender}
            onChangeVoiceGender={onUpdateVoiceGender}
          />

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.cards.addPhrase}</span>
          </button>
        </div>
      </div>

      {/* Unified Category Filter: Select on Mobile, Single Scrollable Row on Desktop */}
      <div>
        <div className="sm:hidden">
          <select
            aria-label={t.cards.fieldCategory}
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value as 'ALL' | FlashcardCategory);
              setPracticeAllOverride(false);
            }}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none"
          >
            <option value="ALL">
              {t.allCategories} ({allCards.length})
            </option>
            {FLASHCARD_CATEGORIES.map((cat) => {
              const count = allCards.filter((c) => c.category === cat).length;
              return (
                <option key={cat} value={cat}>
                  {t.categories[cat]} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <div className="hidden sm:flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setPracticeAllOverride(false);
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.allCategories} ({allCards.length})
          </button>

          {FLASHCARD_CATEGORIES.map((cat) => {
            const count = allCards.filter((c) => c.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPracticeAllOverride(false);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {t.categories[cat]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* STUDY MODE */}
      {viewMode === 'study' ? (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Session Controls Bar: Daily Cap (10/15/20) + Study Direction */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            {/* Session Size Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                {t.cards.sessionCapLabel}
              </span>
              <div className="inline-flex rounded-xl bg-slate-100 p-0.5">
                {SESSION_SIZES.map((size) => {
                  const active = profile.flashcardSessionSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => onUpdateSessionSize(size)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.cards.cardsPerSession(size)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Study Direction Selector */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500 whitespace-nowrap hidden lg:inline">
                {t.cards.studyDirectionLabel}
              </span>
              <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl bg-slate-100 p-0.5 gap-0.5">
                {DIRECTIONS.map((dir) => {
                  const active = direction === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => {
                        setDirection(dir);
                        setFlipped(false);
                      }}
                      className={`min-h-[36px] px-2 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors text-center leading-tight ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.cards.directions[dir]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Session Progress Bar (when session has cards) */}
          {activeSessionCards.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
                <span>
                  {sessionDone
                    ? t.cards.cardProgress(activeSessionCards.length, activeSessionCards.length)
                    : t.cards.cardProgress(sessionCursor + 1, activeSessionCards.length)}
                </span>
                <span className="text-slate-500 font-normal hidden sm:inline">
                  {t.cards.directionHints[direction]}
                </span>
                <span className="text-emerald-700">{progressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* SESSION COMPLETE SUMMARY */}
          {sessionDone ? (
            <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-4">
              <Sparkles className="w-11 h-11 text-emerald-600 mx-auto" />
              <h2 className="text-2xl font-bold text-slate-900">{t.cards.sessionCompleteTitle}</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {t.cards.sessionCompleteSubtitle(sessionReviewed, sessionXp)}
              </p>
              {liveDueCount > 0 && (
                <p className="text-xs font-medium text-slate-500">
                  {t.cards.remainingDue(liveDueCount)}
                </p>
              )}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (liveDueCount === 0) setPracticeAllOverride(true);
                    setSessionSeed((s) => s + 1);
                  }}
                  className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>{t.cards.startAnotherSession}</span>
                </button>
              </div>
            </div>
          ) : !currentCard ? (
            /* ALL CAUGHT UP STATE */
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">{t.cards.allCaughtUpTitle}</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {t.cards.allCaughtUpSubtitle}
              </p>
              <button
                type="button"
                onClick={() => {
                  setPracticeAllOverride(true);
                  setSessionSeed((s) => s + 1);
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
              >
                <RotateCw className="w-4 h-4" />
                <span>{t.cards.practiceAllAnyway(filteredCards.length)}</span>
              </button>
            </div>
          ) : (
            /* ACTIVE RECALL FLASHCARD */
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              {/* Top Card Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-emerald-700">
                  {t.categories[currentCard.category]}
                </span>
                <div className="flex items-center gap-3">
                  {isCurrentQueued && (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      {t.cards.priorityQueued}
                    </span>
                  )}
                  {currentCard.isCustom && (
                    <span className="font-semibold text-slate-500">{t.cards.customBadge}</span>
                  )}
                </div>
              </div>

              {/* FRONT OF CARD (Clean, Uncluttered Active Recall) */}
              <div className="text-center space-y-5 py-3">
                {direction === 'pt-to-meaning' && (
                  <>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                      {currentCard.pt}
                    </h2>

                    {frontShowPhonetics && (
                      <p className="text-sm font-medium text-slate-500">
                        {currentCard.phonetic}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
                      <AudioButton
                        text={currentCard.pt}
                        rate={speechSpeed}
                        uiLang={uiLang}
                        onRateChange={onSpeechSpeedChange}
                        label={t.listenPhrase}
                        large
                      />
                      <button
                        type="button"
                        onClick={() => setFrontShowPhonetics((v) => !v)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                      >
                        {frontShowPhonetics ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {frontShowPhonetics ? t.cards.hidePhonetics : t.cards.showPhonetics}
                        </span>
                      </button>
                    </div>
                  </>
                )}

                {direction === 'meaning-to-pt' && (
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {t.cards.meaningPrompt}
                    </p>
                    <MeaningStack
                      darijaAr={currentCard.darijaAr}
                      darijaLat={currentCard.darijaLat}
                      meaningEnFr={getCardEnFrLayer(currentCard, uiLang)}
                      displayOptions={{
                        ...profile.displayOptions,
                        showPhonetics: false,
                        showFrenchBridge: false,
                      }}
                      uiLang={uiLang}
                      align="center"
                    />
                  </div>
                )}

                {direction === 'audio-only' && (
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                      <Headphones className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium text-slate-600">
                      {t.cards.audioOnlyPrompt}
                    </p>
                    <div className="flex justify-center">
                      <AudioButton
                        text={currentCard.pt}
                        rate={speechSpeed}
                        uiLang={uiLang}
                        onRateChange={onSpeechSpeedChange}
                        label={t.listenPhrase}
                        large
                      />
                    </div>
                  </div>
                )}

                {currentCard.isFalseFriend && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.cards.falseFriendWarning}</span>
                  </div>
                )}
              </div>

              {/* SHOW ANSWER CTA OR REVEALED BACK */}
              {!flipped ? (
                <div className="pt-2 space-y-2 text-center">
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="w-full min-h-[50px] rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
                  >
                    {t.cards.showAnswer}
                  </button>
                  <p className="text-xs text-slate-400 hidden sm:block">
                    {t.cards.spacebarHint}
                  </p>
                </div>
              ) : (
                <div className="space-y-5 pt-5 border-t border-slate-200">
                  {/* Revealed Portuguese (for Meaning->PT and Audio-Only directions) */}
                  {direction !== 'pt-to-meaning' && (
                    <div className="text-center space-y-3 bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
                      <p className="text-2xl sm:text-3xl font-extrabold text-emerald-900 leading-tight">
                        {currentCard.pt}
                      </p>
                      {profile.displayOptions.showPhonetics && (
                        <p className="text-xs font-medium text-emerald-800">
                          {currentCard.phonetic}
                        </p>
                      )}
                      <div className="flex justify-center">
                        <AudioButton
                          text={currentCard.pt}
                          rate={speechSpeed}
                          uiLang={uiLang}
                          onRateChange={onSpeechSpeedChange}
                          label={t.listenPhrase}
                        />
                      </div>
                    </div>
                  )}

                  {/* Centered Clean Translation Layers (Strict RTL/LTR vertical separation) */}
                  <MeaningStack
                    darijaAr={currentCard.darijaAr}
                    darijaLat={currentCard.darijaLat}
                    meaningEnFr={getCardEnFrLayer(currentCard, uiLang)}
                    phonetic={direction === 'pt-to-meaning' ? undefined : undefined}
                    frenchBridge={currentCard.frenchBridge}
                    isFalseFriend={currentCard.isFalseFriend}
                    displayOptions={{
                      ...profile.displayOptions,
                      showPhonetics: false,
                    }}
                    uiLang={uiLang}
                    align="center"
                  />

                  {/* Real Brazilian Example */}
                  <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-500">
                          {t.cards.realExample}
                        </p>
                        <p className="text-sm sm:text-base font-bold text-slate-900">
                          {currentCard.examplePt}
                        </p>
                      </div>
                      <AudioButton
                        text={currentCard.examplePt}
                        rate={speechSpeed}
                        uiLang={uiLang}
                        showSpeedToggle={false}
                        compact
                      />
                    </div>
                    {profile.displayOptions.showDarijaAr && (
                      <p
                        dir="rtl"
                        className="font-arabic text-base text-slate-900 text-right leading-relaxed"
                      >
                        {currentCard.exampleDarijaAr}
                      </p>
                    )}
                    {profile.displayOptions.showDarijaLat && (
                      <p className="text-xs text-slate-600">{currentCard.exampleDarijaLat}</p>
                    )}
                  </div>

                  {/* 4 Localized SRS Rating Buttons */}
                  <div className="space-y-2 pt-1">
                    <p className="text-xs text-center text-slate-500">
                      {t.cards.howWellRemembered}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          {
                            rating: 'again' as const,
                            label: t.cards.ratings.again,
                            cls: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
                          },
                          {
                            rating: 'hard' as const,
                            label: t.cards.ratings.hard,
                            cls: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100',
                          },
                          {
                            rating: 'good' as const,
                            label: t.cards.ratings.good,
                            cls: 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100',
                          },
                          {
                            rating: 'easy' as const,
                            label: t.cards.ratings.easy,
                            cls: 'border-slate-300 bg-slate-900 text-white hover:bg-slate-800',
                          },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.rating}
                          type="button"
                          onClick={() => handleRate(btn.rating)}
                          className={`min-h-[54px] rounded-xl border px-3 py-2 flex flex-col items-center justify-center transition-colors ${btn.cls}`}
                        >
                          <span className="text-sm font-bold">{btn.label}</span>
                          <span className="text-[11px] opacity-80 tabular-nums">
                            {formatIntervalPreview(
                              profile.srsState[currentCard.id],
                              currentCard.id,
                              btn.rating,
                              Date.now(),
                              uiLang
                            )}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* BROWSE ALL DECK MODE */
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.cards.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {browseCards.map((card) => (
              <div
                key={card.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-emerald-700">
                      {t.categories[card.category]}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{card.pt}</h3>
                  </div>
                  <AudioButton
                    text={card.pt}
                    rate={speechSpeed}
                    uiLang={uiLang}
                    showSpeedToggle={false}
                    compact
                  />
                </div>

                <MeaningStack
                  darijaAr={card.darijaAr}
                  darijaLat={card.darijaLat}
                  meaningEnFr={getCardEnFrLayer(card, uiLang)}
                  phonetic={card.phonetic}
                  frenchBridge={card.frenchBridge}
                  isFalseFriend={card.isFalseFriend}
                  displayOptions={profile.displayOptions}
                  uiLang={uiLang}
                  compact
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD CUSTOM CARD MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.cards.modalTitle}
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{t.cards.modalTitle}</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label={t.cards.cancel}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomCard} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.cards.fieldPt}
                </label>
                <input
                  type="text"
                  required
                  value={newPt}
                  onChange={(e) => setNewPt(e.target.value)}
                  placeholder="Ex: Preciso remarcar minha consulta"
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.cards.fieldDarijaLat}
                  </label>
                  <input
                    type="text"
                    value={newDarijaLat}
                    onChange={(e) => setNewDarijaLat(e.target.value)}
                    placeholder="Ex: Khassni nbeddel l-maw3id"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.cards.fieldDarijaAr}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={newDarijaAr}
                    onChange={(e) => setNewDarijaAr(e.target.value)}
                    placeholder="خصني نبدل الموعد"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm font-arabic focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.cards.fieldMeaningEn}
                </label>
                <input
                  type="text"
                  value={newMeaningEn}
                  onChange={(e) => setNewMeaningEn(e.target.value)}
                  placeholder="Ex: I need to reschedule my appointment"
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.cards.fieldCategory}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as FlashcardCategory)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-emerald-600 focus:outline-none"
                  >
                    {FLASHCARD_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.cards.fieldPhonetic}
                  </label>
                  <input
                    type="text"
                    value={newPhonetic}
                    onChange={(e) => setNewPhonetic(e.target.value)}
                    placeholder="pre-sí-zo he-mar-kár"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.cards.fieldFrenchBridge}
                </label>
                <input
                  type="text"
                  value={newFrenchBridge}
                  onChange={(e) => setNewFrenchBridge(e.target.value)}
                  placeholder="Ex: Remarcar = Reporter un rendez-vous"
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.cards.fieldExample}
                </label>
                <input
                  type="text"
                  value={newExamplePt}
                  onChange={(e) => setNewExamplePt(e.target.value)}
                  placeholder="Ex: Oi, preciso remarcar minha consulta para quinta."
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {formError && <p className="text-xs font-medium text-rose-700">{formError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.cards.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                >
                  {t.cards.saveCard}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
