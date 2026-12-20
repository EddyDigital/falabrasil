import type {
  CelpeBrasBand,
  ExamPrepWeakSpotDraft,
  MiniTaskEvaluation,
  MiniTaskImprovement,
  OralInterviewEvaluation,
  UiLanguage,
} from '../types';
import {
  ORAL_INTERVIEW_QUESTIONS,
  type CelpeBrasMiniTask,
} from '../data/examPrepData';

export const CELPE_BRAS_BAND_RANK: Record<CelpeBrasBand, number> = {
  'Básico': 1,
  'Intermediário': 2,
  'Intermediário Superior': 3,
  'Avançado': 4,
};

export function isHigherCelpeBrasBand(
  candidate: CelpeBrasBand,
  current: CelpeBrasBand | null
): boolean {
  if (!current) return true;
  return CELPE_BRAS_BAND_RANK[candidate] > CELPE_BRAS_BAND_RANK[current];
}

export function scoreToCelpeBrasBand(avgOutOf5: number): CelpeBrasBand {
  if (avgOutOf5 >= 4.25) return 'Avançado';
  if (avgOutOf5 >= 3.25) return 'Intermediário Superior';
  if (avgOutOf5 >= 2.1) return 'Intermediário';
  return 'Básico';
}

export function clampCelpeScore(value: unknown, fallback = 2.5): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  const clamped = Math.max(0, Math.min(5, n));
  return Math.round(clamped * 10) / 10;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
  return Math.max(1, parts.length);
}

interface GrammarPatternRule {
  regex: RegExp;
  originalLabel: string;
  improved: string;
  explanation: Record<UiLanguage, string>;
  darijaAr: string;
  darijaLat: string;
}

const COMMON_PT_BR_FIXES: GrammarPatternRule[] = [
  {
    regex: /\beu\s+(é|eh)(?=\s|$|[.,!?])/gi,
    originalLabel: 'eu é',
    improved: 'eu sou',
    explanation: {
      en: 'Use "eu sou" (1st person of ser), not "eu é".',
      fr: 'Utilisez "eu sou" (1re personne de ser), pas "eu é".',
      darija: 'Sta3mel "eu sou" (ana) machi "eu é".',
      pt: 'Use a 1ª pessoa do verbo ser: "eu sou", não "eu é".',
    },
    darijaAr: 'كنقولو "eu sou" (أنا) ماشي "eu é".',
    darijaLat: 'Kangoulou "eu sou" machi "eu é".',
  },
  {
    regex: /\beu\s+tem\b/gi,
    originalLabel: 'eu tem',
    improved: 'eu tenho',
    explanation: {
      en: 'Use "eu tenho" (I have), not "eu tem".',
      fr: 'Utilisez "eu tenho" (j’ai), pas "eu tem".',
      darija: 'Sta3mel "eu tenho" (3andi) machi "eu tem".',
      pt: 'A conjugação correta é "eu tenho", não "eu tem".',
    },
    darijaAr: 'الصحيح هو "eu tenho" (عندي) ماشي "eu tem".',
    darijaLat: 'S-sa7i7 houwa "eu tenho" machi "eu tem".',
  },
  {
    regex: /\beu\s+vai\b/gi,
    originalLabel: 'eu vai',
    improved: 'eu vou',
    explanation: {
      en: 'Use "eu vou" (I am going), not "eu vai".',
      fr: 'Utilisez "eu vou" (je vais), pas "eu vai".',
      darija: 'Sta3mel "eu vou" (ghadi) machi "eu vai".',
      pt: 'A conjugação correta é "eu vou", não "eu vai".',
    },
    darijaAr: 'كنقولو "eu vou" (غادي) ماشي "eu vai".',
    darijaLat: 'Kangoulou "eu vou" machi "eu vai".',
  },
  {
    regex: /\beu\s+pode\b/gi,
    originalLabel: 'eu pode',
    improved: 'eu posso',
    explanation: {
      en: 'Use "eu posso" (I can), not "eu pode".',
      fr: 'Utilisez "eu posso" (je peux), pas "eu pode".',
      darija: 'Sta3mel "eu posso" (nqder) machi "eu pode".',
      pt: 'Com "eu", o verbo poder fica "eu posso".',
    },
    darijaAr: 'مع "eu" كنقولو "eu posso" (نقدر).',
    darijaLat: 'M3a "eu" kangoulou "eu posso".',
  },
  {
    regex: /\beu\s+quer\b/gi,
    originalLabel: 'eu quer',
    improved: 'eu quero',
    explanation: {
      en: 'Use "eu quero" (I want), not "eu quer".',
      fr: 'Utilisez "eu quero" (je veux), pas "eu quer".',
      darija: 'Sta3mel "eu quero" (bghit) machi "eu quer".',
      pt: 'A 1ª pessoa do verbo querer é "eu quero".',
    },
    darijaAr: 'كنقولو "eu quero" (بغيت) ماشي "eu quer".',
    darijaLat: 'Kangoulou "eu quero" machi "eu quer".',
  },
  {
    regex: /\ba\s+gente\s+vamos\b/gi,
    originalLabel: 'a gente vamos',
    improved: 'a gente vai',
    explanation: {
      en: '"A gente" takes singular 3rd-person verbs: "a gente vai".',
      fr: '"A gente" se conjugue à la 3e personne du singulier : "a gente vai".',
      darija: '"A gente" kat-akhod l-fi3l f l-mofrad: "a gente vai".',
      pt: '"A gente" concorda no singular: "a gente vai" (ou "nós vamos").',
    },
    darijaAr: '"A gente" كتجي مع الفعل فالمفرد: "a gente vai".',
    darijaLat: '"A gente" katji m3a l-fi3l f l-mofrad: "a gente vai".',
  },
  {
    regex: /\bem\s+o\b/gi,
    originalLabel: 'em o',
    improved: 'no',
    explanation: {
      en: 'Contract "em + o" into "no" (e.g., "no Brasil", "no sábado").',
      fr: 'Contractez "em + o" en "no" (ex. "no Brasil", "no sábado").',
      darija: 'Jma3 "em + o" w rjje3ha "no" (b7al "no Brasil").',
      pt: 'Em português, "em + o" sempre se contrai para "no".',
    },
    darijaAr: '"em + o" كتتجمع وكتولي "no" (مثلاً no Brasil).',
    darijaLat: '"em + o" kat-tjma3 w katwlli "no".',
  },
  {
    regex: /\bem\s+a\b/gi,
    originalLabel: 'em a',
    improved: 'na',
    explanation: {
      en: 'Contract "em + a" into "na" (e.g., "na clínica", "na sexta-feira").',
      fr: 'Contractez "em + a" en "na" (ex. "na clínica", "na sexta-feira").',
      darija: 'Jma3 "em + a" w rjje3ha "na" (b7al "na clínica").',
      pt: 'Em português, "em + a" sempre se contrai para "na".',
    },
    darijaAr: '"em + a" كتتجمع وكتولي "na" (مثلاً na clínica).',
    darijaLat: '"em + a" kat-tjma3 w katwlli "na".',
  },
  {
    regex: /\bobrigado\s+para\b/gi,
    originalLabel: 'obrigado para',
    improved: 'obrigado pelo / pela',
    explanation: {
      en: 'In Portuguese, say "obrigado pelo aviso" / "obrigado pela ajuda" (not "para").',
      fr: 'En portugais, on dit "obrigado pelo / pela" (et non "para").',
      darija: 'F l-portugais kangoulou "obrigado pelo/pela" machi "para".',
      pt: 'Use "obrigado pelo / pela" em vez de "obrigado para".',
    },
    darijaAr: 'فالبرتغالية كنقولو "obrigado pelo/pela" ماشي "para".',
    darijaLat: 'F l-portugais kangoulou "obrigado pelo/pela".',
  },
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function evaluateOralInterviewOffline(
  answers: Record<string, string>,
  uiLang: UiLanguage
): OralInterviewEvaluation {
  const questionResults = ORAL_INTERVIEW_QUESTIONS.map((q) => {
    const raw = (answers[q.id] || '').trim();
    const norm = normalizeText(raw);
    const words = raw ? raw.split(/\s+/).filter(Boolean) : [];
    const matchedKeywords = q.keyKeywordsPt.filter((kw) =>
      norm.includes(normalizeText(kw))
    );
    return {
      question: q,
      raw,
      wordCount: words.length,
      keywordHits: matchedKeywords.length,
    };
  });

  const answeredCount = questionResults.filter((r) => r.wordCount >= 3).length;
  const totalWords = questionResults.reduce((sum, r) => sum + r.wordCount, 0);
  const avgWords = answeredCount > 0 ? totalWords / ORAL_INTERVIEW_QUESTIONS.length : 0;
  const totalKeywordHits = questionResults.reduce((sum, r) => sum + r.keywordHits, 0);
  const combinedRaw = questionResults.map((r) => r.raw).join(' ');

  const detectedWeakSpots: ExamPrepWeakSpotDraft[] = [];
  for (const rule of COMMON_PT_BR_FIXES) {
    if (rule.regex.test(combinedRaw)) {
      detectedWeakSpots.push({
        promptPt: `Corrigir: "${rule.originalLabel}"`,
        expectedPt: rule.improved,
        explanation: rule.explanation[uiLang],
        darijaAr: rule.darijaAr,
        darijaLat: rule.darijaLat,
      });
    }
    rule.regex.lastIndex = 0;
  }

  const connectors = ['porque', 'tambem', 'mas', 'entao', 'embora', 'quando', 'como', 'enquanto', 'pois', 'alem'];
  const normAll = normalizeText(combinedRaw);
  const connectorHits = connectors.filter((c) => normAll.includes(c)).length;

  const comprehension = clampCelpeScore(
    1.0 + (answeredCount / ORAL_INTERVIEW_QUESTIONS.length) * 2.4 + Math.min(1.4, totalKeywordHits * 0.16),
    2.0
  );
  const fluency = clampCelpeScore(
    0.8 + Math.min(2.6, (avgWords / 26) * 2.4) + Math.min(1.3, connectorHits * 0.3),
    2.0
  );
  const grammar = clampCelpeScore(
    Math.max(1.2, 1.5 + (answeredCount / 5) * 2.2 + Math.min(0.9, connectorHits * 0.2) - detectedWeakSpots.length * 0.45),
    2.0
  );
  const uniqueWords = new Set(
    normAll
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3)
  ).size;
  const vocabulary = clampCelpeScore(
    1.0 + Math.min(2.8, (uniqueWords / 45) * 2.6) + Math.min(1.0, totalKeywordHits * 0.12),
    2.0
  );

  const averageScore =
    Math.round(((comprehension + fluency + grammar + vocabulary) / 4) * 10) / 10;
  const band = scoreToCelpeBrasBand(averageScore);

  const strengthsFixes: string[] = [];

  // Item 1: Strength
  if (answeredCount >= 4) {
    strengthsFixes.push(
      uiLang === 'fr'
        ? `Point fort : vous avez répondu à ${answeredCount}/5 questions clés avec des éléments concrets sur votre vie au Brésil.`
        : uiLang === 'darija'
        ? `Noqtat qowa: jawebti 3la ${answeredCount}/5 as2ila b afkar wad7a 3la 7yatek f Brasil.`
        : uiLang === 'pt'
        ? `Ponto forte: você respondeu ${answeredCount}/5 perguntas abordando temas reais da vida no Brasil.`
        : `Strength: you answered ${answeredCount}/5 interview prompts with relevant real-life details.`
    );
  } else {
    strengthsFixes.push(
      uiLang === 'fr'
        ? `Couverture : essayez de répondre aux 5 questions (actuellement ${answeredCount}/5) même avec 2 à 3 phrases simples.`
        : uiLang === 'darija'
        ? `T-taghtiya: 7awel t-jaweb 3la 5 as2ila kamlin (daba ${answeredCount}/5) wakha ghir b 2 tal 3 jomal bssat.`
        : uiLang === 'pt'
        ? `Cobertura: tente responder todas as 5 perguntas (agora ${answeredCount}/5), mesmo com 2 ou 3 frases diretas.`
        : `Coverage: aim to answer all 5 interview questions (currently ${answeredCount}/5), even with 2–3 clear sentences each.`
    );
  }

  // Item 2: Fluency / connectors
  if (connectorHits >= 3 && avgWords >= 18) {
    strengthsFixes.push(
      uiLang === 'fr'
        ? 'Fluidité : bonne utilisation de connecteurs brésiliens ("porque", "também", "mas") pour relier vos idées.'
        : uiLang === 'darija'
        ? 'T-talaqa: sta3melti rawabit mzyana b7al "porque", "também" w "mas" bach t-rbet afkarak.'
        : uiLang === 'pt'
        ? 'Fluência: bom uso de conectores ("porque", "também", "mas") para dar ritmo às respostas.'
        : 'Fluency: nice use of Brazilian connectors ("porque", "também", "mas") to link ideas naturally.'
    );
  } else {
    strengthsFixes.push(
      uiLang === 'fr'
        ? 'À améliorer : développez chaque réponse en 3–4 phrases avec "porque", "também", "mas" et "além disso".'
        : uiLang === 'darija'
        ? 'Ta7sin: tawel kol jawab l 3–4 jomal w sta3mel "porque", "também", "mas" w "além disso".'
        : uiLang === 'pt'
        ? 'Ajuste: expanda cada resposta para 3–4 frases usando conectores como "porque", "também" e "além disso".'
        : 'Fix: expand each answer to 3–4 sentences using connectors like "porque", "também", "mas", and "além disso".'
    );
  }

  // Item 3: Grammar / specific fix
  if (detectedWeakSpots.length > 0) {
    const first = detectedWeakSpots[0];
    strengthsFixes.push(
      uiLang === 'fr'
        ? `Correction clé : remplacez "${first.promptPt.replace('Corrigir: ', '')}" par "${first.expectedPt}" (${first.explanation}).`
        : uiLang === 'darija'
        ? `Tas7i7 mohim: beddel "${first.promptPt.replace('Corrigir: ', '')}" b "${first.expectedPt}".`
        : uiLang === 'pt'
        ? `Ajuste gramatical: prefira "${first.expectedPt}" em vez de ${first.promptPt.replace('Corrigir: ', '')}.`
        : `Grammar fix: use "${first.expectedPt}" instead of ${first.promptPt.replace('Corrigir: ', '')}.`
    );
  } else {
    strengthsFixes.push(
      uiLang === 'fr'
        ? 'Astuce Celpe-Bras : utilisez "moro aqui há...", "a gente..." et "pretendo..." pour sonner encore plus naturel.'
        : uiLang === 'darija'
        ? 'Nasi7a Celpe-Bras: sta3mel "moro aqui há...", "a gente..." w "pretendo..." bach t-ban tabi3i ktar.'
        : uiLang === 'pt'
        ? 'Dica Celpe-Bras: use expressões naturais como "moro aqui há...", "a gente..." e "pretendo..." para elevar sua nota.'
        : 'Celpe-Bras tip: sprinkle natural structures like "moro aqui há...", "a gente...", and "pretendo..." to reach the next band.'
    );
  }

  // If no explicit regex errors but score is low, add 1 actionable weak spot for review
  if (detectedWeakSpots.length === 0 && averageScore < 3.5) {
    detectedWeakSpots.push({
      promptPt: 'Falar há quanto tempo mora no Brasil',
      expectedPt: 'Moro no Brasil há dois anos e pretendo melhorar meu português.',
      explanation:
        uiLang === 'fr'
          ? 'Utilisez "há" (et non "fazem") pour la durée au Brésil.'
          : uiLang === 'darija'
          ? 'Sta3mel "há" bach t-goul ch7al hadi w nta f Brasil.'
          : uiLang === 'pt'
          ? 'Use "há + tempo" para expressar duração com naturalidade.'
          : 'Use "há + time" to state how long you have lived in Brazil.',
      darijaAr: 'كنستعملو "há" باش نقولو شحال هادي وحنا ساكنين فالبرازيل.',
      darijaLat: 'Kansta3mlo "há" bach ngoulou ch7al hadi w 7na f Brasil.',
    });
  }

  return {
    id: `oral-${Date.now()}`,
    completedAt: new Date().toISOString(),
    scores: {
      comprehension,
      fluency,
      grammar,
      vocabulary,
    },
    averageScore,
    band,
    strengthsFixes: strengthsFixes.slice(0, 3),
    weakSpots: detectedWeakSpots.slice(0, 3),
    source: 'offline',
  };
}

export function evaluateMiniTaskOffline(
  task: CelpeBrasMiniTask,
  userText: string,
  uiLang: UiLanguage
): MiniTaskEvaluation {
  const cleaned = userText.trim();
  const norm = normalizeText(cleaned);
  const sentences = countSentences(cleaned);

  const keywordHits = task.expectedKeywordsPt.filter((kw) =>
    norm.includes(normalizeText(kw))
  );
  const keywordRatio =
    task.expectedKeywordsPt.length > 0
      ? keywordHits.length / task.expectedKeywordsPt.length
      : 0.5;

  const hasGreeting =
    /\b(ola|oi|bom dia|boa tarde|boa noite|prezado|prezada|prezados|caro|cara)\b/i.test(norm);
  const hasClosing =
    /\b(obrigado|obrigada|atenciosamente|abraco|abracos|ate|aguardo|grato|grata)\b/i.test(norm);
  const hasFormalMarkers =
    /\b(prezado|prezada|prezados|atenciosamente|gentileza|gostaria|informo|solicito|referente)\b/i.test(
      norm
    );

  let corrected = cleaned;
  const keyImprovements: MiniTaskImprovement[] = [];
  const weakSpots: ExamPrepWeakSpotDraft[] = [];

  for (const rule of COMMON_PT_BR_FIXES) {
    if (rule.regex.test(corrected)) {
      corrected = corrected.replace(rule.regex, rule.improved);
      keyImprovements.push({
        original: rule.originalLabel,
        improved: rule.improved,
      });
      weakSpots.push({
        promptPt: `Corrigir na escrita: "${rule.originalLabel}"`,
        expectedPt: rule.improved,
        explanation: rule.explanation[uiLang],
        darijaAr: rule.darijaAr,
        darijaLat: rule.darijaLat,
      });
    }
    rule.regex.lastIndex = 0;
  }

  // Capitalize first char & ensure terminal punctuation
  if (corrected.length > 0) {
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
    if (!/[.!?]$/.test(corrected)) {
      corrected += '.';
    }
  }

  if (!hasGreeting) {
    const suggestedGreeting =
      task.register === 'formal' ? 'Prezados, bom dia. ' : 'Olá, tudo bem? ';
    corrected = suggestedGreeting + corrected;
    keyImprovements.push({
      original: '(sem saudação)',
      improved: suggestedGreeting.trim(),
    });
  }

  if (!hasClosing) {
    const suggestedClosing =
      task.register === 'formal'
        ? ' Muito obrigado pela atenção. Atenciosamente.'
        : ' Muito obrigado pela atenção!';
    corrected = corrected + suggestedClosing;
    keyImprovements.push({
      original: '(sem despedida)',
      improved: suggestedClosing.trim(),
    });
  }

  const sentenceBonus = sentences >= 4 && sentences <= 7 ? 1.2 : sentences >= 2 ? 0.6 : 0.1;
  const taskCompletionScore = clampCelpeScore(
    1.2 + keywordRatio * 2.7 + sentenceBonus,
    2.5
  );

  let toneScoreRaw = 1.6 + (hasGreeting ? 1.0 : 0) + (hasClosing ? 1.0 : 0);
  if (task.register === 'formal') {
    toneScoreRaw += hasFormalMarkers ? 1.1 : 0.3;
  } else {
    toneScoreRaw += 0.9;
  }
  toneScoreRaw -= Math.min(1.2, weakSpots.length * 0.35);
  const toneScore = clampCelpeScore(toneScoreRaw, 2.5);
  const overallScore = Math.round(((taskCompletionScore + toneScore) / 2) * 10) / 10;

  if (weakSpots.length === 0 && task.register === 'formal' && !hasFormalMarkers) {
    weakSpots.push({
      promptPt: 'Abertura e fechamento de e-mail formal no Brasil',
      expectedPt: 'Prezados, envio em anexo o documento solicitado. Atenciosamente.',
      explanation:
        uiLang === 'fr'
          ? 'Dans un e-mail formel au Brésil, utilisez "Prezados," et "Atenciosamente,".'
          : uiLang === 'darija'
          ? 'F email rasmi f Brasil sta3mel "Prezados," w "Atenciosamente,".'
          : uiLang === 'pt'
          ? 'Em e-mails formais no Brasil, use "Prezados," na abertura e "Atenciosamente," no encerramento.'
          : 'In formal Brazilian emails, open with "Prezados," and close with "Atenciosamente,".',
      darijaAr: 'فالإيميل الرسمي فالبرازيل كنستعملو "Prezados" فالبداية و"Atenciosamente" فالأخير.',
      darijaLat: 'F l-email rasmi f Brasil kansta3mlo "Prezados" w "Atenciosamente".',
    });
  }

  const explanation =
    uiLang === 'fr'
      ? `Votre réponse comporte ${sentences} phrase(s) et couvre ${keywordHits.length}/${task.expectedKeywordsPt.length} éléments clés. ${
          hasGreeting && hasClosing
            ? 'Le ton et la politesse sont adaptés au contexte brésilien.'
            : 'Ajoutez une salutation et une formule de politesse brésilienne.'
        }`
      : uiLang === 'darija'
      ? `Jawabek fih ${sentences} jomal w ghata ${keywordHits.length}/${task.expectedKeywordsPt.length} mn l-afkar l-asasiya. ${
          hasGreeting && hasClosing
            ? 'L-ousloub w l-adab mnasbin l l-siyyaq l-brazili.'
            : 'Zid ta7iya f l-bdaya w khitama m2addba b l-portugais.'
        }`
      : uiLang === 'pt'
      ? `Seu texto tem ${sentences} frase(s) e contempla ${keywordHits.length}/${task.expectedKeywordsPt.length} pontos esperados. ${
          hasGreeting && hasClosing
            ? 'O tom e a cordialidade estão adequados ao contexto brasileiro.'
            : 'Inclua saudação inicial e despedida educada para elevar a nota de adequação.'
        }`
      : `Your reply has ${sentences} sentence(s) and covers ${keywordHits.length}/${task.expectedKeywordsPt.length} key task points. ${
          hasGreeting && hasClosing
            ? 'Your greeting, tone, and politeness fit the Brazilian context well.'
            : 'Include a clear Brazilian greeting and polite closing to boost your Tone score.'
        }`;

  return {
    taskId: task.id,
    completedAt: new Date().toISOString(),
    taskCompletionScore,
    toneScore,
    overallScore,
    correctedPt: corrected,
    keyImprovements: keyImprovements.slice(0, 5),
    explanation,
    weakSpots: weakSpots.slice(0, 3),
    source: 'offline',
  };
}
