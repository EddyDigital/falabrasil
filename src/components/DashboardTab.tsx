import { useState } from 'react';
import {
  Flame,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Circle,
  AlertTriangle,
  MessageSquareQuote,
  BookOpen,
  Layers,
  Mic,
  Award,
  Pencil,
  Check,
  Compass,
} from 'lucide-react';
import type { CurriculumModule, TabId, UiLanguage, UserProfile } from '../types';
import {
  calculateExamReadiness,
  daysUntilTargetDate,
  getLocalDateKey,
} from '../utils/scoring';
import { getUiStrings } from '../utils/i18n';
import { getExtraStrings } from '../utils/i18nExtra';
import { DAILY_FALSE_FRIENDS, DAILY_STREET_EXPRESSIONS } from '../data/practice';
import {
  DAILY_FALSE_FRIEND_NOTES,
  DAILY_STREET_NOTES,
  MODULE_SUBTITLES,
} from '../data/translations';
import { AudioButton } from './AudioButton';
import { MeaningStack } from './MeaningStack';
import { WeakSpotsPanel } from './WeakSpotsPanel';
import type { SpeechRate } from '../utils/speech';
import { ROLEPLAY_MISSIONS, type RoleplayMissionId } from '../data/roleplayMissions';
import { getRoleplaySimStrings } from '../utils/roleplaySimI18n';
import { getStreetTrapsStrings } from '../utils/streetTrapsI18n';
import type { StreetTrapsSubTab } from './StreetTrapsModule';

interface DashboardTabProps {
  profile: UserProfile;
  modules: CurriculumModule[];
  dueCardsCount: number;
  uiLang: UiLanguage;
  speechSpeed: SpeechRate;
  onSpeechSpeedChange: (rate: SpeechRate) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenModule: (moduleId: string) => void;
  onOpenRoleplaySimulator: (missionId?: RoleplayMissionId) => void;
  onOpenStreetTraps: (subTab?: StreetTrapsSubTab) => void;
  onUpdateExamDate: (date: string) => void;
  onReviewWeakSpot: (id: string, gotItRight: boolean) => void;
}

export function DashboardTab({
  profile,
  modules,
  dueCardsCount,
  uiLang,
  speechSpeed,
  onSpeechSpeedChange,
  onNavigateTab,
  onOpenModule,
  onOpenRoleplaySimulator,
  onOpenStreetTraps,
  onUpdateExamDate,
  onReviewWeakSpot,
}: DashboardTabProps) {
  const [editingDate, setEditingDate] = useState(false);
  const [draftDate, setDraftDate] = useState(profile.targetExamDate);

  const t = getUiStrings(uiLang);
  const ext = getExtraStrings(uiLang);
  const simStrings = getRoleplaySimStrings(uiLang);
  const stStrings = getStreetTrapsStrings(uiLang);
  const completedSimIds = profile.practiceStats.roleplaySimCompleted || [];
  const latestLevel = profile.levelHistory[0]?.level ?? null;
  const readiness = calculateExamReadiness(profile, modules.length);
  const daysLeft = daysUntilTargetDate(profile.targetExamDate);
  const todayKey = getLocalDateKey();

  const nextModule =
    modules.find((m) => !profile.completedModules.includes(m.id)) ?? modules[modules.length - 1];

  const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  const ffIdx = dayIndex % DAILY_FALSE_FRIENDS.length;
  const stIdx = dayIndex % DAILY_STREET_EXPRESSIONS.length;
  const falseFriendToday = DAILY_FALSE_FRIENDS[ffIdx];
  const streetExprToday = DAILY_STREET_EXPRESSIONS[stIdx];
  const ffExtra = DAILY_FALSE_FRIEND_NOTES[ffIdx];
  const stExtra = DAILY_STREET_NOTES[stIdx];

  const step1Done = profile.completedModules.length > 0 && profile.lastActiveDate === todayKey;
  const step2Done = dueCardsCount === 0;
  const step3Done = profile.dailyMiniDrillDoneDate === todayKey;

  const nextModuleSubtitle =
    uiLang === 'fr'
      ? MODULE_SUBTITLES[nextModule.id]?.fr ?? nextModule.titlePt
      : uiLang === 'en'
      ? MODULE_SUBTITLES[nextModule.id]?.en ?? nextModule.titlePt
      : uiLang === 'darija'
      ? nextModule.titleDarijaLat
      : nextModule.titlePt;

  const handleSaveDate = () => {
    if (draftDate) {
      onUpdateExamDate(draftDate);
    }
    setEditingDate(false);
  };

  const skillMeters = [
    { key: 'auditiva', label: t.dashboard.skills.auditiva, value: readiness.auditiva },
    { key: 'leitora', label: t.dashboard.skills.leitora, value: readiness.leitora },
    { key: 'escrita', label: t.dashboard.skills.escrita, value: readiness.escrita },
    { key: 'oral', label: t.dashboard.skills.oral, value: readiness.oral },
  ];

  const ffMeaningEnFr = uiLang === 'fr' ? ffExtra?.meaningFr : ffExtra?.meaningEn;
  const stMeaningEnFr = uiLang === 'fr' ? stExtra?.meaningFr : stExtra?.meaningEn;

  return (
    <div className="space-y-6">
      {/* Top Hero Row: Greeting, Streak, XP & Exam Date Countdown */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium text-emerald-700">{t.dashboard.kicker}</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {t.dashboard.greeting(profile.name)}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{t.dashboard.subtitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3.5 shrink-0">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 sm:px-3.5 py-2.5 sm:py-3 flex flex-col justify-between min-w-0">
              <div className="flex items-center gap-1 text-amber-600 text-[11px] sm:text-xs font-medium whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>{t.dashboard.streak}</span>
              </div>
              <p className="mt-1.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums leading-tight">
                {profile.streakDays}{' '}
                <span className="text-[11px] sm:text-xs font-normal text-slate-500">
                  {t.dashboard.days}
                </span>
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 sm:px-3.5 py-2.5 sm:py-3 flex flex-col justify-between min-w-0">
              <div className="flex items-center gap-1 text-emerald-700 text-[11px] sm:text-xs font-medium whitespace-nowrap">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">{t.dashboard.xp}</span>
                <span className="hidden sm:inline">{t.dashboard.xpFull}</span>
              </div>
              <p className="mt-1.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums leading-tight">
                {profile.xp}
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 sm:px-3.5 py-2.5 sm:py-3 flex flex-col justify-between min-w-0">
              <div className="flex items-center justify-between gap-1 text-slate-600 text-[11px] sm:text-xs font-medium whitespace-nowrap">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.dashboard.exam}</span>
                </span>
                {!editingDate && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDate(profile.targetExamDate);
                      setEditingDate(true);
                    }}
                    aria-label={t.dashboard.editExamDateAria}
                    className="p-0.5 -mr-0.5 text-slate-500 hover:text-emerald-700 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {editingDate ? (
                <div className="mt-1.5 flex items-center gap-1">
                  <input
                    type="date"
                    aria-label={t.dashboard.editExamDateAria}
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="w-full min-w-0 text-xs border border-slate-300 rounded px-1.5 py-1 bg-white text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleSaveDate}
                    aria-label={t.dashboard.saveExamDateAria}
                    className="p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="mt-1.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums leading-tight">
                  {daysLeft > 0
                    ? `${daysLeft}d`
                    : daysLeft === 0
                    ? t.dashboard.today
                    : t.dashboard.passedDate}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace: Simplified 3-Step Routine + MEC Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Focal Anchor: Today's 15-Minute Routine (Decluttered: 1 title + 1 action button per step) */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t.dashboard.routineTitle}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.routineSubtitle}</p>
              </div>
              <span className="text-xs font-medium text-emerald-700 tabular-nums">
                {t.dashboard.modulesDone(profile.completedModules.length, modules.length)}
              </span>
            </div>

            <div className="divide-y divide-slate-100 mt-1">
              {/* Step 1 */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 text-emerald-600 shrink-0">
                    {step1Done ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {t.dashboard.step1Label(nextModule.cefrLevel)}
                    </p>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                      {nextModule.number}. {nextModuleSubtitle}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModule(nextModule.id)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{t.dashboard.step1Cta}</span>
                </button>
              </div>

              {/* Step 2 */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 text-emerald-600 shrink-0">
                    {step2Done ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">{t.dashboard.step2Label}</p>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 tabular-nums leading-snug">
                      {step2Done
                        ? t.dashboard.step2DoneTitle
                        : t.dashboard.step2Title(profile.flashcardSessionSize, dueCardsCount)}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('cards')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Layers className="w-4 h-4" />
                  <span>{t.dashboard.step2Cta}</span>
                </button>
              </div>

              {/* Step 3 */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 text-emerald-600 shrink-0">
                    {step3Done ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">{t.dashboard.step3Label}</p>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                      {t.dashboard.step3Title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('pratica')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Mic className="w-4 h-4" />
                  <span>{t.dashboard.step3Cta}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{t.dashboard.examPassGoal}</span>
            <button
              type="button"
              onClick={() => onNavigateTab('exame')}
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              <span>{t.dashboard.takeMockExam}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* MEC Exam Readiness Meter */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{t.dashboard.readinessTitle}</h2>
                  {latestLevel && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                      {ext.weakSpots.latestLevelBadge(latestLevel)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.readinessSubtitle}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {readiness.overall}%
                </span>
                <p className="text-[11px] text-slate-500">
                  {readiness.overall >= 60 ? t.dashboard.aboveGoal : t.dashboard.inProgress}
                </p>
              </div>
            </div>

            <div className="space-y-4 mt-5">
              {skillMeters.map((skill) => (
                <div key={skill.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-900 truncate">{skill.label}</span>
                    <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                      {skill.value}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        skill.value >= 60 ? 'bg-emerald-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(4, skill.value)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {t.dashboard.mocksCompleted}{' '}
              <strong className="text-slate-900 tabular-nums">{profile.examHistory.length}</strong>
            </span>
            {profile.examHistory[0] ? (
              <span className="tabular-nums font-medium text-slate-800">
                {t.dashboard.lastScore} {profile.examHistory[0].totalScore}/40 (
                {profile.examHistory[0].passed
                  ? t.dashboard.passedLabel
                  : t.dashboard.reinforceLabel}
                )
              </span>
            ) : (
              <span className="text-slate-500">{t.dashboard.noMocksYet}</span>
            )}
          </div>
        </section>
      </div>

      {/* Real-Life Brazil Roleplay Simulator Spotlight */}
      <section
        data-testid="dashboard-roleplay-sim-card"
        className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <Compass className="w-4 h-4 shrink-0" />
              <span>{simStrings.dashboardCardKicker}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {simStrings.dashboardCardTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {simStrings.dashboardCardDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full tabular-nums">
              {simStrings.missionsCompletedBadge(completedSimIds.length, ROLEPLAY_MISSIONS.length)}
            </span>
            <button
              type="button"
              data-testid="dashboard-open-simulator-btn"
              onClick={() => onOpenRoleplaySimulator()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap"
            >
              <span>{simStrings.dashboardCardCta}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {ROLEPLAY_MISSIONS.map((mission) => {
            const done = completedSimIds.includes(mission.id);
            return (
              <button
                key={mission.id}
                type="button"
                onClick={() => onOpenRoleplaySimulator(mission.id)}
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-xl border text-xs font-semibold transition-colors ${
                  done
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                )}
                <span>{mission.shortLabel[uiLang]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Automatic Weak Spots Review Queue */}
      <WeakSpotsPanel
        weakSpots={profile.weakSpots}
        uiLang={uiLang}
        speechSpeed={speechSpeed}
        displayOptions={profile.displayOptions}
        onReviewItem={onReviewWeakSpot}
      />

      {/* Bottom 2-Column Daily Spotlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* False Friend of the Day */}
        <article
          data-testid="dashboard-false-friend-card"
          className="bg-white border border-rose-200 rounded-2xl p-4 sm:p-6 space-y-3.5 min-w-0"
        >
          {/* Row 1: Category label on its own top line */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t.dashboard.falseFriendTitle}</span>
          </div>

          {/* Row 2: Full-width Portuguese phrase + compact audio controls aligned right (or below on narrow screens) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <h3 className="text-xl font-bold text-slate-900 leading-snug break-words min-w-0">
              {falseFriendToday.pt.includes('≠') ? (
                <>
                  <span>{falseFriendToday.pt.split('≠')[0].trim()}</span>
                  <span className="mx-1.5 font-sans font-semibold text-rose-600">≠</span>
                  <span>{falseFriendToday.pt.split('≠')[1].trim()}</span>
                </>
              ) : (
                falseFriendToday.pt
              )}
            </h3>
            <AudioButton
              text={falseFriendToday.examplePt}
              rate={speechSpeed}
              uiLang={uiLang}
              onRateChange={onSpeechSpeedChange}
              compact
            />
          </div>

          <div className="bg-rose-50/60 border border-rose-100 rounded-xl p-3.5">
            <MeaningStack
              darijaAr={falseFriendToday.darijaAr}
              darijaLat={falseFriendToday.darijaLat}
              meaningEnFr={ffMeaningEnFr}
              phonetic={falseFriendToday.phonetic}
              displayOptions={profile.displayOptions}
              uiLang={uiLang}
              compact
            />
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {ffExtra?.note[uiLang] ?? falseFriendToday.note}
          </p>
          <p className="text-sm text-slate-900 font-medium pt-2 border-t border-slate-100 break-words">
            {t.dashboard.examplePrefix} “{falseFriendToday.examplePt}”
          </p>
          <div className="pt-1">
            <button
              type="button"
              data-testid="dashboard-open-traps"
              onClick={() => onOpenStreetTraps('traps')}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-bold text-rose-700 hover:text-rose-800"
            >
              <span>{stStrings.dashboardCta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>

        {/* Brazilian Street Expression of the Day */}
        <article
          data-testid="dashboard-street-expr-card"
          className="bg-white border border-amber-200 rounded-2xl p-4 sm:p-6 space-y-3.5 min-w-0"
        >
          {/* Row 1: Category label on its own top line */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
            <MessageSquareQuote className="w-4 h-4 shrink-0" />
            <span>{t.dashboard.streetExpressionTitle}</span>
          </div>

          {/* Row 2: Full-width Portuguese phrase + compact audio controls aligned right (or below on narrow screens) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <h3 className="text-xl font-bold text-slate-900 leading-snug break-words min-w-0">
              {streetExprToday.pt}
            </h3>
            <AudioButton
              text={streetExprToday.examplePt}
              rate={speechSpeed}
              uiLang={uiLang}
              onRateChange={onSpeechSpeedChange}
              compact
            />
          </div>

          <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3.5">
            <MeaningStack
              darijaAr={streetExprToday.darijaAr}
              darijaLat={streetExprToday.darijaLat}
              meaningEnFr={stMeaningEnFr}
              phonetic={streetExprToday.phonetic}
              displayOptions={profile.displayOptions}
              uiLang={uiLang}
              compact
            />
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {stExtra?.note[uiLang] ?? streetExprToday.note}
          </p>
          <p className="text-sm text-slate-900 font-medium pt-2 border-t border-slate-100 break-words">
            {t.dashboard.examplePrefix} “{streetExprToday.examplePt}”
          </p>
          <div className="pt-1">
            <button
              type="button"
              data-testid="dashboard-open-street"
              onClick={() => onOpenStreetTraps('street')}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-bold text-amber-800 hover:text-amber-900"
            >
              <span>{stStrings.dashboardCta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
