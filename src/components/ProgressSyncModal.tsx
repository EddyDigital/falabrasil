import { useMemo, useState } from 'react';
import {
  X,
  Link2,
  Copy,
  Check,
  Share2,
  KeyRound,
  AlertCircle,
  RotateCcw,
  MessageCircle,
  User,
} from 'lucide-react';
import type { AppStateData, DailyGoalMinutes } from '../types';
import {
  buildMagicLink,
  decodeProgressSyncCode,
  encodeProgressSyncCode,
  type CompactSyncPayload,
} from '../utils/progressSync';
import { getSyncStrings } from '../utils/syncI18n';
import { PWAInstallButton } from './PWAInstallButton';

interface ProgressSyncModalProps {
  state: AppStateData;
  hasUnsyncedProgress: boolean;
  onClose: () => void;
  onMarkSynced: () => void;
  onRequestRestore: (payload: CompactSyncPayload) => void;
  onUpdateProfile: (name: string, dailyGoalMinutes: DailyGoalMinutes) => void;
  onResetProgress: () => void;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

const GOAL_OPTIONS: DailyGoalMinutes[] = [10, 15, 30];

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function ProgressSyncModal({
  state,
  hasUnsyncedProgress,
  onClose,
  onMarkSynced,
  onRequestRestore,
  onUpdateProfile,
  onResetProgress,
  onNotify,
}: ProgressSyncModalProps) {
  const uiLang = state.uiLanguage;
  const activeProfile = state.profiles[state.activeProfileId];
  const strings = getSyncStrings(uiLang);
  const s = strings.modal;

  const syncCode = useMemo(() => encodeProgressSyncCode(state), [state]);
  const magicLink = useMemo(() => buildMagicLink(syncCode), [syncCode]);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [loadInput, setLoadInput] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editName, setEditName] = useState(activeProfile.name);
  const [editGoal, setEditGoal] = useState<DailyGoalMinutes>(activeProfile.dailyGoalMinutes || 15);
  const [profileSaved, setProfileSaved] = useState(false);

  const [confirmReset, setConfirmReset] = useState(false);

  const whatsappHref = useMemo(() => {
    const text = `${s.shareText(activeProfile.name)}\n${magicLink}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [s, activeProfile.name, magicLink]);

  const handleCopyLink = async () => {
    await copyTextSafe(magicLink);
    setCopiedLink(true);
    onMarkSynced();
    onNotify(strings.toasts.linkCopied, 'success');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCode = async () => {
    await copyTextSafe(syncCode);
    setCopiedCode(true);
    onMarkSynced();
    onNotify(strings.toasts.codeCopied, 'success');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleShareLink = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: s.shareTitle,
          text: s.shareText(activeProfile.name),
          url: magicLink,
        });
        onMarkSynced();
        onNotify(strings.toasts.sharedOk, 'success');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    await handleCopyLink();
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const decoded = decodeProgressSyncCode(loadInput);
    if (!decoded.ok) {
      setLoadError(strings.toasts.errors[decoded.errorCode]);
      return;
    }
    setLoadError(null);
    setLoadInput('');
    onRequestRestore(decoded.payload);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = editName.trim() || activeProfile.name;
    onUpdateProfile(cleaned.slice(0, 40), editGoal);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-sync-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl my-auto max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="progress-sync-modal-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 truncate"
              >
                {s.title}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {activeProfile.name} · {activeProfile.xp} XP · {activeProfile.completedModules.length}/12
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {/* 1-line auto-save explanation + unsynced indicator */}
          <div
            className={`rounded-xl border px-4 py-3 text-xs sm:text-sm leading-relaxed space-y-1.5 ${
              hasUnsyncedProgress
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <p>{s.autoSaveNote}</p>
            <p className="text-xs font-semibold">
              {hasUnsyncedProgress ? s.unsyncedBanner : s.syncedBanner}
            </p>
          </div>

          {/* Section 1: Save / Move to Another Device */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">{s.saveSectionTitle}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                <span>{copiedLink ? s.magicLinkCopied : s.copyMagicLink}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareLink()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span>{s.shareLink}</span>
              </button>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onMarkSynced}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-semibold hover:bg-emerald-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{s.shareViaWhatsApp}</span>
            </a>

            {/* Portable Sync Code Monospace Box (always dir="ltr") */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600">{s.syncCodeLabel}</span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? s.syncCodeCopied : s.copySyncCode}</span>
                </button>
              </div>
              <div
                dir="ltr"
                data-testid="portable-sync-code"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-[11px] text-slate-700 break-all select-all max-h-24 overflow-y-auto"
              >
                {syncCode}
              </div>
            </div>
          </section>

          {/* Section 2: Load Progress Here */}
          <section className="space-y-2.5 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">{s.loadSectionTitle}</h3>
            <form onSubmit={handleRestoreSubmit} className="space-y-2.5">
              <input
                type="text"
                dir="ltr"
                value={loadInput}
                onChange={(e) => {
                  setLoadInput(e.target.value);
                  if (loadError) setLoadError(null);
                }}
                placeholder={s.loadPlaceholder}
                aria-label={s.loadSectionTitle}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
              {loadError && (
                <p className="text-xs text-rose-700 flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loadError}</span>
                </p>
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>{s.restoreProgressBtn}</span>
              </button>
            </form>
          </section>

          {/* Section 3: Quick Profile Settings & PWA Install */}
          <section className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">{s.settingsSectionTitle}</h3>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="sync-edit-name" className="block text-xs font-semibold text-slate-600">
                    {s.editNameLabel}
                  </label>
                  <input
                    id="sync-edit-name"
                    type="text"
                    maxLength={40}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-600">
                    {s.editGoalLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {GOAL_OPTIONS.map((min) => (
                      <button
                        key={min}
                        type="button"
                        aria-pressed={editGoal === min}
                        onClick={() => setEditGoal(min)}
                        className={`min-h-[40px] rounded-xl border text-xs font-semibold transition-colors ${
                          editGoal === min
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {min}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {profileSaved && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                <span>{profileSaved ? s.profileSaved : s.saveProfileBtn}</span>
              </button>
            </form>

            {/* In-App PWA Install (auto-hides if already standalone) */}
            <PWAInstallButton uiLang={uiLang} />

            {/* Reset Progress with inline 2-step confirmation */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {!confirmReset ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">{s.resetSectionLabel}</span>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{s.resetBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 space-y-2.5">
                  <p className="text-xs text-rose-900 leading-relaxed">{s.resetConfirmPrompt}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmReset(false);
                        onResetProgress();
                      }}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                    >
                      {s.resetConfirmYes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
                    >
                      {s.resetConfirmCancel}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
