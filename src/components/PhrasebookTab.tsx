import { useMemo, useState } from 'react';
import {
  Search,
  Star,
  BookmarkPlus,
  BookmarkCheck,
  ArrowRight,
  X,
} from 'lucide-react';
import type {
  DisplayOptions,
  FlashcardCategory,
  FlashcardItem,
  UiLanguage,
  UserProfile,
  VoiceGender,
} from '../types';
import { FLASHCARD_CATEGORIES } from '../data/flashcards';
import { getCardEnFrLayer, getCardMeaning } from '../data/translations';
import { getUiStrings } from '../utils/i18n';
import type { SpeechRate } from '../utils/speech';
import { AudioButton } from './AudioButton';
import { DisplayOptionsPopover } from './DisplayOptionsPopover';
import { MeaningStack } from './MeaningStack';
import { ShadowingBar } from './ShadowingBar';

interface PhrasebookTabProps {
  allCards: FlashcardItem[];
  profile: UserProfile;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onToggleFavorite: (cardId: string) => void;
  onToggleStudyQueue: (cardId: string) => void;
  onOpenFlashcards: () => void;
}

type QuickFilter = 'all' | 'favorites' | 'queued';

export function PhrasebookTab({
  allCards,
  profile,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onToggleFavorite,
  onToggleStudyQueue,
  onOpenFlashcards,
}: PhrasebookTabProps) {
  const t = getUiStrings(uiLang);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | FlashcardCategory>('ALL');
  const [shadowingActiveIdx, setShadowingActiveIdx] = useState(-1);

  const favSet = useMemo(() => new Set(profile.favoriteCardIds), [profile.favoriteCardIds]);
  const queueSet = useMemo(() => new Set(profile.studyQueueCardIds), [profile.studyQueueCardIds]);

  const filteredPhrases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCards.filter((card) => {
      if (quickFilter === 'favorites' && !favSet.has(card.id)) return false;
      if (quickFilter === 'queued' && !queueSet.has(card.id)) return false;
      if (selectedCategory !== 'ALL' && card.category !== selectedCategory) return false;
      if (!q) return true;

      const meaning = getCardMeaning(card, uiLang).toLowerCase();
      const enFr = (getCardEnFrLayer(card, uiLang) ?? '').toLowerCase();
      return (
        card.pt.toLowerCase().includes(q) ||
        card.darijaLat.toLowerCase().includes(q) ||
        card.darijaAr.includes(q) ||
        meaning.includes(q) ||
        enFr.includes(q) ||
        (card.frenchBridge ?? '').toLowerCase().includes(q)
      );
    });
  }, [allCards, quickFilter, selectedCategory, searchQuery, favSet, queueSet, uiLang]);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700">{t.phrasebook.kicker}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {t.phrasebook.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t.phrasebook.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DisplayOptionsPopover
            options={profile.displayOptions}
            uiLang={uiLang}
            onChange={onUpdateDisplayOptions}
            voiceGender={profile.voiceGender}
            onChangeVoiceGender={onUpdateVoiceGender}
          />
          {profile.studyQueueCardIds.length > 0 && (
            <button
              type="button"
              onClick={onOpenFlashcards}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.phrasebook.goToStudyQueue(profile.studyQueueCardIds.length)}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* Search + Quick Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.phrasebook.searchPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.path.clear}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 md:inline-flex rounded-xl bg-slate-100 p-1 shrink-0 w-full md:w-auto gap-1">
          {(
            [
              { id: 'all' as const, label: t.phrasebook.filterAll, count: null },
              {
                id: 'favorites' as const,
                label: t.phrasebook.filterFavorites,
                count: profile.favoriteCardIds.length,
              },
              {
                id: 'queued' as const,
                label: t.phrasebook.filterQueued,
                count: profile.studyQueueCardIds.length,
              },
            ] as const
          ).map((tab) => {
            const active = quickFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQuickFilter(tab.id)}
                className={`inline-flex items-center justify-center gap-1 min-h-[38px] px-1.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors min-w-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="truncate">{tab.label}</span>
                {tab.count !== null && (
                  <span className="shrink-0 tabular-nums opacity-75">({tab.count})</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter: Select on Mobile, Single Scrollable Row on Desktop */}
      <div className="space-y-2">
        <div className="sm:hidden">
          <select
            aria-label={t.cards.fieldCategory}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as 'ALL' | FlashcardCategory)}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none"
          >
            <option value="ALL">
              {t.allCategories} ({allCards.length})
            </option>
            {FLASHCARD_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden sm:flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.allCategories}
          </button>
          {FLASHCARD_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          {t.phrasebook.phraseCount(filteredPhrases.length, allCards.length)}
        </p>
      </div>

      {/* Shadowing Mode Bar for visible phrases */}
      {filteredPhrases.length > 0 && (
        <ShadowingBar
          lines={filteredPhrases.slice(0, 20).map((c) => c.pt)}
          rate={speechSpeed}
          voiceGender={profile.voiceGender}
          uiLang={uiLang}
          onActiveIndexChange={setShadowingActiveIdx}
        />
      )}

      {/* Phrase Grid */}
      {filteredPhrases.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-600">{t.phrasebook.noResults}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPhrases.map((card, cardIdx) => {
            const isFav = favSet.has(card.id);
            const isQueued = queueSet.has(card.id);
            const isShadowed = shadowingActiveIdx === cardIdx;
            return (
              <article
                key={card.id}
                className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isShadowed
                    ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="space-y-3 min-w-0">
                  <p className="text-xs font-semibold text-emerald-700">
                    {t.categories[card.category]}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <h2 className="text-lg font-extrabold text-slate-900 leading-snug break-words min-w-0">
                      {card.pt}
                    </h2>
                    <AudioButton
                      text={card.pt}
                      rate={speechSpeed}
                      uiLang={uiLang}
                      onRateChange={onSpeechSpeedChange}
                      compact
                    />
                  </div>

                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3">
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
                </div>

                {/* Actions: Save to Favorites + Add to Today's Study Queue */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(card.id)}
                    aria-pressed={isFav}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                      isFav
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500 text-amber-500' : ''}`} />
                    <span>{isFav ? t.phrasebook.savedFavorite : t.phrasebook.saveFavorite}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleStudyQueue(card.id)}
                    aria-pressed={isQueued}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                      isQueued
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isQueued ? (
                      <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    )}
                    <span>{isQueued ? t.phrasebook.inQueue : t.phrasebook.addToQueue}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
