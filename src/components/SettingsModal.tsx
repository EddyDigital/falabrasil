import { useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Users,
  Globe,
  SlidersHorizontal,
  Check,
  Volume2,
  Info,
} from 'lucide-react';
import type { AppStateData, DisplayOptions, UiLanguage, VoiceGender } from '../types';
import { storageAdapter } from '../utils/storage';
import { getUiStrings, UI_LANGUAGE_OPTIONS } from '../utils/i18n';
import { getExtraStrings } from '../utils/i18nExtra';
import {
  getVoiceDiagnostics,
  initSpeechVoices,
  speakPtBr,
  subscribeVoicesChanged,
} from '../utils/speech';

interface SettingsModalProps {
  state: AppStateData;
  onClose: () => void;
  onChangeUiLanguage: (lang: UiLanguage) => void;
  onUpdateDisplayOptions: (next: DisplayOptions) => void;
  onUpdateVoiceGender: (gender: VoiceGender) => void;
  onUpdateProfileNames: (name1: string, name2: string) => void;
  onImportState: (nextState: AppStateData) => void;
}

export function SettingsModal({
  state,
  onClose,
  onChangeUiLanguage,
  onUpdateDisplayOptions,
  onUpdateVoiceGender,
  onUpdateProfileNames,
  onImportState,
}: SettingsModalProps) {
  const [name1, setName1] = useState(state.profiles.profile_1.name);
  const [name2, setName2] = useState(state.profiles.profile_2.name);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [voiceDiag, setVoiceDiag] = useState(() => getVoiceDiagnostics());
  const [testingGender, setTestingGender] = useState<VoiceGender | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = getUiStrings(state.uiLanguage);
  const ext = getExtraStrings(state.uiLanguage);
  const activeProfile = state.profiles[state.activeProfileId];
  const displayOptions = activeProfile.displayOptions;

  useEffect(() => {
    initSpeechVoices();
    setVoiceDiag(getVoiceDiagnostics());
    return subscribeVoicesChanged(() => {
      setVoiceDiag(getVoiceDiagnostics());
    });
  }, []);

  const handleTestVoice = (gender: VoiceGender) => {
    setTestingGender(gender);
    speakPtBr(
      'Olá! Tudo bem? Vamos praticar português do Brasil juntos!',
      state.speechSpeed,
      () => setTestingGender(null),
      undefined,
      gender
    );
  };

  const handleSaveNames = (e: React.FormEvent) => {
    e.preventDefault();
    const n1 = name1.trim() || 'Learner 1';
    const n2 = name2.trim() || 'Learner 2';
    onUpdateProfileNames(n1, n2);
    setStatusMsg({ type: 'ok', text: t.settingsModal.namesSavedMsg });
  };

  const handleExportJson = () => {
    const json = storageAdapter.exportJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `falabrasil-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: t.settingsModal.exportSuccess });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = storageAdapter.parseImportJson(text);
      if (parsed.ok) {
        onImportState(parsed.data);
        setName1(parsed.data.profiles.profile_1.name);
        setName2(parsed.data.profiles.profile_2.name);
        setStatusMsg({ type: 'ok', text: t.settingsModal.importSuccess });
      } else {
        setStatusMsg({ type: 'err', text: parsed.error });
      }
    } catch {
      setStatusMsg({ type: 'err', text: t.settingsModal.fileReadError });
    }
    e.target.value = '';
  };

  const layerToggles: { key: keyof DisplayOptions; label: string }[] = [
    { key: 'showDarijaAr', label: t.layerDarijaAr },
    { key: 'showDarijaLat', label: t.layerDarijaLat },
    { key: 'showMeaningEnFr', label: t.layerMeaningEnFr },
    { key: 'showPhonetics', label: t.layerPhonetics },
    { key: 'showFrenchBridge', label: t.layerFrenchBridge },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h2 id="settings-modal-title" className="text-lg font-bold text-slate-900">
            {t.settingsModal.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.settingsModal.closeAria}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* UI Language Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Globe className="w-4 h-4 text-emerald-700" />
            <span>{t.settingsModal.uiLangSection}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {UI_LANGUAGE_OPTIONS.map((opt) => {
              const active = state.uiLanguage === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeUiLanguage(opt.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Brazilian Portuguese Voice Switcher (Male / Female) */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Volume2 className="w-4 h-4 text-emerald-700" />
              <span>
                {ext.voice.sectionTitle} ({activeProfile.name})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['female', 'male'] as const).map((g) => {
              const active = activeProfile.voiceGender === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateVoiceGender(g)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {g === 'female' ? ext.voice.female : ext.voice.male}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-700">{ext.voice.activeFemaleVoice}</p>
                <p className="text-slate-900 font-medium truncate" title={voiceDiag.femaleVoiceName}>
                  {voiceDiag.femaleVoiceName || ext.voice.noVoicesDetected}
                </p>
                <p className="text-[11px] text-slate-500">
                  {voiceDiag.ptBrVoiceCount === 0
                    ? ext.voice.pitchFallbackBadge
                    : ext.voice.nativeVoiceBadge}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTestVoice('female')}
                className={`w-full inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  testingGender === 'female'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{ext.voice.testFemale}</span>
              </button>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-700">{ext.voice.activeMaleVoice}</p>
                <p className="text-slate-900 font-medium truncate" title={voiceDiag.maleVoiceName}>
                  {voiceDiag.maleVoiceName || ext.voice.noVoicesDetected}
                </p>
                <p className="text-[11px] text-slate-500">
                  {!voiceDiag.hasDistinctMaleVoice
                    ? ext.voice.pitchFallbackBadge
                    : ext.voice.nativeVoiceBadge}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTestVoice('male')}
                className={`w-full inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  testingGender === 'male'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{ext.voice.testMale}</span>
              </button>
            </div>
          </div>

          {!voiceDiag.hasDistinctMaleVoice && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-amber-900">{ext.voice.iosMacTipTitle}</p>
                <p className="leading-relaxed">{ext.voice.iosMacTipBody}</p>
              </div>
            </div>
          )}
        </div>

        {/* Display Options (Per Learner) */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
            <span>
              {t.settingsModal.displaySection} ({activeProfile.name})
            </span>
          </div>
          <div className="space-y-1.5">
            {layerToggles.map((item) => {
              const checked = displayOptions[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() =>
                    onUpdateDisplayOptions({
                      ...displayOptions,
                      [item.key]: !checked,
                    })
                  }
                  className={`w-full flex items-center justify-between gap-3 min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Couple Profile Names */}
        <form onSubmit={handleSaveNames} className="pt-4 border-t border-slate-100 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Users className="w-4 h-4 text-emerald-700" />
            <span>{t.settingsModal.profilesSection}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="profile-name-1" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.settingsModal.profile1Label}
              </label>
              <input
                id="profile-name-1"
                type="text"
                value={name1}
                onChange={(e) => setName1(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="profile-name-2" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.settingsModal.profile2Label}
              </label>
              <input
                id="profile-name-2"
                type="text"
                value={name2}
                onChange={(e) => setName2(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700"
          >
            {t.settingsModal.saveNames}
          </button>
        </form>

        {/* JSON Export / Import */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{t.settingsModal.backupSection}</h3>
            <p className="text-xs text-slate-600 mt-0.5">{t.settingsModal.backupDesc}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="w-4 h-4" />
              <span>{t.settingsModal.exportJson}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Upload className="w-4 h-4" />
              <span>{t.settingsModal.importJson}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Offline & AI Info */}
        <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
          <p className="font-semibold text-slate-800">{t.settingsModal.offlineTitle}</p>
          <p>{t.settingsModal.offlineDesc}</p>
        </div>

        {statusMsg && (
          <div
            className={`rounded-xl p-3 text-xs font-semibold flex items-center gap-2 ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
