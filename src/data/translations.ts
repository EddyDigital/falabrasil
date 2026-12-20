import type { FlashcardItem, UiLanguage } from '../types';

export interface BilingualMeaning {
  en: string;
  fr: string;
}

/**
 * Clean English & French meanings for all 106 built-in flashcards so beginners
 * can study effortlessly in English, French, Darija (Arabic/Latin), or Portuguese.
 */
export const CARD_MEANINGS: Record<string, BilingualMeaning> = {
  // 1. Survival
  'fc-001': { en: 'How are you? / All good?', fr: 'Ça va ? / Tout va bien ?' },
  'fc-002': { en: 'Excuse me (to pass / enter)', fr: 'Excusez-moi (pour passer)' },
  'fc-003': { en: 'Please', fr: "S'il vous plaît" },
  'fc-004': { en: 'Thank you very much', fr: 'Merci beaucoup' },
  'fc-005': { en: "You're welcome / Don't mention it", fr: 'De rien / Je vous en prie' },
  'fc-006': { en: "Sorry, I didn't understand", fr: "Désolé, je n'ai pas compris" },
  'fc-007': { en: 'Where is the bathroom?', fr: 'Où sont les toilettes ?' },
  'fc-008': { en: 'I need help', fr: "J'ai besoin d'aide" },
  'fc-009': { en: 'What is the Wi-Fi password?', fr: 'Quel est le mot de passe Wi-Fi ?' },
  'fc-010': { en: 'What time is it?', fr: 'Quelle heure est-il ?' },
  'fc-011': { en: 'I am lost', fr: 'Je suis perdu(e)' },
  'fc-012': { en: 'You can stop here, please', fr: 'Vous pouvez vous arrêter ici, SVP' },
  'fc-013': { en: 'I speak a little Portuguese', fr: 'Je parle un peu portugais' },
  'fc-014': { en: 'See you later / See you soon!', fr: 'À bientôt / On se voit !' },

  // 2. Supermarket & Food
  'fc-015': { en: 'How much does this cost?', fr: 'Combien ça coûte ?' },
  'fc-016': { en: 'The bill, please', fr: "L'addition, s'il vous plaît" },
  'fc-017': { en: 'Give me half a kilo', fr: 'Donnez-moi un demi-kilo' },
  'fc-018': { en: 'Beef / Chicken', fr: 'Bœuf / Poulet' },
  'fc-019': { en: "I don't eat pork", fr: 'Je ne mange pas de porc' },
  'fc-020': { en: 'Alcohol-free / Without alcohol', fr: 'Sans alcool' },
  'fc-021': { en: 'Still water / Sparkling water', fr: 'Eau plate / Eau gazeuse' },
  'fc-022': { en: 'Ice-cold / Hot', fr: 'Glacé / Chaud' },
  'fc-023': { en: 'Do you have a bag?', fr: 'Vous avez un sac ?' },
  'fc-024': { en: 'Expiration date', fr: 'Date de péremption' },
  'fc-025': { en: 'Olive oil / Seasoning', fr: "Huile d'olive / Épices" },
  'fc-026': { en: 'Brazilian bread roll / Cheese bread', fr: 'Petit pain / Pain au fromage' },
  'fc-027': { en: 'Pay-by-weight buffet restaurant', fr: 'Restaurant au kilo (buffet)' },

  // 3. Health & Pharmacy
  'fc-028': { en: 'I have a stomachache', fr: "J'ai mal au ventre" },
  'fc-029': { en: 'I have a fever', fr: "J'ai de la fièvre" },
  'fc-030': { en: 'I have the flu / a cold', fr: 'Je suis grippé(e) / enrhumé(e)' },
  'fc-031': { en: 'I need a doctor', fr: "J'ai besoin d'un médecin" },
  'fc-032': { en: 'SUS Public Health Card', fr: 'Carte de santé publique SUS' },
  'fc-033': { en: 'Book a medical appointment', fr: 'Prendre rendez-vous médical' },
  'fc-034': { en: 'Blood test', fr: 'Prise de sang' },
  'fc-035': { en: "Doctor's note / Sick leave certificate", fr: 'Certificat médical / Arrêt maladie' },
  'fc-036': { en: 'Pill / Syrup', fr: 'Comprimé / Sirop' },
  'fc-037': { en: 'Shortness of breath', fr: 'Essoufflement / Manque de souffle' },
  'fc-038': { en: 'Dizziness / Nausea', fr: 'Vertige / Nausée' },
  'fc-039': { en: 'Private health insurance', fr: 'Mutuelle / Assurance santé privée' },
  'fc-040': { en: 'Emergency / Ambulance (SAMU 192)', fr: 'Urgence / Ambulance (SAMU 192)' },

  // 4. Polícia Federal & Docs
  'fc-041': { en: 'CPF (Brazilian Personal Tax ID)', fr: 'CPF (Numéro fiscal personnel brésilien)' },
  'fc-042': { en: 'CRNM (Foreign Resident ID Card)', fr: 'CRNM (Titre de séjour au Brésil)' },
  'fc-043': { en: 'Brazilian naturalization', fr: 'Naturalisation brésilienne' },
  'fc-044': { en: 'Criminal background certificate', fr: 'Extrait de casier judiciaire' },
  'fc-045': { en: 'Sworn official translation', fr: 'Traduction assermentée' },
  'fc-046': { en: 'Hague Apostille', fr: 'Apostille de La Haye' },
  'fc-047': { en: 'Official receipt / Tracking protocol', fr: 'Récépissé / Numéro de suivi' },
  'fc-048': { en: 'Proof of residence', fr: 'Justificatif de domicile' },
  'fc-049': { en: 'Official fee / Paid GRU slip', fr: 'Taxe administrative / GRU payée' },
  'fc-050': { en: 'Notarize a signature (Cartório)', fr: 'Légaliser une signature (Cartório)' },
  'fc-051': { en: 'MEC Proficiency Certificate', fr: 'Certificat de compétence MEC' },
  'fc-052': { en: 'Expiration date / Expired', fr: 'Date d’expiration / Expiré' },
  'fc-053': { en: 'Sign here', fr: 'Signer ici' },

  // 5. Banking & Business
  'fc-054': { en: 'Open a bank account', fr: 'Ouvrir un compte bancaire' },
  'fc-055': { en: 'Instant transfer via Pix', fr: 'Virement instantané par Pix' },
  'fc-056': { en: 'Brazilian bank payment slip (Boleto)', fr: 'Facture bancaire (Boleto)' },
  'fc-057': { en: 'Pay in installments by card', fr: 'Payer en plusieurs fois par carte' },
  'fc-058': { en: 'Interest-free / Pay in full', fr: 'Sans intérêts / Au comptant' },
  'fc-059': { en: 'Bank statement', fr: 'Relevé bancaire' },
  'fc-060': { en: 'Credit card bill', fr: 'Facture de carte bancaire' },
  'fc-061': { en: 'Solo business registration (MEI / CNPJ)', fr: 'Auto-entrepreneur / SIRET (MEI / CNPJ)' },
  'fc-062': { en: 'Income tax', fr: 'Impôt sur le revenu' },
  'fc-063': { en: 'Quote / Budget', fr: 'Devis / Budget' },
  'fc-064': { en: 'Online meeting', fr: 'Réunion en ligne' },
  'fc-065': { en: 'Salary / Income', fr: 'Salaire / Revenu' },
  'fc-066': { en: "Sir / Ma'am (Polite formal)", fr: 'Monsieur / Madame (Formel)' },

  // 6. Verbs & Connectors
  'fc-067': { en: 'To need', fr: 'Avoir besoin de' },
  'fc-068': { en: 'To manage / To succeed in', fr: 'Réussir à / Arriver à' },
  'fc-069': { en: 'To think (opinion) / To find', fr: 'Penser que / Trouver' },
  'fc-070': { en: 'To stay / To be located / To become', fr: 'Rester / Se situer / Devenir' },
  'fc-071': { en: 'Is it possible to... / Can we...', fr: 'Est-ce possible de...' },
  'fc-072': { en: 'Meanwhile', fr: 'Pendant ce temps' },
  'fc-073': { en: 'Despite / In spite of', fr: 'Malgré / Bien que' },
  'fc-074': { en: 'So / Then', fr: 'Donc / Alors' },
  'fc-075': { en: 'Also / Neither', fr: 'Aussi / Non plus' },
  'fc-076': { en: 'Still / Already', fr: 'Encore / Déjà' },
  'fc-077': { en: 'Always / Never', fr: 'Toujours / Jamais' },
  'fc-078': { en: 'Almost', fr: 'Presque' },
  'fc-079': { en: 'To solve / To sort out', fr: 'Résoudre / Régler' },

  // 7. Street Slang
  'fc-080': { en: 'Cool! / Sounds good! / All chill!', fr: "Ça marche ! / C'est nickel !" },
  'fc-081': { en: 'Leave it to me! / Consider it done!', fr: "Laisse-moi faire ! / T'inquiète !" },
  'fc-082': { en: 'Thanks! (Friendly casual)', fr: 'Merci ! (Amical / Familier)' },
  'fc-083': { en: "What's up? / Hey there!", fr: 'Salut ! Quoi de neuf ?' },
  'fc-084': { en: 'How cool! / Awesome!', fr: 'Trop cool ! / Génial !' },
  'fc-085': { en: 'Whoa! / Oh my goodness!', fr: 'Waouh ! / Incroyable !' },
  'fc-086': { en: 'All good / Relaxed / No worries', fr: 'Tranquille / Pas de souci' },
  'fc-087': { en: 'Deep longing / Missing someone', fr: 'Nostalgie / Manque profond' },
  'fc-088': { en: 'Find a creative workaround', fr: 'Se débrouiller / Trouver une solution' },
  'fc-089': { en: "Let's go! / Come on!", fr: 'On y va ! / Allez !' },
  'fc-090': { en: 'Oh no / What a shame', fr: 'Dommage / Quelle peine' },
  'fc-091': { en: "Don't worry / Relax", fr: "Ne t'inquiète pas / Détends-toi" },
  'fc-092': { en: "We're in this together! / Count on me!", fr: 'On est ensemble ! / Tu peux compter sur moi !' },

  // 8. False Friends (FR vs. PT)
  'fc-093': { en: 'To pull (NOT French "pousser"!)', fr: 'Tirer (PAS « pousser » ! Pousser = Empurrar)' },
  'fc-094': { en: 'Weird / Strange (NOT "exquis"!)', fr: 'Bizarre / Étrange (Exquis = Gostoso)' },
  'fc-095': { en: 'Folder / Toothpaste (NOT pasta!)', fr: 'Dossier / Dentifrice (Pâtes = Macarrão)' },
  'fc-096': { en: 'Last name / Family name (NOT nickname!)', fr: 'Nom de famille (Surnom = Apelido)' },
  'fc-097': { en: 'To answer / To serve (NOT "attendre"!)', fr: 'Répondre / Accueillir (Attendre = Esperar)' },
  'fc-098': { en: 'To intend to (NOT "prétendre"!)', fr: "Avoir l'intention de (Prétendre = Fingir)" },
  'fc-099': { en: 'Pork ham (NOT "présumé"!)', fr: 'Jambon de porc (Présumé = Suposto)' },
  'fc-100': { en: 'Bribe! (NOT tip! Tip = Gorjeta)', fr: 'Pot-de-vin ! (Pourboire = Gorjeta)' },
  'fc-101': { en: 'Wide / Broad (NOT long!)', fr: 'Large (Long = Comprido)' },
  'fc-102': { en: 'Armchair / Plane seat (NOT coward!)', fr: 'Fauteuil / Siège (Poltron = Covarde)' },
  'fc-103': { en: 'Embarrassed (NOT pregnant!)', fr: 'Gênée / Embarrassée (Enceinte = Grávida)' },
  'fc-104': { en: 'Delicious / Tasty (use instead of esquisito)', fr: 'Délicieux / Savoureux (au lieu de esquisito)' },
  'fc-105': { en: 'Lipstick (NOT stick / bâton!)', fr: 'Rouge à lèvres (Bâton = Bastão)' },
  'fc-106': { en: 'Chair (NOT picture frame / cadre!)', fr: 'Chaise (Cadre = Quadro)' },
};

export function getCardMeaning(
  card: Pick<FlashcardItem, 'id' | 'meaningEn' | 'meaningFr' | 'darijaLat' | 'frenchBridge'>,
  uiLang: UiLanguage
): string {
  const dict = CARD_MEANINGS[card.id];
  if (uiLang === 'fr') {
    return card.meaningFr || dict?.fr || card.frenchBridge || card.meaningEn || dict?.en || card.darijaLat;
  }
  if (uiLang === 'en') {
    return card.meaningEn || dict?.en || card.meaningFr || dict?.fr || card.darijaLat;
  }
  if (uiLang === 'darija') {
    return card.darijaLat;
  }
  // When UI is Portuguese, still show crisp EN/FR meaning in the EN/FR helper layer
  return card.meaningEn || dict?.en || card.meaningFr || dict?.fr || card.darijaLat;
}

export function getCardEnFrLayer(
  card: Pick<FlashcardItem, 'id' | 'meaningEn' | 'meaningFr' | 'frenchBridge'>,
  uiLang: UiLanguage
): string | null {
  const dict = CARD_MEANINGS[card.id];
  if (uiLang === 'fr') {
    return card.meaningFr || dict?.fr || card.meaningEn || dict?.en || null;
  }
  return card.meaningEn || dict?.en || card.meaningFr || dict?.fr || null;
}

export const PHASE_TRANSLATIONS: Record<
  1 | 2 | 3 | 4,
  Record<UiLanguage, { title: string; subtitle: string }>
> = {
  1: {
    en: {
      title: 'Phase 1: Survival & Foundations',
      subtitle: 'Brazilian sounds, introductions, ser vs. estar, numbers, and markets.',
    },
    fr: {
      title: 'Phase 1 : Survie & Fondations',
      subtitle: 'Sons du Brésil, présentations, ser/estar, chiffres et marchés.',
    },
    darija: {
      title: 'L-Mar7ala 1: L-Asasiyat w s-Sawt',
      subtitle: 'Aswat Brazil, t-ta3arof, ser/estar, l-arqam w s-souq.',
    },
    pt: {
      title: 'Fase 1: Sobrevivência e Fundamentos',
      subtitle: 'Sons do Brasil, apresentações, ser/estar, números e feira.',
    },
  },
  2: {
    en: {
      title: 'Phase 2: Daily Life & Bureaucracy in Brazil',
      subtitle: 'Housing, Uber & directions, SUS health, CPF, Pix, and Polícia Federal.',
    },
    fr: {
      title: 'Phase 2 : Vie Quotidienne & Démarches',
      subtitle: 'Logement, transport, santé SUS, CPF, banque, Pix et Police Fédérale.',
    },
    darija: {
      title: 'L-Mar7ala 2: L-7ayat l-Yawmiya w l-Idara',
      subtitle: 'S-Sokna, Uber, s-se77a f-SUS, CPF, Pix w Polícia Federal.',
    },
    pt: {
      title: 'Fase 2: Vida Diária e Burocracia no Brasil',
      subtitle: 'Moradia, transporte, saúde no SUS/UPA, CPF, banco, Pix e Polícia Federal.',
    },
  },
  3: {
    en: {
      title: 'Phase 3: Storytelling, Grammar & Brazilian Culture',
      subtitle: 'Past tenses, natural future plans, prepositions, MEI work, and Brazil’s 5 regions.',
    },
    fr: {
      title: 'Phase 3 : Récits, Grammaire & Culture Brésilienne',
      subtitle: 'Passé, futur naturel, prépositions, travail MEI et les 5 régions.',
    },
    darija: {
      title: 'L-Mar7ala 3: L-Madi, L-Mostaqbal w T-Taqafa',
      subtitle: 'L-madi, l-mostaqbal, 7orouf j-jerr, l-khedma MEI w jihat Brazil.',
    },
    pt: {
      title: 'Fase 3: Histórias, Gramática e Cultura',
      subtitle: 'Passado perfeito/imperfeito, futuro natural, preposições, MEI e as 5 regiões.',
    },
  },
  4: {
    en: {
      title: 'Phase 4: MEC Exam Mastery',
      subtitle: 'Reading strategies, structured writing, and naturalization oral interview prep.',
    },
    fr: {
      title: "Phase 4 : Maîtrise de l'Examen MEC",
      subtitle: 'Stratégies de lecture, rédaction structurée et préparation à l’entretien oral.',
    },
    darija: {
      title: 'L-Mar7ala 4: Itqan Imti7an MEC',
      subtitle: 'T-Ta7dir l-qira2a, l-kitaba l-monaddama w l-moqabala ch-chafawiya.',
    },
    pt: {
      title: 'Fase 4: Domínio do Exame MEC',
      subtitle: 'Estratégias de leitura oficial, escrita estruturada e entrevista oral.',
    },
  },
};

export const MODULE_SUBTITLES: Record<string, { en: string; fr: string }> = {
  'mod-01': {
    en: 'Brazilian sounds, nasal vowels (-ão) & T/D pronunciation',
    fr: 'Sons brésiliens, voyelles nasales (-ão) et prononciation T/D',
  },
  'mod-02': {
    en: 'Introductions, family & when to use Ser vs. Estar',
    fr: 'Présentations, famille et différence entre Ser et Estar',
  },
  'mod-03': {
    en: 'Numbers, prices, supermarkets & street markets (Feira)',
    fr: 'Chiffres, prix, supermarché et marché local (Feira)',
  },
  'mod-04': {
    en: 'Housing, neighborhood, directions & Uber rides',
    fr: 'Logement, quartier, directions et trajets Uber',
  },
  'mod-05': {
    en: 'Health, pharmacy, SUS/UPA hospitals & symptoms',
    fr: 'Santé, pharmacie, hôpital SUS/UPA et symptômes',
  },
  'mod-06': {
    en: 'Documents, CPF, banking, Pix & Polícia Federal',
    fr: 'Documents, CPF, banque, Pix et Police Fédérale',
  },
  'mod-07': {
    en: 'Talking about the past (Perfeito vs. Imperfeito)',
    fr: 'Parler du passé (Passé simple vs. Imparfait)',
  },
  'mod-08': {
    en: 'Future plans (Ir + infinitive) & essential prepositions',
    fr: 'Projets futurs (Ir + infinitif) et prépositions clés',
  },
  'mod-09': {
    en: 'Work, MEI freelance business & Brazil’s 5 regions',
    fr: 'Travail, statut MEI et les 5 régions du Brésil',
  },
  'mod-10': {
    en: 'MEC reading strategies: notices, WhatsApp & news',
    fr: 'Lecture MEC : avis officiels, WhatsApp et actualités',
  },
  'mod-11': {
    en: 'MEC writing lab: emails, opinions & connectors',
    fr: 'Rédaction MEC : e-mails, opinions et connecteurs',
  },
  'mod-12': {
    en: 'MEC oral interview & naturalization conversation prep',
    fr: 'Entretien oral MEC et questions de naturalisation',
  },
};

export const DICTATION_MEANINGS: Record<string, BilingualMeaning> = {
  'dict-01': { en: 'Good morning, I would like a coffee with milk.', fr: 'Bonjour, je voudrais un café au lait.' },
  'dict-02': { en: 'We have lived in Brazil for two years.', fr: 'Nous habitons au Brésil depuis deux ans.' },
  'dict-03': { en: 'How much is a kilo of bananas today?', fr: "Combien coûte le kilo de bananes aujourd'hui ?" },
  'dict-04': { en: 'Could you stop here at the corner, please?', fr: 'Pouvez-vous vous arrêter ici au coin, SVP ?' },
  'dict-05': { en: 'I have a headache and a fever.', fr: "J'ai mal à la tête et de la fièvre." },
  'dict-06': { en: "I have an appointment at ten o'clock.", fr: "J'ai rendez-vous à dix heures." },
  'dict-07': { en: 'Is any document missing from this folder?', fr: 'Manque-t-il un document dans ce dossier ?' },
  'dict-08': { en: 'What is your Pix key so I can pay?', fr: 'Quelle est votre clé Pix pour payer ?' },
  'dict-09': { en: "At first I didn't speak much Portuguese.", fr: 'Au début, je ne parlais pas beaucoup portugais.' },
  'dict-10': { en: 'We are going to pass the MEC exam.', fr: "Nous allons réussir l'examen du MEC." },
  'dict-11': { en: 'Do you have the generic medicine without a prescription?', fr: 'Avez-vous le générique sans ordonnance ?' },
  'dict-12': { en: 'I would like to know the opening hours.', fr: "Je voudrais connaître les horaires d'ouverture." },
  'dict-13': { en: 'Sorry, could you repeat more slowly, please?', fr: 'Désolé, pouvez-vous répéter plus lentement ?' },
  'dict-14': { en: 'I intend to live in Brazil for many years.', fr: "J'ai l'intention de vivre au Brésil pendant de nombreuses années." },
  'dict-15': { en: 'Service is free on a first-come, first-served basis.', fr: 'Le service est gratuit par ordre d’arrivée.' },
};

export const SPEAKING_MEANINGS: Record<string, { en: string; fr: string; tipEn: string; tipFr: string }> = {
  'spk-01': {
    en: 'Good morning, how are you? I am from Morocco.',
    fr: 'Bonjour, ça va ? Je viens du Maroc.',
    tipEn: 'Pronounce "dia" like "dji-a" and double RR in "Marrocos" like an English "H".',
    tipFr: 'Prononcez « dia » comme « dji-a » et le double RR dans « Marrocos » comme un H aspiré.',
  },
  'spk-02': {
    en: 'I need information about naturalization.',
    fr: "J'ai besoin d'une information sur la naturalisation.",
    tipEn: 'Focus on the nasal "-ão" sound at the end of informação and naturalização.',
    tipFr: 'Appuyez sur le son nasal « -ão » à la fin de informação et naturalização.',
  },
  'spk-03': {
    en: 'In the morning I work and then I go to the market.',
    fr: 'Le matin je travaille puis je vais au marché.',
    tipEn: 'NH sounds like French "gn" (manhã = ma-nyã); LH sounds like "ly" (trabalho = tra-ba-lyo).',
    tipFr: 'NH se prononce « gn » (manhã) et LH se prononce « ly » (trabalho).',
  },
  'spk-04': {
    en: 'Brazil is a very cool and welcoming country.',
    fr: 'Le Brésil est un pays très sympa et accueillant.',
    tipEn: 'Final L in Brazilian Portuguese sounds like "W": Brasil = Bra-zíw, legal = le-gáw.',
    tipFr: 'Le L final au Brésil se prononce « W » : Brasil = Bra-zíw, legal = le-gáw.',
  },
  'spk-05': {
    en: 'Give me half a kilo of tomatoes and a dozen bananas.',
    fr: 'Donnez-moi un demi-kilo de tomates et une douzaine de bananes.',
    tipEn: '"Tomate" ends with a soft "tchi" sound (to-má-tchi).',
    tipFr: '« Tomate » se termine par un doux « tchi » (to-má-tchi).',
  },
  'spk-06': {
    en: 'Go straight ahead and turn left at the pharmacy.',
    fr: 'Allez tout droit et tournez à gauche à la pharmacie.',
    tipEn: 'Initial R in "reto" sounds like a soft "H" (hé-to).',
    tipFr: 'Le R initial de « reto » se prononce comme un H léger (hé-to).',
  },
  'spk-07': {
    en: 'I have had a sore throat since last night.',
    fr: "J'ai mal à la gorge depuis hier soir.",
    tipEn: '"Ontem" has a light nasal ending, and "noite" finishes with "tchi".',
    tipFr: '« Ontem » a une finale nasale légère et « noite » finit par « tchi ».',
  },
  'spk-08': {
    en: 'I brought all the original documents in this folder.',
    fr: "J'ai apporté tous les documents originaux dans ce dossier.",
    tipEn: 'Pronounce "trouxe" like "trôw-si" (here X sounds like S).',
    tipFr: 'Prononcez « trouxe » comme « trôw-si » (le X sonne ici comme un S).',
  },
  'spk-09': {
    en: 'I want to become a citizen because I consider Brazil my home.',
    fr: 'Je veux me naturaliser car je considère le Brésil comme ma maison.',
    tipEn: 'Speak calmly and steadily — this is a strong, natural MEC interview sentence.',
    tipFr: "Parlez calmement et clairement — excellente phrase pour l'entretien MEC.",
  },
  'spk-10': {
    en: 'Sorry, could you repeat more slowly, please?',
    fr: 'Désolé, pouvez-vous répéter plus lentement, SVP ?',
    tipEn: '"Repetir" = he-pe-tchír (initial R = H, and T before I = tchi).',
    tipFr: '« Repetir » = he-pe-tchír (R initial = H, T devant I = tchi).',
  },
};

export const ROLEPLAY_TRANSLATIONS: Record<
  string,
  { titleEn: string; titleFr: string; settingEn: string; settingFr: string }
> = {
  'rp-pf': {
    titleEn: 'Polícia Federal — Resident Card & Naturalization',
    titleFr: 'Police Fédérale — Titre de séjour & Naturalisation',
    settingEn: 'Immigration desk at the Polícia Federal in São Paulo.',
    settingFr: 'Guichet des étrangers à la Police Fédérale de São Paulo.',
  },
  'rp-saude': {
    titleEn: 'UPA Clinic & Pharmacy — Explaining Symptoms',
    titleFr: 'Clinique UPA & Pharmacie — Expliquer ses symptômes',
    settingEn: 'Public urgent care triage (UPA) and neighborhood pharmacy.',
    settingFr: 'Accueil des urgences (UPA) et pharmacie de quartier.',
  },
  'rp-feira': {
    titleEn: 'Street Market (Feira) & Supermarket',
    titleFr: 'Marché de rue (Feira) & Supermarché',
    settingEn: 'Sunday street market buying fresh fruit and paying via Pix.',
    settingFr: 'Marché du dimanche : fruits frais et paiement par Pix.',
  },
  'rp-banco': {
    titleEn: 'Bank Account, Pix & Card Installments',
    titleFr: 'Compte bancaire, Pix & Paiement en plusieurs fois',
    settingEn: 'Opening a fee-free Brazilian bank account and activating Pix.',
    settingFr: "Ouverture d'un compte sans frais et activation de Pix.",
  },
  'rp-mec': {
    titleEn: 'MEC Naturalization Oral Interview',
    titleFr: "Entretien Oral de Naturalisation MEC",
    settingEn: 'Official 1-on-1 conversation with a university MEC examiner.',
    settingFr: 'Entretien individuel officiel avec un examinateur MEC.',
  },
};

export const DAILY_FALSE_FRIEND_NOTES: Record<
  number,
  { meaningEn: string; meaningFr: string; note: Record<UiLanguage, string> }
> = {
  0: {
    meaningEn: 'Pull (NOT Push!)',
    meaningFr: 'Tirer (PAS Pousser !)',
    note: {
      en: 'On Brazilian shop doors: PUXE = Pull · EMPURRE = Push.',
      fr: 'Sur les portes au Brésil : PUXE = Tirer · EMPURRE = Pousser.',
      darija: 'F-l-biban d-Brazil: PUXE = Jerr (جر) · EMPURRE = Dfe3 (دفع).',
      pt: 'Nas portas do Brasil: PUXE = Tirer (جر) · EMPURRE = Pousser (دفع).',
    },
  },
  1: {
    meaningEn: 'Weird / Strange (NOT Exquisite!)',
    meaningFr: 'Bizarre / Étrange (PAS Exquis !)',
    note: {
      en: 'To compliment food ("exquis"), always say GOSTOSO or DELICIOSO.',
      fr: 'Pour complimenter un plat (« exquis »), dites toujours GOSTOSO ou DELICIOSO.',
      darija: 'Bach tchkor l-makla, qoul dima GOSTOSO wla DELICIOSO (machi esquisito!).',
      pt: 'Para elogiar comida (exquis), diga sempre GOSTOSO ou DELICIOSO.',
    },
  },
  2: {
    meaningEn: 'Last name / Surname (NOT Nickname!)',
    meaningFr: 'Nom de famille (PAS Surnom !)',
    note: {
      en: 'On Polícia Federal forms, Sobrenome = Family name. Nickname = Apelido.',
      fr: 'Sur les formulaires de la PF, Sobrenome = Nom de famille. Surnom = Apelido.',
      darija: 'F-wraq Polícia Federal: Sobrenome = L-kenya (الكنية). Surnom = Apelido.',
      pt: 'Nos formulários da Polícia Federal, Sobrenome = Nome de família. Surnom = Apelido.',
    },
  },
  3: {
    meaningEn: 'Folder / Toothpaste (NOT Pasta!)',
    meaningFr: 'Dossier / Dentifrice (PAS Pâtes !)',
    note: {
      en: 'Pasta (food) in Brazilian Portuguese is MACARRÃO. Pasta = folder or toothpaste.',
      fr: 'Les pâtes alimentaires se disent MACARRÃO. Pasta = dossier ou dentifrice.',
      darija: 'Les pâtes b-l-Portugaliya hiya MACARRÃO. Pasta = milaf wraq wla ma3joun s-snan.',
      pt: 'Pâtes em português brasileiro é MACARRÃO. Pasta = dossier ou pasta de dente.',
    },
  },
  4: {
    meaningEn: 'Answer / Assist / See a patient (NOT Wait!)',
    meaningFr: 'Répondre / Accueillir (PAS Attendre !)',
    note: {
      en: 'To wait = ESPERAR. Atender = answer the phone or receive someone at a desk/clinic.',
      fr: 'Attendre = ESPERAR. Atender = répondre au téléphone ou recevoir au guichet.',
      darija: 'Attendre = ESPERAR. Atender = ystaqbel f-l-guichet wla yjaweb f-t-tilifoun.',
      pt: 'Attendre = ESPERAR. Atender = receber no consultório/guichê ou atender ligação.',
    },
  },
  5: {
    meaningEn: 'Bribe! (NOT Tip!)',
    meaningFr: 'Pot-de-vin ! (PAS Pourboire !)',
    note: {
      en: 'Never say "propina" at a restaurant — it means bribe! Always use GORJETA (or 10%).',
      fr: 'Ne dites jamais « propina » au restaurant (pot-de-vin !). Dites GORJETA.',
      darija: 'Ma 3emmrek tqoul "propina" f-restoran — ma3naha rechwa! Qoul GORJETA.',
      pt: 'Nunca diga "propina" em restaurante — significa suborno! Use GORJETA ou 10%.',
    },
  },
};

export const DAILY_STREET_NOTES: Record<
  number,
  { meaningEn: string; meaningFr: string; note: Record<UiLanguage, string> }
> = {
  0: {
    meaningEn: 'Sounds good! / Deal!',
    meaningFr: "Ça marche ! / C'est convenu !",
    note: {
      en: 'The most natural Brazilian way to confirm any plan, favor, or appointment.',
      fr: 'La réponse la plus brésilienne pour confirmer un plan ou un rendez-vous.',
      darija: 'Ahsan tariqa Braziliya bach twafeq 3la chi maw3id wla khedma.',
      pt: 'A resposta mais brasileira para confirmar qualquer plano ou pedido.',
    },
  },
  1: {
    meaningEn: 'Leave it to me! / Consider it done!',
    meaningFr: 'Laisse-moi faire ! / Compte sur moi !',
    note: {
      en: 'Warm expression to reassure someone that you will take care of something.',
      fr: 'Expression chaleureuse pour rassurer quelqu’un que vous vous en occupez.',
      darija: 'Katssta3melha bach t-tammen chi wa7ed belli nta ghadi tkellef.',
      pt: 'Use para tranquilizar alguém dizendo que você vai cuidar daquilo.',
    },
  },
  2: {
    meaningEn: 'Everything is going to work out!',
    meaningFr: 'Tout va bien se passer !',
    note: {
      en: 'Classic optimistic Brazilian phrase used before exams, interviews, and big moves.',
      fr: 'Expression optimiste très utilisée avant un examen ou un entretien.',
      darija: 'Ta3bir motafa2il kayqoulouh l-Braziliyin qbel l-imti7anat w l-moqabalat.',
      pt: 'Expressão otimista muito usada antes de provas, entrevistas e mudanças.',
    },
  },
  3: {
    meaningEn: 'Talk to you soon!',
    meaningFr: 'On se tient au courant !',
    note: {
      en: 'Natural everyday goodbye among friends, neighbors, and coworkers in Brazil.',
      fr: 'Au revoir très naturel entre amis, voisins et collègues au Brésil.',
      darija: 'Wada3 tabi3i bzaf bin s-s7ab w l-jiran f-Brazil.',
      pt: 'Despedida naturalíssima entre amigos, vizinhos e colegas de trabalho.',
    },
  },
  4: {
    meaningEn: "Don't mention it! / My pleasure!",
    meaningFr: 'Je vous en prie ! / De rien !',
    note: {
      en: 'Warmer and more authentic in everyday Brazil than just saying "de nada".',
      fr: 'Plus chaleureux et naturel au Brésil que le simple « de nada ».',
      darija: 'L-Braziliyin kayqoulouha ktar men "de nada" — fiha l-latafa.',
      pt: 'Mais caloroso e natural no dia a dia brasileiro do que só "de nada".',
    },
  },
  5: {
    meaningEn: 'It is totally worth it!',
    meaningFr: 'Ça vaut vraiment le coup !',
    note: {
      en: 'Great phrase for recommending a place, a dish, or a daily study habit.',
      fr: 'Parfait pour recommander un lieu, un plat ou une bonne habitude.',
      darija: 'Zwin bach tnssa7 chi wa7ed b-chi blasa wla makla wla tariqa d-l-qraya.',
      pt: 'Perfeita para recomendar um lugar, um prato ou um hábito de estudo.',
    },
  },
};
