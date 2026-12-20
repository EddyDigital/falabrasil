import type { UiLanguage } from '../types';
import type { StreetCategory } from '../data/streetTrapsData';

export interface StreetTrapsStrings {
  moduleBadge: string;
  title: string;
  subtitle: string;
  practiceTabLabel: string;
  dashboardCta: string;
  bestScorePill: (score: number) => string;
  masteredPill: (done: number, total: number) => string;
  tabs: {
    traps: string;
    street: string;
    quiz: string;
  };
  traps: {
    searchPlaceholder: string;
    filterAll: string;
    filterBookmarked: (count: number) => string;
    filterMastered: (count: number) => string;
    trapLabel: string;
    realMeaningLabel: string;
    exampleLabel: string;
    revealBtn: string;
    hideBtn: string;
    bookmarkBtn: string;
    bookmarkedBtn: string;
    masteredBadge: string;
    emptyBookmarks: string;
    countLabel: (shown: number, total: number) => string;
  };
  street: {
    allCategories: string;
    categories: Record<StreetCategory, string>;
    textbookCol: string;
    streetCol: string;
    usageCol: string;
    examplePrefix: string;
    bookmarkBtn: string;
    bookmarkedBtn: string;
  };
  quiz: {
    title: string;
    subtitle: string;
    modeLabel: string;
    modes: {
      traps: string;
      street: string;
      mixed: string;
    };
    startBtn: string;
    playAgainBtn: string;
    timeLeft: string;
    scoreLabel: string;
    streakLabel: string;
    comboBadge: (mult: number) => string;
    promptTrap: string;
    promptStreet: string;
    correctFeedback: string;
    wrongFeedback: (correct: string) => string;
    summaryTitle: string;
    finalScore: string;
    bestScore: string;
    accuracy: string;
    maxStreak: string;
    weakSpotsAdded: (count: number) => string;
    noWeakSpots: string;
    newBestBadge: string;
  };
}

const EN: StreetTrapsStrings = {
  moduleBadge: 'Darija · FR · ES → Real Brazil',
  title: 'Street & Traps',
  subtitle:
    'Dodge 26 hilarious French/Spanish False Friends, master 26 everyday Brazilian street contractions, and test your reflexes in a 60-second sprint.',
  practiceTabLabel: 'Street & Traps',
  dashboardCta: 'Explore Street & Traps',
  bestScorePill: (s) => `Best 60s: ${s} pts`,
  masteredPill: (d, t) => `${d}/${t} mastered`,
  tabs: {
    traps: 'False Friends (26)',
    street: 'Real Street PT (26)',
    quiz: '60s Rapid-Fire Quiz',
  },
  traps: {
    searchPlaceholder: 'Search traps (e.g. puxar, presunto, vaga)…',
    filterAll: 'All Traps',
    filterBookmarked: (n) => `Saved (${n})`,
    filterMastered: (n) => `Mastered (${n})`,
    trapLabel: 'The Trap',
    realMeaningLabel: 'Real Meaning in Brazil',
    exampleLabel: 'Real Brazilian Example',
    revealBtn: 'Flip & Reveal Real Meaning',
    hideBtn: 'Flip Back',
    bookmarkBtn: 'Save',
    bookmarkedBtn: 'Saved',
    masteredBadge: 'Mastered',
    emptyBookmarks: 'No saved trap cards yet — tap Save on any tricky word to keep it handy.',
    countLabel: (shown, total) => `Showing ${shown} of ${total} traps`,
  },
  street: {
    allCategories: 'All (26)',
    categories: {
      contractions: 'Everyday Contractions',
      reactions: 'Reactions',
      social: 'Social & Friendly',
      practical: 'Practical Street Phrases',
    },
    textbookCol: 'Textbook Portuguese',
    streetCol: 'How Brazilians Actually Speak',
    usageCol: 'When to Use It',
    examplePrefix: 'In real life:',
    bookmarkBtn: 'Save',
    bookmarkedBtn: 'Saved',
  },
  quiz: {
    title: '60-Second Rapid-Fire Challenge',
    subtitle:
      'Build streak combos for bonus points! Every missed trap or slang expression goes straight to My Weak Spots for automatic review.',
    modeLabel: 'Choose deck',
    modes: {
      traps: 'False Friends',
      street: 'Street Slang',
      mixed: 'Mixed (Both)',
    },
    startBtn: 'Start 60s Sprint',
    playAgainBtn: 'Play Again',
    timeLeft: 'Time',
    scoreLabel: 'Score',
    streakLabel: 'Streak',
    comboBadge: (m) => `${m}x COMBO`,
    promptTrap: 'Watch out! What does this Brazilian word REALLY mean?',
    promptStreet: 'How do Brazilians understand this street expression?',
    correctFeedback: 'Spot on!',
    wrongFeedback: (c) => `Not quite — real meaning: ${c}`,
    summaryTitle: '60-Second Sprint Complete!',
    finalScore: 'Final Score',
    bestScore: 'Best Record',
    accuracy: 'Accuracy',
    maxStreak: 'Best Streak',
    weakSpotsAdded: (n) => `${n} missed item(s) automatically added to My Weak Spots.`,
    noWeakSpots: 'Flawless round! Zero mistakes added to My Weak Spots.',
    newBestBadge: 'New Personal Best!',
  },
};

const FR: StreetTrapsStrings = {
  moduleBadge: 'Darija · FR · ES → Vrai Brésil',
  title: 'Rue & Pièges',
  subtitle:
    'Évitez 26 faux-amis piégeux pour francophones/hispanophones, maîtrisez 26 contractions brésiliennes du quotidien et testez vos réflexes en 60 secondes.',
  practiceTabLabel: 'Rue & Pièges',
  dashboardCta: 'Ouvrir Rue & Pièges',
  bestScorePill: (s) => `Record 60s : ${s} pts`,
  masteredPill: (d, t) => `${d}/${t} maîtrisés`,
  tabs: {
    traps: 'Faux-Amis (26)',
    street: 'Portugais de la Rue (26)',
    quiz: 'Quiz Chrono 60s',
  },
  traps: {
    searchPlaceholder: 'Chercher un piège (ex. puxar, balcão, vaga)…',
    filterAll: 'Tous les pièges',
    filterBookmarked: (n) => `Favoris (${n})`,
    filterMastered: (n) => `Maîtrisés (${n})`,
    trapLabel: 'Le Piège',
    realMeaningLabel: 'Vrai sens au Brésil',
    exampleLabel: 'Exemple brésilien réel',
    revealBtn: 'Retourner la carte',
    hideBtn: 'Refermer',
    bookmarkBtn: 'Sauver',
    bookmarkedBtn: 'Sauvé',
    masteredBadge: 'Maîtrisé',
    emptyBookmarks: 'Aucun piège sauvegardé pour l’instant — cliquez sur Sauver pour garder vos favoris.',
    countLabel: (shown, total) => `${shown} sur ${total} pièges`,
  },
  street: {
    allCategories: 'Tous (26)',
    categories: {
      contractions: 'Contractions du quotidien',
      reactions: 'Réactions',
      social: 'Social & Amical',
      practical: 'Phrases pratiques',
    },
    textbookCol: 'Portugais des manuels',
    streetCol: 'Comme parlent vraiment les Brésiliens',
    usageCol: 'Conseil d’usage',
    examplePrefix: 'En vrai :',
    bookmarkBtn: 'Sauver',
    bookmarkedBtn: 'Sauvé',
  },
  quiz: {
    title: 'Défi Chrono 60 Secondes',
    subtitle:
      'Enchaînez les bonnes réponses pour des combos bonus ! Chaque erreur est ajoutée automatiquement à Mes Points Faibles.',
    modeLabel: 'Choisir le thème',
    modes: {
      traps: 'Faux-Amis',
      street: 'Argot de la Rue',
      mixed: 'Mixte (Les deux)',
    },
    startBtn: 'Lancer le Chrono 60s',
    playAgainBtn: 'Rejouer',
    timeLeft: 'Temps',
    scoreLabel: 'Score',
    streakLabel: 'Série',
    comboBadge: (m) => `COMBO x${m}`,
    promptTrap: 'Attention au piège ! Que veut VRAIMENT dire ce mot au Brésil ?',
    promptStreet: 'Que signifie cette expression de la rue brésilienne ?',
    correctFeedback: 'Bien vu !',
    wrongFeedback: (c) => `Raté — vrai sens : ${c}`,
    summaryTitle: 'Sprint de 60 secondes terminé !',
    finalScore: 'Score final',
    bestScore: 'Meilleur record',
    accuracy: 'Précision',
    maxStreak: 'Meilleure série',
    weakSpotsAdded: (n) => `${n} erreur(s) ajoutée(s) automatiquement à Mes Points Faibles.`,
    noWeakSpots: 'Sans faute ! Aucune erreur ajoutée à Mes Points Faibles.',
    newBestBadge: 'Nouveau Record !',
  },
};

const DARIJA: StreetTrapsStrings = {
  moduleBadge: 'Darija · FR · ES → Brasil dyal bessa7',
  title: 'Z-Zenqa w L-Fikhakh',
  subtitle:
    'T-fada 26 kalima m-fekhkha (faux-amis), t-3ellem 26 ikhtisar w 3ibara dyal z-zenqa f Brasil, w t-7edda rask f quiz dyal 60 taniya.',
  practiceTabLabel: 'Z-Zenqa & Fikhakh',
  dashboardCta: '7ell Z-Zenqa w L-Fikhakh',
  bestScorePill: (s) => `A7san 60s: ${s} pts`,
  masteredPill: (d, t) => `${d}/${t} m-tqounin`,
  tabs: {
    traps: 'Fikhakh / Faux-Amis (26)',
    street: 'Darija d Brasil (26)',
    quiz: 'Quiz 60 Taniya',
  },
  traps: {
    searchPlaceholder: 'Qelleb 3la fakh (b7al puxar, presunto, vaga)…',
    filterAll: 'Ga3 l-fikhakh',
    filterBookmarked: (n) => `M-7foudin (${n})`,
    filterMastered: (n) => `M-tqounin (${n})`,
    trapLabel: 'L-Fakh (Chnou kat-shab)',
    realMeaningLabel: 'L-Ma3na l-7aqiqi f Brasil',
    exampleLabel: 'Mital mn l-7ayat f Brasil',
    revealBtn: 'Qleb l-carta w chouf l-ma3na',
    hideBtn: 'Sedd l-carta',
    bookmarkBtn: '7fed',
    bookmarkedBtn: 'M-7foud',
    masteredBadge: 'M-tqoun',
    emptyBookmarks: 'Baqi ma 7fedti 7ta fakh — wrek 3la 7fed bach t-khlli l-kalimat s-s3ab.',
    countLabel: (shown, total) => `${shown} mn ${total} fikhakh`,
  },
  street: {
    allCategories: 'Koulchi (26)',
    categories: {
      contractions: 'Ikhtisarat yawmiya',
      reactions: 'Roudoud l-fi3l',
      social: 'Ijtima3i w widdi',
      practical: '3ibarat 3amaliya',
    },
    textbookCol: 'Portugais dyal l-ktoub',
    streetCol: 'Kifach kayhdro l-braziliyin bessa7',
    usageCol: 'Imta t-sta3mlha',
    examplePrefix: 'F l-waqi3:',
    bookmarkBtn: '7fed',
    bookmarkedBtn: 'M-7foud',
  },
  quiz: {
    title: 'Ta7addi 60 Taniya (Rapid-Fire)',
    subtitle:
      'Jma3 ajwiba sa7i7a m-tatab3a bach t-rbe7 bonus! Ay ghalat kay-mchi automatik l Noqat D-Da3f.',
    modeLabel: 'Khtar n-naw3',
    modes: {
      traps: 'L-Fikhakh (Faux-Amis)',
      street: 'Darija d Brasil',
      mixed: 'M-khellet (Bjouj)',
    },
    startBtn: 'Bda Ta7addi 60s',
    playAgainBtn: '3awed L3eb',
    timeLeft: 'L-waqt',
    scoreLabel: 'Noqat',
    streakLabel: 'Silsila',
    comboBadge: (m) => `COMBO x${m}`,
    promptTrap: 'Red l-bal! Chnou hiya l-ma3na l-7aqiqiya dyal had l-kalima f Brasil?',
    promptStreet: 'Chnou kat-3ni had l-3ibara dyal z-zenqa f Brasil?',
    correctFeedback: 'Bessa7! M3allem!',
    wrongFeedback: (c) => `Ghalat — l-ma3na s-sa7i7a: ${c}`,
    summaryTitle: 'Sala Ta7addi 60 Taniya!',
    finalScore: 'Majmou3 n-noqat',
    bestScore: 'A7san raqm',
    accuracy: 'D-diqqa',
    maxStreak: 'Atwal silsila',
    weakSpotsAdded: (n) => `${n} akhta2 tzado automatik l Noqat D-Da3f bach t-raje3houm.`,
    noWeakSpots: 'M3allem! Ma derti 7ta ghalat!',
    newBestBadge: 'Raqm Qiyasi Jdid!',
  },
};

const PT: StreetTrapsStrings = {
  moduleBadge: 'Darija · FR · ES → Brasil Real',
  title: 'Rua & Armadilhas',
  subtitle:
    'Fuja de 26 falsos cognatos famosos, domine 26 contrações e gírias reais do Brasil e teste seus reflexos no quiz de 60 segundos.',
  practiceTabLabel: 'Rua & Armadilhas',
  dashboardCta: 'Abrir Rua & Armadilhas',
  bestScorePill: (s) => `Recorde 60s: ${s} pts`,
  masteredPill: (d, t) => `${d}/${t} dominados`,
  tabs: {
    traps: 'Falsos Cognatos (26)',
    street: 'Português da Rua (26)',
    quiz: 'Quiz Relâmpago 60s',
  },
  traps: {
    searchPlaceholder: 'Buscar armadilha (ex.: puxar, presunto, vaga)…',
    filterAll: 'Todas',
    filterBookmarked: (n) => `Salvos (${n})`,
    filterMastered: (n) => `Dominados (${n})`,
    trapLabel: 'A Armadilha',
    realMeaningLabel: 'Significado Real no Brasil',
    exampleLabel: 'Exemplo Real no Brasil',
    revealBtn: 'Virar e Ver Significado',
    hideBtn: 'Fechar',
    bookmarkBtn: 'Salvar',
    bookmarkedBtn: 'Salvo',
    masteredBadge: 'Dominado',
    emptyBookmarks: 'Nenhum card salvo ainda — clique em Salvar para montar sua lista.',
    countLabel: (shown, total) => `Mostrando ${shown} de ${total} armadilhas`,
  },
  street: {
    allCategories: 'Todos (26)',
    categories: {
      contractions: 'Contrações do Dia a Dia',
      reactions: 'Reações',
      social: 'Social e Amigável',
      practical: 'Frases Práticas de Rua',
    },
    textbookCol: 'Português de Livro',
    streetCol: 'Como Brasileiros Realmente Falam',
    usageCol: 'Quando Usar',
    examplePrefix: 'Na prática:',
    bookmarkBtn: 'Salvar',
    bookmarkedBtn: 'Salvo',
  },
  quiz: {
    title: 'Desafio Relâmpago de 60 Segundos',
    subtitle:
      'Faça sequências de acertos para multiplicar seus pontos! Qualquer erro vai automaticamente para Meus Pontos Fracos.',
    modeLabel: 'Escolha o modo',
    modes: {
      traps: 'Falsos Cognatos',
      street: 'Gírias e Contrações',
      mixed: 'Misto (Ambos)',
    },
    startBtn: 'Iniciar Desafio 60s',
    playAgainBtn: 'Jogar Novamente',
    timeLeft: 'Tempo',
    scoreLabel: 'Pontos',
    streakLabel: 'Sequência',
    comboBadge: (m) => `COMBO x${m}`,
    promptTrap: 'Cuidado com a armadilha! O que esta palavra significa no Brasil?',
    promptStreet: 'O que significa esta expressão brasileira do dia a dia?',
    correctFeedback: 'Acertou em cheio!',
    wrongFeedback: (c) => `Quase — significado real: ${c}`,
    summaryTitle: 'Fim do Desafio de 60 Segundos!',
    finalScore: 'Pontuação Final',
    bestScore: 'Melhor Recorde',
    accuracy: 'Precisão',
    maxStreak: 'Maior Sequência',
    weakSpotsAdded: (n) => `${n} erro(s) enviado(s) automaticamente para Meus Pontos Fracos.`,
    noWeakSpots: 'Rodada perfeita! Nenhum erro enviado para Meus Pontos Fracos.',
    newBestBadge: 'Novo Recorde Pessoal!',
  },
};

export function getStreetTrapsStrings(lang: UiLanguage): StreetTrapsStrings {
  if (lang === 'fr') return FR;
  if (lang === 'darija') return DARIJA;
  if (lang === 'pt') return PT;
  return EN;
}
