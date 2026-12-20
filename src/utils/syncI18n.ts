import type { DailyGoalMinutes, UiLanguage } from '../types';
import type { SyncDecodeErrorCode } from './progressSync';

export interface SyncStrings {
  onboarding: {
    badge: string;
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    nameRequiredError: string;
    languageLabel: string;
    goalLabel: string;
    goalOption: (min: DailyGoalMinutes) => string;
    goalHint: Record<DailyGoalMinutes, string>;
    startBtn: string;
    alreadyHaveCodeBtn: string;
    backToSetupBtn: string;
    restoreTitle: string;
    restoreHint: string;
    restorePlaceholder: string;
    restoreBtn: string;
  };
  pill: {
    ariaLabel: (name: string, hasUnsynced: boolean) => string;
    unsyncedTooltip: string;
    syncedTooltip: string;
    syncShort: string;
  };
  modal: {
    title: string;
    autoSaveNote: string;
    unsyncedBanner: string;
    syncedBanner: string;
    saveSectionTitle: string;
    copyMagicLink: string;
    magicLinkCopied: string;
    shareLink: string;
    shareViaWhatsApp: string;
    shareTitle: string;
    shareText: (name: string) => string;
    syncCodeLabel: string;
    copySyncCode: string;
    syncCodeCopied: string;
    loadSectionTitle: string;
    loadPlaceholder: string;
    restoreProgressBtn: string;
    settingsSectionTitle: string;
    editNameLabel: string;
    editGoalLabel: string;
    saveProfileBtn: string;
    profileSaved: string;
    resetSectionLabel: string;
    resetBtn: string;
    resetConfirmPrompt: string;
    resetConfirmYes: string;
    resetConfirmCancel: string;
    resetSuccessToast: string;
    close: string;
  };
  conflict: {
    title: string;
    subtitle: string;
    thisDevice: string;
    incomingCode: string;
    nameLabel: string;
    xpLabel: string;
    lessonsLabel: string;
    streakLabel: string;
    daysUnit: string;
    keepThisDevice: string;
    loadIncoming: string;
  };
  toasts: {
    welcomeBack: (name: string) => string;
    linkCopied: string;
    codeCopied: string;
    sharedOk: string;
    errors: Record<SyncDecodeErrorCode, string>;
  };
  pwa: {
    installBtn: string;
    installIosBtn: string;
    iosModalTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
  };
}

const SYNC_STRINGS: Record<UiLanguage, SyncStrings> = {
  en: {
    onboarding: {
      badge: 'No account needed · Saved on your device',
      title: 'Welcome to FalaBrasil',
      subtitle: 'Learn everyday Brazilian Portuguese & prepare for the MEC exam at your own pace.',
      nameLabel: 'Your First Name',
      namePlaceholder: 'e.g. Amine, Sara...',
      nameRequiredError: 'Please enter your first name to personalize your study plan.',
      languageLabel: 'App Interface Language',
      goalLabel: 'Daily Study Goal',
      goalOption: (min) => `${min} min / day`,
      goalHint: {
        10: 'Light & steady',
        15: 'Recommended',
        30: 'Fast track',
      },
      startBtn: 'Start Learning',
      alreadyHaveCodeBtn: 'Already have a Sync Code? Restore Progress',
      backToSetupBtn: 'Back to New Profile',
      restoreTitle: 'Restore Your Progress',
      restoreHint: 'Paste your FB1-... Sync Code or your Magic Continue Link from another device.',
      restorePlaceholder: 'Paste FB1-... code or https://.../#sync=FB1-...',
      restoreBtn: 'Restore Progress',
    },
    pill: {
      ariaLabel: (name, hasUnsynced) =>
        `${name} — Progress & Sync${hasUnsynced ? ' (new progress ready to copy)' : ''}`,
      unsyncedTooltip: 'New progress made since last sync copy',
      syncedTooltip: 'Progress & Sync',
      syncShort: 'Sync',
    },
    modal: {
      title: 'My Progress & Sync',
      autoSaveNote:
        'Your progress saves automatically on this device. To continue on another phone or laptop, copy or send your latest Magic Link or Sync Code.',
      unsyncedBanner: 'You have new progress since your last copy. Send yourself a fresh link before switching devices.',
      syncedBanner: 'Your latest progress code is ready to carry anywhere.',
      saveSectionTitle: 'Save / Move to Another Device',
      copyMagicLink: 'Copy Magic Link',
      magicLinkCopied: 'Magic Link Copied!',
      shareLink: 'Share Link',
      shareViaWhatsApp: 'Send via WhatsApp',
      shareTitle: 'My FalaBrasil Progress Link',
      shareText: (name) => `My FalaBrasil Portuguese progress (${name}) — tap to continue on any device:`,
      syncCodeLabel: 'Portable Sync Code',
      copySyncCode: 'Copy Sync Code',
      syncCodeCopied: 'Code Copied!',
      loadSectionTitle: 'Load Progress Here',
      loadPlaceholder: 'Paste FB1-... Sync Code or full Magic Link URL',
      restoreProgressBtn: 'Restore Progress',
      settingsSectionTitle: 'Profile Settings',
      editNameLabel: 'First Name',
      editGoalLabel: 'Daily Goal',
      saveProfileBtn: 'Save Changes',
      profileSaved: 'Saved!',
      resetSectionLabel: 'Start over on this device',
      resetBtn: 'Reset Progress',
      resetConfirmPrompt: 'Clear all progress on this device? Make sure you copied your Sync Code first if you want a backup.',
      resetConfirmYes: 'Yes, Reset Everything',
      resetConfirmCancel: 'Cancel',
      resetSuccessToast: 'Progress reset on this device.',
      close: 'Close',
    },
    conflict: {
      title: 'Replace Progress on This Device?',
      subtitle: 'This device already has saved progress. Compare both before deciding.',
      thisDevice: 'This Device',
      incomingCode: 'Incoming Code',
      nameLabel: 'Name',
      xpLabel: 'XP',
      lessonsLabel: 'Completed Lessons',
      streakLabel: 'Streak',
      daysUnit: 'days',
      keepThisDevice: 'Keep This Device',
      loadIncoming: 'Load Incoming Progress',
    },
    toasts: {
      welcomeBack: (name) => `Welcome back, ${name}! Progress restored.`,
      linkCopied: 'Magic Link copied — send it to your phone or laptop!',
      codeCopied: 'Sync Code copied to clipboard.',
      sharedOk: 'Progress link ready to share!',
      errors: {
        empty: 'Please paste a Sync Code (FB1-...) or Magic Link first.',
        invalid_format: 'Invalid code format. Sync Codes must start with FB1-.',
        checksum_mismatch: 'This Sync Code looks cut off or mistyped. Please copy the entire code or Magic Link again.',
        corrupted_data: 'Could not read progress data from this code. Please generate a fresh Sync Code.',
      },
    },
    pwa: {
      installBtn: 'Install App',
      installIosBtn: 'Add to Home Screen',
      iosModalTitle: 'Install FalaBrasil on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari.',
      iosStep2: '2. Scroll down and tap "Add to Home Screen".',
      close: 'Got it',
    },
  },

  fr: {
    onboarding: {
      badge: 'Sans compte · Sauvegardé sur votre appareil',
      title: 'Bienvenue sur FalaBrasil',
      subtitle: 'Apprenez le portugais brésilien du quotidien et préparez l’examen MEC à votre rythme.',
      nameLabel: 'Votre prénom',
      namePlaceholder: 'ex. Amine, Sara...',
      nameRequiredError: 'Veuillez saisir votre prénom pour personnaliser votre parcours.',
      languageLabel: 'Langue de l’interface',
      goalLabel: 'Objectif quotidien',
      goalOption: (min) => `${min} min / jour`,
      goalHint: {
        10: 'Léger et régulier',
        15: 'Recommandé',
        30: 'Intensif',
      },
      startBtn: 'Commencer',
      alreadyHaveCodeBtn: 'Vous avez déjà un Code Sync ? Restaurer',
      backToSetupBtn: 'Retour au nouveau profil',
      restoreTitle: 'Restaurer votre progression',
      restoreHint: 'Collez votre Code Sync FB1-... ou votre Lien Magique provenant d’un autre appareil.',
      restorePlaceholder: 'Collez le code FB1-... ou https://.../#sync=FB1-...',
      restoreBtn: 'Restaurer la progression',
    },
    pill: {
      ariaLabel: (name, hasUnsynced) =>
        `${name} — Progression & Sync${hasUnsynced ? ' (nouveaux progrès à copier)' : ''}`,
      unsyncedTooltip: 'Nouveaux progrès depuis la dernière copie',
      syncedTooltip: 'Progression & Sync',
      syncShort: 'Sync',
    },
    modal: {
      title: 'Ma Progression & Sync',
      autoSaveNote:
        'Votre progression s’enregistre automatiquement sur cet appareil. Pour continuer sur un autre téléphone ou ordinateur, copiez ou envoyez votre Lien Magique ou Code Sync.',
      unsyncedBanner: 'Vous avez de nouveaux progrès depuis la dernière copie. Envoyez-vous un lien à jour avant de changer d’appareil.',
      syncedBanner: 'Votre code de progression est prêt à être emporté partout.',
      saveSectionTitle: 'Sauvegarder / Changer d’appareil',
      copyMagicLink: 'Copier le Lien Magique',
      magicLinkCopied: 'Lien Magique copié !',
      shareLink: 'Partager le lien',
      shareViaWhatsApp: 'Envoyer sur WhatsApp',
      shareTitle: 'Mon lien de progression FalaBrasil',
      shareText: (name) => `Ma progression FalaBrasil (${name}) — cliquez pour continuer sur n’importe quel appareil :`,
      syncCodeLabel: 'Code Sync portable',
      copySyncCode: 'Copier le Code Sync',
      syncCodeCopied: 'Code copié !',
      loadSectionTitle: 'Charger une progression ici',
      loadPlaceholder: 'Collez un Code Sync FB1-... ou un Lien Magique complet',
      restoreProgressBtn: 'Restaurer la progression',
      settingsSectionTitle: 'Paramètres du profil',
      editNameLabel: 'Prénom',
      editGoalLabel: 'Objectif quotidien',
      saveProfileBtn: 'Enregistrer',
      profileSaved: 'Enregistré !',
      resetSectionLabel: 'Recommencer sur cet appareil',
      resetBtn: 'Réinitialiser la progression',
      resetConfirmPrompt: 'Effacer toute la progression sur cet appareil ? Copiez d’abord votre Code Sync si vous souhaitez une sauvegarde.',
      resetConfirmYes: 'Oui, tout réinitialiser',
      resetConfirmCancel: 'Annuler',
      resetSuccessToast: 'Progression réinitialisée sur cet appareil.',
      close: 'Fermer',
    },
    conflict: {
      title: 'Remplacer la progression sur cet appareil ?',
      subtitle: 'Cet appareil contient déjà une progression. Comparez les deux avant de confirmer.',
      thisDevice: 'Cet appareil',
      incomingCode: 'Code reçu',
      nameLabel: 'Prénom',
      xpLabel: 'XP',
      lessonsLabel: 'Leçons terminées',
      streakLabel: 'Série',
      daysUnit: 'jours',
      keepThisDevice: 'Garder cet appareil',
      loadIncoming: 'Charger la progression reçue',
    },
    toasts: {
      welcomeBack: (name) => `Bon retour, ${name} ! Progression restaurée.`,
      linkCopied: 'Lien Magique copié — envoyez-le sur votre téléphone ou PC !',
      codeCopied: 'Code Sync copié dans le presse-papiers.',
      sharedOk: 'Lien prêt à être partagé !',
      errors: {
        empty: 'Veuillez coller un Code Sync (FB1-...) ou un Lien Magique.',
        invalid_format: 'Format invalide. Le Code Sync doit commencer par FB1-.',
        checksum_mismatch: 'Ce Code Sync semble incomplet ou coupé. Veuillez recopier tout le code ou le Lien Magique.',
        corrupted_data: 'Impossible de lire les données de ce code. Générez un nouveau Code Sync.',
      },
    },
    pwa: {
      installBtn: 'Installer l’app',
      installIosBtn: 'Ajouter à l’écran d’accueil',
      iosModalTitle: 'Installer FalaBrasil sur iPhone / iPad',
      iosStep1: '1. Appuyez sur le bouton Partager dans Safari.',
      iosStep2: '2. Faites défiler et appuyez sur « Sur l’écran d’accueil ».',
      close: 'Compris',
    },
  },

  darija: {
    onboarding: {
      badge: 'Bila compte · Msajel f tilifounek',
      title: 'Marhba bik f FalaBrasil',
      subtitle: 'T3allem l-Portugais dyal Brazil kol nhar w wajed l-imti7an dyal MEC 3la khatrek.',
      nameLabel: 'Smiytek',
      namePlaceholder: 'matalan: Amine, Sara...',
      nameRequiredError: 'Kteb smiytek bach nbdaou l-barnamaj dyalek.',
      languageLabel: 'Logha dyal l-application',
      goalLabel: 'Hadaf dyal kol nhar',
      goalOption: (min) => `${min} dqiqa / nhar`,
      goalHint: {
        10: 'Khfif w dayem',
        15: 'Mzyan bzaf',
        30: 'Sari3',
      },
      startBtn: 'Yallah Nbdaou',
      alreadyHaveCodeBtn: '3andek Sync Code? Rje3 l-progrès dyalek',
      backToSetupBtn: 'Rje3 l-profil jdid',
      restoreTitle: 'Rje3 l-progrès dyalek',
      restoreHint: 'Coller Sync Code (FB1-...) awla Magic Link men tilifoun aw PC akhor.',
      restorePlaceholder: 'Coller FB1-... awla https://.../#sync=FB1-...',
      restoreBtn: 'Rje3 l-progrès',
    },
    pill: {
      ariaLabel: (name, hasUnsynced) =>
        `${name} — Progrès & Sync${hasUnsynced ? ' (progrès jdid)' : ''}`,
      unsyncedTooltip: 'Kayn progrès jdid men aakhir copy',
      syncedTooltip: 'Progrès & Sync',
      syncShort: 'Sync',
    },
    modal: {
      title: 'L-Progrès & Sync dyali',
      autoSaveNote:
        'L-progrès dyalek kaytsajel automatique f had l-jihaz. Bach tkemmel f tilifoun aw PC akhor, copier aw sift l-Magic Link aw Sync Code.',
      unsyncedBanner: 'Kayn progrès jdid men aakhir copy. Sift l-rasek lien jdid qbel ma tbeddel l-jihaz.',
      syncedBanner: 'L-code dyalek wajed bach teddih m3ak l-ay jihaz.',
      saveSectionTitle: 'Sauvegarder / Beddel l-jihaz',
      copyMagicLink: 'Copier Magic Link',
      magicLinkCopied: 'Magic Link t-copia!',
      shareLink: 'Partager l-Lien',
      shareViaWhatsApp: 'Sift f WhatsApp',
      shareTitle: 'Lien dyal FalaBrasil dyali',
      shareText: (name) => `L-progrès dyali f FalaBrasil (${name}) — brek hna bach tkemmel f ay jihaz:`,
      syncCodeLabel: 'Sync Code portable',
      copySyncCode: 'Copier Sync Code',
      syncCodeCopied: 'L-Code t-copia!',
      loadSectionTitle: 'Dakhkhel progrès hna',
      loadPlaceholder: 'Coller Sync Code FB1-... awla Magic Link kamel',
      restoreProgressBtn: 'Rje3 l-progrès',
      settingsSectionTitle: 'I3dadat dyal l-profil',
      editNameLabel: 'Smiytek',
      editGoalLabel: 'Hadaf dyal kol nhar',
      saveProfileBtn: 'Sajel',
      profileSaved: 'Tsajel!',
      resetSectionLabel: 'Bda men jdid f had l-jihaz',
      resetBtn: 'Mse7 l-progrès',
      resetConfirmPrompt: 'Mta2ked bghiti tmse7 kolchi f had l-jihaz? Copier Sync Code qbel ila bghiti t7tafed bih.',
      resetConfirmYes: 'Iyyeh, mse7 kolchi',
      resetConfirmCancel: 'La, khallih',
      resetSuccessToast: 'L-progrès tmse7 men had l-jihaz.',
      close: 'Sedd',
    },
    conflict: {
      title: 'Tbeddel l-progrès li f had l-jihaz?',
      subtitle: 'Had l-jihaz deja fih progrès. Qaren binathom qbel ma tkhtar.',
      thisDevice: 'Had l-jihaz',
      incomingCode: 'L-Code li ja',
      nameLabel: 'Smiya',
      xpLabel: 'XP',
      lessonsLabel: 'Dorous li kmelti',
      streakLabel: 'Silsila',
      daysUnit: 'iyyam',
      keepThisDevice: 'Khalli dyal had l-jihaz',
      loadIncoming: 'Khoud dyal l-Code li ja',
    },
    toasts: {
      welcomeBack: (name) => `Marhba bik mara okhra, ${name}! L-progrès rje3.`,
      linkCopied: 'Magic Link t-copia — sifto l-rasek f WhatsApp!',
      codeCopied: 'Sync Code t-copia.',
      sharedOk: 'L-Lien wajed l-partage!',
      errors: {
        empty: 'Coller Sync Code (FB1-...) awla Magic Link b3da.',
        invalid_format: 'Format ghalet. Sync Code khasso ybda b FB1-.',
        checksum_mismatch: 'Had Sync Code naqes aw mqtou3. 3awed copier l-code kamel aw Magic Link.',
        corrupted_data: 'Ma qdernach nqraw had l-code. Dir copy l-Sync Code jdid.',
      },
    },
    pwa: {
      installBtn: 'Installer l-App',
      installIosBtn: 'Zidha f l-Écran',
      iosModalTitle: 'Installer FalaBrasil f iPhone / iPad',
      iosStep1: '1. Brek 3la bouton Partager f Safari.',
      iosStep2: '2. Hbet w brek 3la "Sur l’écran d’accueil" / "Add to Home Screen".',
      close: 'Wakha',
    },
  },

  pt: {
    onboarding: {
      badge: 'Sem conta · Salvo no seu aparelho',
      title: 'Bem-vindo ao FalaBrasil',
      subtitle: 'Aprenda o português falado no Brasil e prepare-se para a prova do MEC no seu ritmo.',
      nameLabel: 'Seu primeiro nome',
      namePlaceholder: 'ex.: Amine, Sara...',
      nameRequiredError: 'Digite seu nome para personalizar seu plano de estudos.',
      languageLabel: 'Idioma da interface',
      goalLabel: 'Meta diária',
      goalOption: (min) => `${min} min / dia`,
      goalHint: {
        10: 'Leve e constante',
        15: 'Recomendado',
        30: 'Ritmo acelerado',
      },
      startBtn: 'Começar a estudar',
      alreadyHaveCodeBtn: 'Já tem um Código Sync? Restaurar progresso',
      backToSetupBtn: 'Voltar para novo perfil',
      restoreTitle: 'Restaurar seu progresso',
      restoreHint: 'Cole seu Código Sync FB1-... ou seu Link Mágico de outro aparelho.',
      restorePlaceholder: 'Cole o código FB1-... ou https://.../#sync=FB1-...',
      restoreBtn: 'Restaurar progresso',
    },
    pill: {
      ariaLabel: (name, hasUnsynced) =>
        `${name} — Progresso e Sync${hasUnsynced ? ' (novo progresso para copiar)' : ''}`,
      unsyncedTooltip: 'Novo progresso desde a última cópia',
      syncedTooltip: 'Progresso e Sync',
      syncShort: 'Sync',
    },
    modal: {
      title: 'Meu Progresso e Sync',
      autoSaveNote:
        'Seu progresso é salvo automaticamente neste aparelho. Para continuar em outro celular ou computador, copie ou envie seu Link Mágico ou Código Sync.',
      unsyncedBanner: 'Você tem novo progresso desde a última cópia. Envie um link atualizado antes de trocar de aparelho.',
      syncedBanner: 'Seu código mais recente está pronto para levar para qualquer aparelho.',
      saveSectionTitle: 'Salvar / Levar para outro aparelho',
      copyMagicLink: 'Copiar Link Mágico',
      magicLinkCopied: 'Link Mágico copiado!',
      shareLink: 'Compartilhar Link',
      shareViaWhatsApp: 'Enviar no WhatsApp',
      shareTitle: 'Meu link de progresso FalaBrasil',
      shareText: (name) => `Meu progresso no FalaBrasil (${name}) — toque para continuar em qualquer aparelho:`,
      syncCodeLabel: 'Código Sync portátil',
      copySyncCode: 'Copiar Código Sync',
      syncCodeCopied: 'Código copiado!',
      loadSectionTitle: 'Carregar progresso aqui',
      loadPlaceholder: 'Cole o Código Sync FB1-... ou o Link Mágico completo',
      restoreProgressBtn: 'Restaurar progresso',
      settingsSectionTitle: 'Configurações do perfil',
      editNameLabel: 'Primeiro nome',
      editGoalLabel: 'Meta diária',
      saveProfileBtn: 'Salvar alterações',
      profileSaved: 'Salvo!',
      resetSectionLabel: 'Recomeçar neste aparelho',
      resetBtn: 'Zerar progresso',
      resetConfirmPrompt: 'Apagar todo o progresso neste aparelho? Copie seu Código Sync antes se quiser manter um backup.',
      resetConfirmYes: 'Sim, zerar tudo',
      resetConfirmCancel: 'Cancelar',
      resetSuccessToast: 'Progresso zerado neste aparelho.',
      close: 'Fechar',
    },
    conflict: {
      title: 'Substituir o progresso deste aparelho?',
      subtitle: 'Este aparelho já tem progresso salvo. Compare os dois antes de escolher.',
      thisDevice: 'Este aparelho',
      incomingCode: 'Código recebido',
      nameLabel: 'Nome',
      xpLabel: 'XP',
      lessonsLabel: 'Lições concluídas',
      streakLabel: 'Sequência',
      daysUnit: 'dias',
      keepThisDevice: 'Manter este aparelho',
      loadIncoming: 'Carregar progresso recebido',
    },
    toasts: {
      welcomeBack: (name) => `Bem-vindo de volta, ${name}! Progresso restaurado.`,
      linkCopied: 'Link Mágico copiado — envie para o seu celular ou computador!',
      codeCopied: 'Código Sync copiado.',
      sharedOk: 'Link pronto para compartilhar!',
      errors: {
        empty: 'Cole um Código Sync (FB1-...) ou Link Mágico primeiro.',
        invalid_format: 'Formato inválido. Códigos Sync começam com FB1-.',
        checksum_mismatch: 'Este Código Sync parece cortado ou incompleto. Copie o código ou Link Mágico inteiro novamente.',
        corrupted_data: 'Não foi possível ler os dados deste código. Gere um novo Código Sync.',
      },
    },
    pwa: {
      installBtn: 'Instalar App',
      installIosBtn: 'Adicionar à Tela Inicial',
      iosModalTitle: 'Instalar o FalaBrasil no iPhone / iPad',
      iosStep1: '1. Toque no botão Compartilhar no Safari.',
      iosStep2: '2. Role para baixo e toque em "Adicionar à Tela de Início".',
      close: 'Entendi',
    },
  },
};

export function getSyncStrings(lang: UiLanguage): SyncStrings {
  return SYNC_STRINGS[lang] ?? SYNC_STRINGS.en;
}
