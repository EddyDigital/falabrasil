import type { UiLanguage } from '../types';
import {
  type RoleplayMission,
  type SimDifficulty,
} from '../data/roleplayMissions';
import { coachPortugueseTextOffline } from '../data/converseData';
import { normalizePtText } from './scoring';

export interface RoleplayCoachingFeedback {
  hasMistake: boolean;
  naturalPt: string;
  quickTip: string;
  darijaAr?: string;
  darijaLat?: string;
}

export interface RoleplaySimTurnResponse {
  replyPt: string;
  replyPhonetic: string;
  replyTranslation: string;
  replyDarijaAr: string;
  replyDarijaLat: string;
  newlyCompletedGoalIds: string[];
  allCompletedGoalIds: string[];
  missionCompleted: boolean;
  coaching: RoleplayCoachingFeedback;
  source: 'ai' | 'offline';
}

interface ExtraGrammarRule {
  pattern: RegExp;
  fix: (input: string) => string;
  tip: Record<UiLanguage, string>;
  darijaAr?: string;
  darijaLat?: string;
}

const EXTRA_ROLEPLAY_RULES: ExtraGrammarRule[] = [
  {
    pattern: /\beu\s+(precisa|quer|tem|gosta|mora|trabalha|estuda|paga)\b/i,
    fix: (input) =>
      input
        .replace(/\beu\s+precisa\b/gi, 'eu preciso')
        .replace(/\beu\s+quer\b/gi, 'eu quero')
        .replace(/\beu\s+tem\b/gi, 'eu tenho')
        .replace(/\beu\s+gosta\b/gi, 'eu gosto')
        .replace(/\beu\s+mora\b/gi, 'eu moro')
        .replace(/\beu\s+trabalha\b/gi, 'eu trabalho')
        .replace(/\beu\s+estuda\b/gi, 'eu estudo')
        .replace(/\beu\s+paga\b/gi, 'eu pago'),
    tip: {
      en: 'With "eu", Brazilian present-tense verbs end in "-o" (eu preciso, eu quero, eu tenho, eu moro).',
      fr: 'Avec « eu », les verbes au présent se terminent par « -o » (eu preciso, eu quero, eu tenho, eu moro).',
      darija: 'M3a "eu" f l-hadir, l-fi3l kayssali b "-o" (eu preciso, eu quero, eu tenho, eu moro).',
      pt: 'Com "eu", os verbos no presente terminam em "-o" (eu preciso, eu quero, eu tenho, eu moro).',
    },
    darijaAr: 'مع "eu" الفعل فالحاضر كيسالي بـ "-o" (eu preciso / eu tenho).',
    darijaLat: 'M3a "eu" l-fi3l kayssali b "-o" (eu preciso / eu tenho).',
  },
  {
    pattern: /\b(estou|tou|to)\s+dor\b/i,
    fix: (input) => input.replace(/\b(estou|tou|to)\s+dor\b/gi, 'estou com dor'),
    tip: {
      en: 'In Brazil, say "estou com dor" (literally "I am with pain") instead of "estou dor".',
      fr: 'Au Brésil, on dit « estou com dor » (j’ai mal) avec la préposition « com ».',
      darija: 'F Brasil kangoulo "estou com dor" (fiyya l-wja3) b kalimat "com".',
      pt: 'Em português do Brasil, sempre usamos "estou com dor" (com a preposição "com").',
    },
    darijaAr: 'فالبرازيل كنقولو "estou com dor" (فيا الوجع) ماشي "estou dor".',
    darijaLat: 'F Brasil kangoulo "estou com dor" machi "estou dor".',
  },
  {
    pattern: /\b(eu\s+tenho|tenho)\s+dor\b/i,
    fix: (input) => input.replace(/\b(eu\s+tenho|tenho)\s+dor\b/gi, 'eu estou com dor'),
    tip: {
      en: 'French speakers often say "tenho dor", but Brazilians naturally say "estou com dor de...".',
      fr: 'Évitez le calque du français « j’ai mal » : au Brésil on dit « estou com dor de... ».',
      darija: 'Bla ma t-terjem men fransawiya "j’ai mal": f Brasil goul "estou com dor de...".',
      pt: 'Para sintomas agora, brasileiros preferem "estou com dor de..." em vez de "tenho dor".',
    },
    darijaAr: 'للألم دابا، البرازيليين كيقولو "estou com dor de..." أحسن من "tenho dor".',
    darijaLat: 'L-l-wja3 daba, l-Braziliyin kaygoulo "estou com dor de..." hsen men "tenho dor".',
  },
  {
    pattern: /\bpagar\s+por\s+pix\b/i,
    fix: (input) => input.replace(/\bpagar\s+por\s+pix\b/gi, 'pagar no Pix'),
    tip: {
      en: 'In everyday Brazil, people say "pagar no Pix" or "pagar com Pix" (rather than "por Pix").',
      fr: 'Au Brésil, on dit naturellement « pagar no Pix » ou « pagar com Pix ».',
      darija: 'F Brasil kaygoulo "pagar no Pix" aw "pagar com Pix".',
      pt: 'No Brasil, o jeito mais natural é dizer "pagar no Pix" ou "pagar com Pix".',
    },
    darijaAr: 'فالبرازيل الطريقة الطبيعية هي "pagar no Pix" أو "pagar com Pix".',
    darijaLat: 'F Brasil tariqa tabi3iya hiya "pagar no Pix" aw "pagar com Pix".',
  },
  {
    pattern: /\bcombien|bonjour|merci|sil vous plait|s'il vous plait|je veux|j'ai mal\b/i,
    fix: (_input) => 'Olá, por favor, você pode me ajudar?',
    tip: {
      en: 'Great try! Swap the French words for Brazilian Portuguese — use "por favor", "quanto custa?", or "eu queria...".',
      fr: 'Bon réflexe ! Remplacez les mots français par le portugais brésilien : « por favor », « quanto custa? », « eu queria... ».',
      darija: 'Mohawala mzyana! Beddel l-fransawiya b l-portugais: "por favor", "quanto custa?", "eu queria...".',
      pt: 'Boa tentativa! Troque as palavras em francês por português do Brasil: "por favor", "quanto custa?", "eu queria...".',
    },
    darijaAr: 'بدل الكلمات بالفرنسية بالبرتغالية البرازيلية بحال "por favor" و "eu queria".',
    darijaLat: 'Beddel l-kalimat b l-fransawiya b l-portugais bhal "por favor" w "eu queria".',
  },
  {
    pattern: /\b(quanto\s+custa\s+os|quanto\s+custa\s+as)\b/i,
    fix: (input) =>
      input
        .replace(/\bquanto\s+custa\s+os\b/gi, 'quanto custam os')
        .replace(/\bquanto\s+custa\s+as\b/gi, 'quanto custam as'),
    tip: {
      en: 'Use plural "quanto custam" for plural items, or simply ask "quanto deu tudo?" at checkout.',
      fr: 'Utilisez le pluriel « quanto custam » pour plusieurs articles, ou « quanto deu tudo? » pour le total.',
      darija: 'L-l-jam3 goul "quanto custam", aw b sahla goul "quanto deu tudo?" (shhal ja kolshi).',
      pt: 'No plural usamos "quanto custam", ou simplesmente "quanto deu tudo?" no caixa.',
    },
  },
  {
    pattern: /\b(eu\s+sou\s+de\s+marrocos|sou\s+de\s+marrocos)\b/i,
    fix: (input) => input.replace(/\b(eu\s+sou|sou)\s+de\s+marrocos\b/gi, '$1 do Marrocos'),
    tip: {
      en: 'Morocco takes the masculine article in Portuguese: always say "do Marrocos" (not "de Marrocos").',
      fr: 'En portugais, « Marrocos » prend l’article masculin : dites toujours « do Marrocos ».',
      darija: 'F l-portugais kangoulo "do Marrocos" (b "do") machi "de Marrocos".',
      pt: 'Em português, usamos o artigo com Marrocos: diga sempre "do Marrocos".',
    },
    darijaAr: 'فالبرتغالية كنقولو "do Marrocos" ماشي "de Marrocos".',
    darijaLat: 'F l-portugais kangoulo "do Marrocos" machi "de Marrocos".',
  },
];

const PRAISE_TIPS: Record<UiLanguage, string> = {
  en: 'Clear, polite Brazilian phrasing — a native speaker would understand you right away!',
  fr: 'Formulation brésilienne claire et naturelle — un Brésilien vous comprendrait tout de suite !',
  darija: 'Jomla wadhha w tabi3iya bzaf — ay Brazili ghadi yfehmek f lhda!',
  pt: 'Frase clara e natural em português do Brasil — qualquer brasileiro entenderia na hora!',
};

/**
 * Pure deterministic goal matcher: checks which of the mission's 3 mini-goals
 * are accomplished by the learner's message (accent-insensitive).
 */
export function detectAccomplishedGoals(
  mission: RoleplayMission,
  userMessage: string,
  alreadyDoneIds: string[]
): { newlyCompletedGoalIds: string[]; allCompletedGoalIds: string[] } {
  const normalized = normalizePtText(userMessage);
  const doneSet = new Set(alreadyDoneIds);
  const newlyCompleted: string[] = [];

  for (const goal of mission.goals) {
    if (doneSet.has(goal.id)) continue;
    const matched = goal.keywords.some((kw) => {
      const normKw = normalizePtText(kw);
      if (!normKw) return false;
      if (normKw.includes(' ')) {
        return normalized.includes(normKw);
      }
      const regex = new RegExp(`(^|\\s)${normKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`, 'i');
      return regex.test(normalized) || (normKw.length >= 5 && normalized.includes(normKw));
    });
    if (matched) {
      doneSet.add(goal.id);
      newlyCompleted.push(goal.id);
    }
  }

  const orderedAll = mission.goals.map((g) => g.id).filter((id) => doneSet.has(id));
  return {
    newlyCompletedGoalIds: newlyCompleted,
    allCompletedGoalIds: orderedAll,
  };
}

/**
 * Evaluates a learner's Portuguese message and returns a compact
 * "How a Brazilian Would Say It" coaching note in the active UI language.
 */
export function coachRoleplayMessage(
  userMessage: string,
  mission: RoleplayMission,
  uiLang: UiLanguage
): RoleplayCoachingFeedback {
  const cleaned = userMessage.trim();

  // 1. Check roleplay-specific Brazilian grammar & French-transfer rules first
  for (const rule of EXTRA_ROLEPLAY_RULES) {
    if (rule.pattern.test(cleaned)) {
      return {
        hasMistake: true,
        naturalPt: rule.fix(cleaned),
        quickTip: rule.tip[uiLang],
        darijaAr: rule.darijaAr,
        darijaLat: rule.darijaLat,
      };
    }
  }

  // 2. Delegate to the existing Brazilian offline coach for core verb/false-friend patterns
  const baseCoach = coachPortugueseTextOffline(cleaned, uiLang);
  if (!baseCoach.isNatural) {
    return {
      hasMistake: true,
      naturalPt: baseCoach.naturalPt,
      quickTip: baseCoach.explanation,
      darijaAr: baseCoach.darijaAr,
      darijaLat: baseCoach.darijaLat,
    };
  }

  // 3. Gently polish overly abrupt 1-2 word replies into polite Brazilian phrasing (without logging as an error)
  const wordCount = normalizePtText(cleaned).split(' ').filter(Boolean).length;
  if (wordCount <= 2) {
    const nextGoal = mission.goals[0];
    return {
      hasMistake: false,
      naturalPt: `${cleaned}, por favor!`,
      quickTip:
        uiLang === 'fr'
          ? `Court et compréhensible ! En ajoutant « por favor » ou une phrase complète (ex: « ${nextGoal.starterHintPt} »), cela sonne encore plus brésilien.`
          : uiLang === 'darija'
          ? `Mefhoum! Zid "por favor" aw jomla kamla bash tban tabi3i aktar f Brasil.`
          : uiLang === 'pt'
          ? `Curto e claro! Adicionar "por favor" ou uma frase completa deixa sua fala ainda mais natural no Brasil.`
          : `Short and clear! Adding "por favor" or a full sentence makes you sound even warmer in Brazil.`,
    };
  }

  return {
    hasMistake: false,
    naturalPt: cleaned,
    quickTip: PRAISE_TIPS[uiLang],
  };
}

/**
 * Simulates a complete Real-Life Brazil Roleplay turn deterministically offline.
 * Used as instant fallback whenever live Gemini API is not configured or unreachable.
 */
export function simulateRoleplayTurnOffline(
  mission: RoleplayMission,
  userMessage: string,
  difficulty: SimDifficulty,
  uiLang: UiLanguage,
  alreadyDoneIds: string[]
): RoleplaySimTurnResponse {
  const { newlyCompletedGoalIds, allCompletedGoalIds } = detectAccomplishedGoals(
    mission,
    userMessage,
    alreadyDoneIds
  );
  const coaching = coachRoleplayMessage(userMessage, mission, uiLang);
  const missionCompleted = allCompletedGoalIds.length >= mission.goals.length;

  if (missionCompleted) {
    return {
      replyPt: mission.completionReplyPt,
      replyPhonetic: mission.completionReplyPhonetic,
      replyTranslation: mission.completionReplyTranslation[uiLang],
      replyDarijaAr: mission.completionReplyDarijaAr,
      replyDarijaLat: mission.completionReplyDarijaLat,
      newlyCompletedGoalIds,
      allCompletedGoalIds,
      missionCompleted: true,
      coaching,
      source: 'offline',
    };
  }

  // If the user just ticked off a goal, use that goal's natural reply; otherwise gently steer toward the next uncompleted goal
  if (newlyCompletedGoalIds.length > 0) {
    const latestGoalId = newlyCompletedGoalIds[newlyCompletedGoalIds.length - 1];
    const matchedGoal = mission.goals.find((g) => g.id === latestGoalId) ?? mission.goals[0];
    return {
      replyPt: matchedGoal.npcReplyPt[difficulty],
      replyPhonetic: matchedGoal.npcReplyPhonetic,
      replyTranslation: matchedGoal.npcReplyTranslation[uiLang],
      replyDarijaAr: matchedGoal.npcReplyDarijaAr,
      replyDarijaLat: matchedGoal.npcReplyDarijaLat,
      newlyCompletedGoalIds,
      allCompletedGoalIds,
      missionCompleted: false,
      coaching,
      source: 'offline',
    };
  }

  const nextPendingGoal =
    mission.goals.find((g) => !allCompletedGoalIds.includes(g.id)) ?? mission.goals[0];

  const nudgeReplyPt =
    difficulty === 'beginner'
      ? `Entendi! Pode me perguntar mais uma coisa? Por exemplo: "${nextPendingGoal.starterHintPt}"`
      : `Legal, entendi! E tem mais alguma dúvida sobre isso? Pode mandar!`;

  const nudgeTranslation: Record<UiLanguage, string> = {
    en: `Got it! Try your next goal: ${nextPendingGoal.label.en}.`,
    fr: `Compris ! Essayez votre prochain objectif : ${nextPendingGoal.label.fr}.`,
    darija: `Fhemt! Jerreb l-hadaf li jay: ${nextPendingGoal.label.darija}.`,
    pt: `Entendi! Tente avançar para o próximo objetivo: ${nextPendingGoal.label.pt}.`,
  };

  return {
    replyPt: nudgeReplyPt,
    replyPhonetic: 'ẽn-tẽn-DJÍ! PÓ-dji mi per-gũn-TÁR máis ũ-ma KÔI-za?',
    replyTranslation: nudgeTranslation[uiLang],
    replyDarijaAr: 'فهمت! تقدر تسولني على الهدف اللي جاي دابا.',
    replyDarijaLat: 'Fhemt! Tqder tsewelni 3la l-hadaf li jay daba.',
    newlyCompletedGoalIds: [],
    allCompletedGoalIds,
    missionCompleted: false,
    coaching,
    source: 'offline',
  };
}
