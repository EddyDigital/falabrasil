import type {
  LevelCode,
  LevelEvaluationRecord,
  QuickHelperResult,
  TutorCoachingNote,
  UiLanguage,
} from '../types';
import { INITIAL_FLASHCARDS } from './flashcards';
import { normalizePtText } from '../utils/scoring';

export interface ConverseScenario {
  id: string;
  levelTag: string;
  title: Record<UiLanguage, string>;
  subtitle: Record<UiLanguage, string>;
  personaName: string;
  personaRole: Record<UiLanguage, string>;
  openingPt: string;
  openingPhonetic: string;
  openingTranslation: Record<UiLanguage, string>;
  openingDarijaAr: string;
  openingDarijaLat: string;
  suggestedStarters: string[];
}

export const CONVERSE_SCENARIOS: ConverseScenario[] = [
  {
    id: 'free',
    levelTag: 'A1–B1',
    title: {
      en: 'Free Conversation',
      fr: 'Conversation libre',
      darija: 'Mohadata 7orra',
      pt: 'Conversa Livre',
    },
    subtitle: {
      en: 'Talk about anything in daily Brazilian life',
      fr: 'Parlez de tout sujet du quotidien au Brésil',
      darija: 'Hder 3la ay 7aja f l-hayat l-yawmiya',
      pt: 'Converse sobre qualquer assunto do dia a dia',
    },
    personaName: 'Camila',
    personaRole: {
      en: 'Brazilian Portuguese Coach (São Paulo)',
      fr: 'Coach de portugais brésilien (São Paulo)',
      darija: 'Ostada d-l-portugaliya (São Paulo)',
      pt: 'Professora brasileira (São Paulo)',
    },
    openingPt: 'Oi! Tudo bem? Como está sendo a sua semana aqui no Brasil?',
    openingPhonetic: 'oy! too-doo behng? koh-moo ees-tah sehn-doo ah soo-ah seh-mah-nah ah-kee noo brah-zeew?',
    openingTranslation: {
      en: 'Hi! All good? How is your week going here in Brazil?',
      fr: 'Salut ! Ça va ? Comment se passe ta semaine ici au Brésil ?',
      darija: 'Ahlan! Labas? Kifash dayez s-simana dyalek hna f Brazil?',
      pt: 'Oi! Tudo bem? Como está sendo a sua semana aqui no Brasil?',
    },
    openingDarijaAr: 'أهلاً! لباس؟ كيفاش دايزة السيمانة ديالك هنا ف البرازيل؟',
    openingDarijaLat: 'Ahlan! Labas? Kifash dayza s-simana dyalek hna f Brazil?',
    suggestedStarters: [
      'Oi Camila! Tudo ótimo, minha semana está corrida mas boa.',
      'Tudo bem! Eu estou estudando português todos os dias.',
    ],
  },
  {
    id: 'policia-federal',
    levelTag: 'A2–B1',
    title: {
      en: 'Polícia Federal & Naturalization',
      fr: 'Polícia Federal & Naturalisation',
      darija: 'Polícia Federal & Jinsiya',
      pt: 'Polícia Federal & Naturalização',
    },
    subtitle: {
      en: 'CRNM renewal, protocol, and MEC oral questions',
      fr: 'Renouvellement CRNM, protocole et questions MEC',
      darija: 'Tajdid CRNM, wasl, w as2ila d-jinsiya',
      pt: 'Renovação de CRNM, protocolo e entrevista MEC',
    },
    personaName: 'Agente Marcos',
    personaRole: {
      en: 'Immigration Officer (Polícia Federal)',
      fr: 'Agent d’immigration (Polícia Federal)',
      darija: 'Mowaddaf l-hijra (Polícia Federal)',
      pt: 'Atendente da Polícia Federal',
    },
    openingPt: 'Bom dia! Qual serviço você agendou hoje? Pode me mostrar seu CRNM e passaporte?',
    openingPhonetic: 'bohng jee-ah! kwahw sehr-vee-soo voh-seh ah-zhehn-doh oh-zhee? poh-jee mee mohs-trahr seh-oo seh-eh-hee-eh-nee-eh-mee ee pah-sah-pohr-chee?',
    openingTranslation: {
      en: 'Good morning! Which service did you book today? Can you show me your CRNM and passport?',
      fr: 'Bonjour ! Quel service avez-vous réservé aujourd’hui ? Pouvez-vous me montrer votre CRNM et passeport ?',
      darija: 'Sbah l-khir! Shmen khidma 7jezti lyoum? Tqder twerrini CRNM w l-paspor dyalek?',
      pt: 'Bom dia! Qual serviço você agendou hoje? Pode me mostrar seu CRNM e passaporte?',
    },
    openingDarijaAr: 'صباح الخير! شمن خدمة حجزتي اليوم؟ تقدر توريني CRNM والباسبور ديالك؟',
    openingDarijaLat: 'Sbah l-khir! Shmen khidma 7jezti lyoum? Tqder twerrini CRNM w l-paspor?',
    suggestedStarters: [
      'Bom dia! Eu agendei a renovação do meu CRNM. Aqui estão os documentos.',
      'Bom dia! Eu vim entregar os documentos para a naturalização brasileira.',
    ],
  },
  {
    id: 'neighbors',
    levelTag: 'A1–A2',
    title: {
      en: 'Making Friends & Neighbors',
      fr: 'Amis & Voisins',
      darija: 'S7ab w Jiran',
      pt: 'Amigos e Vizinhos',
    },
    subtitle: {
      en: 'Building chat, café invites, and warm Brazilian small talk',
      fr: 'Discussion d’immeuble, café et papotage brésilien',
      darija: 'Hdra m3a j-jiran, qahwa, w ta3arof',
      pt: 'Papo no prédio, convite para café e amizades',
    },
    personaName: 'Juliana',
    personaRole: {
      en: 'Friendly Neighbor in your building',
      fr: 'Voisine sympa dans votre immeuble',
      darija: 'Jara drifa f l-3imara dyalek',
      pt: 'Vizinha simpática do prédio',
    },
    openingPt: 'Oi vizinho! Que legal te encontrar no elevador. Faz quanto tempo que você mora aqui?',
    openingPhonetic: 'oy vee-zee-nyoo! kee leh-gahw chee ehn-kohn-trahr noo eh-leh-vah-dohr. fahs kwahn-too tehm-poo kee voh-seh moh-rah ah-kee?',
    openingTranslation: {
      en: 'Hi neighbor! So nice running into you in the elevator. How long have you been living here?',
      fr: 'Salut voisin ! Trop sympa de te croiser dans l’ascenseur. Ça fait combien de temps que tu habites ici ?',
      darija: 'Ahlan jari! Zwin tlaqit bik f l-ascenseur. Sh7al hadi w nta saken hna?',
      pt: 'Oi vizinho! Que legal te encontrar no elevador. Faz quanto tempo que você mora aqui?',
    },
    openingDarijaAr: 'أهلاً جاري! زوين تلاقيت بيك ف السانسور. شحال هادي ونتا ساكن هنا؟',
    openingDarijaLat: 'Ahlan jari! Zwin tlaqit bik f s-sansor. Sh7al hadi w nta saken hna?',
    suggestedStarters: [
      'Oi Juliana! Faz um ano que eu moro aqui. Eu vim do Marrocos!',
      'Tudo bem? Eu moro aqui há dois anos e gosto muito do bairro.',
    ],
  },
  {
    id: 'health',
    levelTag: 'A2',
    title: {
      en: 'Doctor & Pharmacy',
      fr: 'Médecin & Pharmacie',
      darija: 'Tbib & Farmasi',
      pt: 'Médico e Farmácia',
    },
    subtitle: {
      en: 'Describing symptoms, SUS clinic, and prescriptions',
      fr: 'Décrire des symptômes, SUS et ordonnances',
      darija: 'Wasf l-mard, l-mostawsaf, w d-dwa',
      pt: 'Sintomas, posto de saúde e receitas',
    },
    personaName: 'Dra. Beatriz',
    personaRole: {
      en: 'Clinic Doctor (Posto de Saúde / SUS)',
      fr: 'Médecin au centre de santé (SUS)',
      darija: 'Tbiba f l-markaz s-si7i (SUS)',
      pt: 'Médica do Posto de Saúde',
    },
    openingPt: 'Olá, pode entrar e sentar. O que você está sentindo hoje? Começou quando?',
    openingPhonetic: 'oh-lah, poh-jee ehn-trahr ee sehn-tahr. oo kee voh-seh ees-tah sehn-cheen-doo oh-zhee? koh-meh-soh kwahn-doo?',
    openingTranslation: {
      en: 'Hello, come in and have a seat. What are you feeling today? When did it start?',
      fr: 'Bonjour, entrez et asseyez-vous. Qu’est-ce que vous ressentez aujourd’hui ? Quand cela a-t-il commencé ?',
      darija: 'Salam, dkhol w gles. Bash kat7ess lyoum? Imta bda hadshi?',
      pt: 'Olá, pode entrar e sentar. O que você está sentindo hoje? Começou quando?',
    },
    openingDarijaAr: 'سلام، دخل وجلس. باش كتحس اليوم؟ إمتى بدا هادشي؟',
    openingDarijaLat: 'Salam, dkhol w gles. Bash kat7ess lyoum? Imta bda hadshi?',
    suggestedStarters: [
      'Oi doutora! Eu estou com dor de cabeça e febre desde ontem.',
      'Bom dia! Estou com dor de garganta e tosse faz três dias.',
    ],
  },
  {
    id: 'daily-services',
    levelTag: 'A1–A2',
    title: {
      en: 'Supermarket, Restaurant & Services',
      fr: 'Supermarché, Resto & Services',
      darija: 'Soq, Resto & Khadamat',
      pt: 'Mercado, Restaurante e Serviços',
    },
    subtitle: {
      en: 'Ordering food, Pix, CPF na nota, and delivery',
      fr: 'Commander, Pix, CPF na nota et livraison',
      darija: 'T-talab, Pix, CPF na nota, w l-livraison',
      pt: 'Pedidos, Pix, CPF na nota e entregas',
    },
    personaName: 'Rafael',
    personaRole: {
      en: 'Café & Padaria Attendant',
      fr: 'Serveur de boulangerie / café',
      darija: 'Mol l-qahwa w l-makhbaza',
      pt: 'Atendente da Padaria',
    },
    openingPt: 'Opa, boa tarde! Seja bem-vindo! O que você vai pedir hoje? Vai comer aqui ou levar?',
    openingPhonetic: 'oh-pah, boh-ah tahr-jee! seh-zhah behng-veen-doo! oo kee voh-seh vai peh-jeer oh-zhee? vai koh-mehr ah-kee oh leh-vahr?',
    openingTranslation: {
      en: 'Hey, good afternoon! Welcome! What are you ordering today? For here or to go?',
      fr: 'Bonjour ! Bienvenue ! Qu’est-ce que vous allez commander aujourd’hui ? Sur place ou à emporter ?',
      darija: 'Masa l-khir! Merhba bik! Shno ghadi ttleb lyoum? Hna wla tddih m3ak?',
      pt: 'Opa, boa tarde! Seja bem-vindo! O que você vai pedir hoje? Vai comer aqui ou levar?',
    },
    openingDarijaAr: 'مساء الخير! مرحبا بيك! شنو غادي تطلب اليوم؟ هنا ولا تديه معاك؟',
    openingDarijaLat: 'Masa l-khir! Merhba bik! Shno ghadi ttleb lyoum? Hna wla tddih m3ak?',
    suggestedStarters: [
      'Boa tarde! Eu quero dois pães de queijo e um café com leite, para comer aqui.',
      'Oi! Vocês aceitam Pix? Quero um suco de laranja natural sem açúcar.',
    ],
  },
  {
    id: 'business-banking',
    levelTag: 'A2–B1',
    title: {
      en: 'Business, Banking & Work',
      fr: 'Affaires, Banque & Travail',
      darija: 'Banka, Khedma & Tijara',
      pt: 'Negócios, Banco e Trabalho',
    },
    subtitle: {
      en: 'Opening accounts, MEI/CNPJ, invoices, and job chats',
      fr: 'Comptes bancaires, MEI/CNPJ, factures et emploi',
      darija: 'Fti7 7sab banki, MEI/CNPJ, w l-khedma',
      pt: 'Conta bancária, MEI/CNPJ, boletos e trabalho',
    },
    personaName: 'Fernanda',
    personaRole: {
      en: 'Bank Manager & Business Advisor',
      fr: 'Conseillère bancaire & affaires',
      darija: 'Modira f l-banka',
      pt: 'Gerente de Conta Bancária',
    },
    openingPt: 'Olá, boa tarde! Como posso ajudar você hoje? Quer abrir conta, resolver um boleto ou falar sobre MEI?',
    openingPhonetic: 'oh-lah, boh-ah tahr-jee! koh-moo poh-soo ah-zhoo-dahr voh-seh oh-zhee? kehr ah-breer kohn-tah, heh-zohw-vehr oong boh-leh-too oh fah-lahr soh-bree meh-ee?',
    openingTranslation: {
      en: 'Hello, good afternoon! How can I help you today? Want to open an account, pay a bill, or talk about MEI?',
      fr: 'Bonjour ! Comment puis-je vous aider aujourd’hui ? Ouvrir un compte, régler une facture ou parler du statut MEI ?',
      darija: 'Salam, masa l-khir! Kifash nqder n3awnek lyoum? Bghiti tfte7 7sab, tkhlles fatura, wla thder 3la MEI?',
      pt: 'Olá, boa tarde! Como posso ajudar você hoje? Quer abrir conta, resolver um boleto ou falar sobre MEI?',
    },
    openingDarijaAr: 'سلام، مساء الخير! كيفاش نقدر نعاونك اليوم؟ بغيتي تفتح حساب، تخلص فاتورة، ولا تهضر على MEI؟',
    openingDarijaLat: 'Salam, masa l-khir! Kifash nqder n3awnek lyoum? Bghiti tfte7 7sab, tkhlles boleto, wla thder 3la MEI?',
    suggestedStarters: [
      'Boa tarde! Eu preciso abrir uma conta bancária com meu CPF e CRNM.',
      'Olá! Quero saber como funciona para abrir um MEI aqui no Brasil.',
    ],
  },
];

export interface GuidedLevelQuestion {
  id: string;
  targetLevel: 'A1' | 'A1+' | 'A2' | 'A2+' | 'B1';
  promptPt: string;
  phonetic: string;
  translation: Record<UiLanguage, string>;
  darijaAr: string;
  darijaLat: string;
  hint: Record<UiLanguage, string>;
}

export const GUIDED_LEVEL_QUESTIONS: GuidedLevelQuestion[] = [
  {
    id: 'gq-1',
    targetLevel: 'A1',
    promptPt: 'Olá! Pode se apresentar? Qual é o seu nome, de onde você veio e onde mora hoje no Brasil?',
    phonetic: 'oh-lah! poh-jee see ah-preh-zehn-tahr? kwahw eh oo seh-oo noh-mee, jee ohn-jee voh-seh veh-yoo ee ohn-jee moh-rah oh-zhee noo brah-zeew?',
    translation: {
      en: 'Hello! Can you introduce yourself? What is your name, where did you come from, and where do you live in Brazil today?',
      fr: 'Bonjour ! Pouvez-vous vous présenter ? Quel est votre nom, d’où venez-vous et où habitez-vous au Brésil ?',
      darija: 'Salam! Tqder t3erref b-rasek? Shno smiytek, mn ayn jiti, w fin saken lyoum f Brazil?',
      pt: 'Olá! Pode se apresentar? Qual é o seu nome, de onde você veio e onde mora hoje no Brasil?',
    },
    darijaAr: 'سلام! تقدر تعرف براسك؟ شنو سميتك، منين جيتي، وفين ساكن اليوم ف البرازيل؟',
    darijaLat: 'Salam! Tqder t3erref b-rasek? Shno smiytek, mnin jiti, w fin saken f Brazil?',
    hint: {
      en: 'Try 2–3 sentences using "Meu nome é...", "Eu sou do Marrocos...", "Eu moro em...".',
      fr: 'Essayez 2–3 phrases avec « Meu nome é... », « Eu sou do Marrocos... », « Eu moro em... ».',
      darija: 'Kteb 2 wla 3 jomal b "Meu nome é...", "Eu sou do Marrocos...", "Eu moro em...".',
      pt: 'Tente 2–3 frases usando "Meu nome é...", "Eu sou do Marrocos...", "Eu moro em...".',
    },
  },
  {
    id: 'gq-2',
    targetLevel: 'A1+',
    promptPt: 'Como é um dia normal na sua rotina? O que você faz de manhã, à tarde e à noite?',
    phonetic: 'koh-moo eh oong jee-ah nohr-mahw nah soo-ah hoh-chee-nah? oo kee voh-seh fahs jee mah-nyahng, ah tahr-jee ee ah noy-chee?',
    translation: {
      en: 'What is a normal day in your routine like? What do you do in the morning, afternoon, and evening?',
      fr: 'À quoi ressemble une journée normale dans votre routine ? Que faites-vous le matin, l’après-midi et le soir ?',
      darija: 'Kifash kayduz nhar 3adi f rotin dyalek? Shno katdir f s-sbah, l-3shiya, w l-lil?',
      pt: 'Como é um dia normal na sua rotina? O que você faz de manhã, à tarde e à noite?',
    },
    darijaAr: 'كيفاش كيدوز نهار عادي ف الروتين ديالك؟ شنو كدير ف الصباح والعشية والليل؟',
    darijaLat: 'Kifash kayduz nhar 3adi? Shno katdir f s-sbah, l-3shiya, w l-lil?',
    hint: {
      en: 'Use everyday verbs like acordar, trabalhar, cozinhar, estudar, descansar.',
      fr: 'Utilisez des verbes du quotidien : acordar, trabalhar, cozinhar, estudar.',
      darija: 'Sta3mel af3al yawmiya bhal trabalhar, estudar, comer, dormir.',
      pt: 'Use verbos do cotidiano como acordar, trabalhar, cozinhar e estudar.',
    },
  },
  {
    id: 'gq-3',
    targetLevel: 'A2',
    promptPt: 'Conte o que você fez no último fim de semana aqui no Brasil. Você foi a algum lugar especial?',
    phonetic: 'kohn-chee oo kee voh-seh fehs noo oow-chee-moo feeng jee seh-mah-nah ah-kee noo brah-zeew.',
    translation: {
      en: 'Tell me what you did last weekend here in Brazil. Did you go somewhere special?',
      fr: 'Racontez ce que vous avez fait le week-end dernier au Brésil. Êtes-vous allé quelque part ?',
      darija: '3awed liya shno derti l-weekend li fat hna f Brazil. Wash mshiti l-shi blasa?',
      pt: 'Conte o que você fez no último fim de semana aqui no Brasil. Você foi a algum lugar especial?',
    },
    darijaAr: 'عاود ليا شنو درتي الويكاند اللي فات هنا ف البرازيل. واش مشيتي لشي بلاصة؟',
    darijaLat: '3awed liya shno derti l-weekend li fat f Brazil. Wash mshiti l-shi blasa?',
    hint: {
      en: 'Use Simple Past verbs: eu fui, eu fiz, a gente comeu, eu comprei, eu encontrei.',
      fr: 'Utilisez le passé simple : eu fui, eu fiz, a gente comeu, eu comprei.',
      darija: 'Sta3mel l-madi: eu fui, eu fiz, a gente comeu, eu comprei.',
      pt: 'Use verbos no passado: eu fui, eu fiz, a gente comeu, eu comprei.',
    },
  },
  {
    id: 'gq-4',
    targetLevel: 'A2+',
    promptPt: 'Imagine que você está na farmácia ou no posto de saúde com febre e dor de cabeça. O que você diria para pedir ajuda?',
    phonetic: 'ee-mah-zhee-nee kee voh-seh ees-tah nah fahr-mah-see-ah oh noo pohs-too jee sah-oo-jee kohng feh-bree ee dohr jee kah-beh-sah.',
    translation: {
      en: 'Imagine you are at a pharmacy or clinic with a fever and headache. What would you say to ask for help?',
      fr: 'Imaginez que vous êtes à la pharmacie ou au dispensaire avec fièvre et mal de tête. Que diriez-vous ?',
      darija: 'Tkhayel rasek f l-farmasi wla l-mostawsaf bik skhana w wja3 r-ras. Shno ghadi tqul bash ttleb l-mosa3ada?',
      pt: 'Imagine que você está na farmácia ou no posto de saúde com febre e dor de cabeça. O que você diria para pedir ajuda?',
    },
    darijaAr: 'تخيل راسك ف الفارماسي ولا المستوصف بيك السخانة ووجع الراس. شنو غادي تقول باش تطلب المساعدة؟',
    darijaLat: 'Tkhayel rasek f farmasi bik skhana w wja3 ras. Shno ghadi tqul?',
    hint: {
      en: 'Be polite: "Por favor", "Eu estou com...", "Preciso de...", "Você pode me ajudar?".',
      fr: 'Soyez poli : « Por favor », « Eu estou com... », « Preciso de... ».',
      darija: 'Hder b-adab: "Por favor", "Eu estou com...", "Preciso de...".',
      pt: 'Use expressões educadas: "Por favor", "Estou com...", "Preciso de...".',
    },
  },
  {
    id: 'gq-5',
    targetLevel: 'B1',
    promptPt: 'Por que você quer conseguir a naturalização brasileira e quais são seus planos no Brasil para os próximos anos?',
    phonetic: 'pohr kee voh-seh kehr kohn-seh-geer ah nah-too-rah-lee-zah-sahwng brah-zee-leh-rah ee kwais sahwng seh-oos plah-noos?',
    translation: {
      en: 'Why do you want Brazilian naturalization, and what are your plans in Brazil for the coming years?',
      fr: 'Pourquoi souhaitez-vous obtenir la naturalisation brésilienne et quels sont vos projets au Brésil ?',
      darija: '3lash bghiti takhod l-jinsiya l-brazilia w shno homa l-mashari3 dyalek f Brazil f s-snin li jayin?',
      pt: 'Por que você quer conseguir a naturalização brasileira e quais são seus planos no Brasil para os próximos anos?',
    },
    darijaAr: 'علاش بغيتي تاخد الجنسية البرازيلية وشنو هما المشاريع ديالك ف البرازيل ف السنين اللي جايين؟',
    darijaLat: '3lash bghiti l-jinsiya l-brazilia w shno mashari3ek f Brazil?',
    hint: {
      en: 'Connect ideas using "porque", "além disso", "eu pretendo", "eu vou...".',
      fr: 'Reliez vos idées avec « porque », « além disso », « eu pretendo », « eu vou... ».',
      darija: 'Rbet l-afkar b "porque", "além disso", "eu quero", "eu vou...".',
      pt: 'Conecte suas ideias usando "porque", "além disso", "pretendo" e "vou...".',
    },
  },
];

interface CoachingRule {
  pattern: RegExp;
  naturalPt: string;
  explanation: Record<UiLanguage, string>;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  moduleId: string;
}

const BRAZILIAN_COACHING_RULES: CoachingRule[] = [
  {
    pattern: /\beu\s+foi\b/i,
    naturalPt: 'Eu fui...',
    explanation: {
      en: 'In Brazilian Portuguese, past tense for "eu" with ir/ser is "eu fui" ("foi" is for você/ele/ela/a gente).',
      fr: 'Au passé pour « eu » avec ir/ser, on dit « eu fui » (« foi » s’utilise pour você/ele/ela/a gente).',
      darija: 'F l-madi m3a "eu" kangulo "eu fui" (mashi "foi", hit "foi" dyal você/a gente).',
      pt: 'No passado com "eu", usamos "eu fui" ("foi" é usado com você/ele/ela/a gente).',
    },
    phonetic: 'eh-oo fwee',
    darijaAr: 'أنا مشيت / أنا كنت',
    darijaLat: 'Ana mshit / Ana kont',
    moduleId: 'mod-03',
  },
  {
    pattern: /\ba\s+gente\s+vamos\b/i,
    naturalPt: 'A gente vai...',
    explanation: {
      en: '"A gente" means "we", but always uses singular verb conjugation: "a gente vai" (never "a gente vamos").',
      fr: '« A gente » signifie « nous », mais prend toujours la 3e personne du singulier : « a gente vai ».',
      darija: '"A gente" kat3ni "7na", walakin dima katmshi m3a l-mofrad: "a gente vai".',
      pt: '"A gente" significa "nós", mas conjuga sempre no singular: "a gente vai".',
    },
    phonetic: 'ah zhehn-chee vai',
    darijaAr: 'حنا غادي نمشيو',
    darijaLat: '7na ghadi nmshiw',
    moduleId: 'mod-02',
  },
  {
    pattern: /\beu\s+sou\s+\d+\s+anos\b/i,
    naturalPt: 'Eu tenho [idade] anos.',
    explanation: {
      en: 'Just like French ("j’ai 30 ans"), Portuguese uses "ter" for age: "Eu tenho 30 anos", not "sou".',
      fr: 'Comme en français (« j’ai 30 ans »), on utilise « ter » pour l’âge : « Eu tenho 30 anos ».',
      darija: 'Bhal l-français, l-3mer kansta3mlo fih "ter": "Eu tenho 30 anos", mashi "sou".',
      pt: 'Para falar idade em português usamos o verbo "ter": "Eu tenho ... anos".',
    },
    phonetic: 'eh-oo teh-nyoo ... ah-noos',
    darijaAr: 'عندي ... عام',
    darijaLat: '3endi ... 3am',
    moduleId: 'mod-02',
  },
  {
    pattern: /\besquisito\b/i,
    naturalPt: 'gostoso / delicioso (careful: "esquisito" means weird!)',
    explanation: {
      en: 'False Friend with French "exquis"! In Brazil, "esquisito" means weird/strange — use "gostoso" or "delicioso" for tasty.',
      fr: 'Faux-ami avec « exquis » ! Au Brésil, « esquisito » veut dire bizarre — utilisez « gostoso » ou « delicioso ».',
      darija: 'Rdd l-bal! "Esquisito" f Brazil kat3ni "gharib" mashi "bnin"! L-makla l-bnina hiya "gostoso".',
      pt: 'Falso cognato com o francês "exquis"! No Brasil, "esquisito" significa estranho — use "gostoso".',
    },
    phonetic: 'gohs-toh-zoo',
    darijaAr: 'بنين / لذيذ',
    darijaLat: 'Bnin / ldid',
    moduleId: 'mod-04',
  },
  {
    pattern: /\b(puxa|puxar)\b.*porta|\bporta.*\b(puxa|puxar)\b/i,
    naturalPt: 'Empurrar = Push / Puxar = Pull',
    explanation: {
      en: 'Classic False Friend: "puxar" means PULL (not French "pousser"). To push, say "empurrar".',
      fr: 'Faux-ami classique : « puxar » veut dire TIRER (pas « pousser »). Pour pousser, dites « empurrar ».',
      darija: 'Rdd l-bal: "puxar" hiya jerr (tirer), w "empurrar" hiya dfe3 (pousser)!',
      pt: 'Falso cognato clássico: "puxar" é trazer para si (tirer), e "empurrar" é pousser.',
    },
    phonetic: 'ehm-poo-hahr / poo-shahr',
    darijaAr: 'دفع / جر',
    darijaLat: 'Dfe3 / jerr',
    moduleId: 'mod-04',
  },
  {
    pattern: /\beu\s+fazo\b/i,
    naturalPt: 'Eu faço...',
    explanation: {
      en: '"Fazer" is irregular in the first person: say "eu faço" (not "eu fazo").',
      fr: '« Fazer » est irrégulier à la 1re personne : dites « eu faço ».',
      darija: 'L-fi3l "fazer" m3a "eu" kaywlli "eu faço" (mashi fazo).',
      pt: 'O verbo "fazer" na primeira pessoa é "eu faço".',
    },
    phonetic: 'eh-oo fah-soo',
    darijaAr: 'أنا كندير',
    darijaLat: 'Ana kandir',
    moduleId: 'mod-02',
  },
  {
    pattern: /\beu\s+sabo\b/i,
    naturalPt: 'Eu sei...',
    explanation: {
      en: '"Saber" in the first person is "eu sei" (not "eu sabo").',
      fr: '« Saber » à la 1re personne se dit « eu sei ».',
      darija: 'L-fi3l "saber" m3a "eu" howa "eu sei".',
      pt: 'A primeira pessoa de "saber" é "eu sei".',
    },
    phonetic: 'eh-oo say',
    darijaAr: 'أنا كنعرف',
    darijaLat: 'Ana kan3ref',
    moduleId: 'mod-02',
  },
  {
    pattern: /\beu\s+gosto\s+(?!de\b|do\b|da\b|dos\b|das\b|muito\s+de\b|muito\s+do\b|muito\s+da\b)[a-zà-ú]+/i,
    naturalPt: 'Eu gosto de... / Eu gosto do/da...',
    explanation: {
      en: 'In Portuguese, "gostar" almost always takes "de" (or do/da): "Eu gosto de café / do Brasil".',
      fr: 'En portugais, « gostar » est presque toujours suivi de « de » (ou do/da) : « Eu gosto de café ».',
      darija: '"Gostar" dima katbghi "de" (wla do/da) moraha: "Eu gosto do Brasil".',
      pt: 'O verbo "gostar" pede a preposição "de" (do/da): "Eu gosto de café / do Brasil".',
    },
    phonetic: 'eh-oo gohs-too jee',
    darijaAr: 'كيعجبني ...',
    darijaLat: 'Kay3jebni ...',
    moduleId: 'mod-02',
  },
  {
    pattern: /\btu\s+(vais|estás|tens|falas|és)\b/i,
    naturalPt: 'Você vai / está / tem / fala / é...',
    explanation: {
      en: 'In everyday Brazil, "você" is much more natural and universal than textbook "tu".',
      fr: 'Au Brésil au quotidien, « você » est beaucoup plus naturel que le « tu » scolaire.',
      darija: 'F Brazil l-yawmiya, "você" tabi3iya kter mn "tu".',
      pt: 'No dia a dia do Brasil, usar "você" soa muito mais natural.',
    },
    phonetic: 'voh-seh vai / ees-tah',
    darijaAr: 'نتا / نتي ...',
    darijaLat: 'Nta / Nti ...',
    moduleId: 'mod-02',
  },
];

export function coachPortugueseTextOffline(
  userText: string,
  uiLang: UiLanguage
): TutorCoachingNote {
  const trimmed = userText.trim();
  for (const rule of BRAZILIAN_COACHING_RULES) {
    if (rule.pattern.test(trimmed)) {
      return {
        isNatural: false,
        naturalPt: rule.naturalPt,
        explanation: rule.explanation[uiLang],
        phonetic: rule.phonetic,
        darijaAr: rule.darijaAr,
        darijaLat: rule.darijaLat,
      };
    }
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount <= 2 && !/^(oi|olá|ola|tudo bem|obrigado|obrigada|sim|não|nao|bom dia|boa tarde|boa noite)/i.test(trimmed)) {
    return {
      isNatural: false,
      naturalPt: `${trimmed} — por favor / tudo bem!`,
      explanation: {
        en: 'Good start! Try expanding into a full sentence with a verb (e.g., "Eu quero...", "Eu preciso...", "Eu moro...") to sound more fluent in Brazil.',
        fr: 'Bon début ! Essayez une phrase complète avec un verbe (« Eu quero... », « Eu preciso... ») pour paraître plus fluide.',
        darija: 'Bidaya mzyana! Hawel tkteb jomla kamla b fi3l (bhal "Eu quero...", "Eu preciso...") bash tban taleq kter.',
        pt: 'Bom começo! Tente montar uma frase completa com verbo ("Eu quero...", "Eu preciso...") para soar mais fluente.',
      }[uiLang],
      phonetic: trimmed,
    };
  }

  return {
    isNatural: true,
    naturalPt: trimmed,
    explanation: {
      en: 'Natural and clear in everyday Brazilian Portuguese!',
      fr: 'Naturel et clair en portugais brésilien courant !',
      darija: 'Tabi3iya w wad7a b-l-portugaliya d-Brazil!',
      pt: 'Natural e bem claro no português do Brasil!',
    }[uiLang],
  };
}

export interface OfflineTutorTurnResult {
  replyPt: string;
  replyPhonetic: string;
  replyTranslation: string;
  replyDarijaAr: string;
  replyDarijaLat: string;
  coaching: TutorCoachingNote;
  source: 'ai' | 'offline';
}

const OFFLINE_REPLIES_BY_SCENARIO: Record<
  string,
  Array<{
    pt: string;
    phonetic: string;
    en: string;
    fr: string;
    darijaAr: string;
    darijaLat: string;
  }>
> = {
  free: [
    {
      pt: 'Que legal! E o que você mais gosta de fazer aqui no Brasil nos fins de semana?',
      phonetic: 'kee leh-gahw! ee oo kee voh-seh mais gohs-tah jee fah-zehr ah-kee noo brah-zeew noos feengs jee seh-mah-nah?',
      en: 'How cool! And what do you like doing most here in Brazil on weekends?',
      fr: 'Trop bien ! Et qu’aimes-tu faire le plus ici au Brésil le week-end ?',
      darijaAr: 'زوين بزاف! وشنو كيعجبك دير أكثر هنا ف البرازيل ف الويكاند؟',
      darijaLat: 'Zwin bzaf! W shno kay3jebek dir kter hna f Brazil f l-weekend?',
    },
    {
      pt: 'Muito bom! Você já experimentou alguma comida brasileira diferente esta semana?',
      phonetic: 'mween-too bohng! voh-seh zhah ees-peh-ree-mehn-toh ahw-goo-mah koh-mee-dah brah-zee-leh-rah?',
      en: 'Very nice! Have you tried any different Brazilian food this week?',
      fr: 'Très bien ! As-tu goûté un plat brésilien différent cette semaine ?',
      darijaAr: 'مزيان بزاف! واش جربتي شي ماكلة برازيلية جديدة هاد السيمانة؟',
      darijaLat: 'Mzyan bzaf! Wash jerrbti shi makla brazilia jdida had s-simana?',
    },
    {
      pt: 'Adorei saber disso! Como está sendo praticar português com as pessoas no seu bairro?',
      phonetic: 'ah-doh-ray sah-behr jee-soo! koh-moo ees-tah sehn-doo prah-chee-kahr pohr-too-gehs?',
      en: 'Loved hearing that! How has it been practicing Portuguese with people in your neighborhood?',
      fr: 'J’adore ! Comment ça se passe pour pratiquer le portugais avec les gens de ton quartier ?',
      darijaAr: 'عجبني هادشي! كيفاش دايرة ممارسة البرتغالية مع الناس ف الحي ديالك؟',
      darijaLat: '3jebni hadshi! Kifash dayra l-momarasa d-l-portugaliya m3a n-nas f l-7ay dyalek?',
    },
    {
      pt: 'Você está indo muito bem! Se quiser, já podemos avaliar o seu nível de português agora.',
      phonetic: 'voh-seh ees-tah een-doo mween-too behng! see kee-zehr, zhah poh-deh-moos ah-vah-lee-ahr oo seh-oo nee-vehw.',
      en: 'You are doing great! If you want, we can already evaluate your Portuguese level now.',
      fr: 'Tu te débrouilles super bien ! Si tu veux, on peut déjà évaluer ton niveau de portugais.',
      darijaAr: 'غادي مزيان بزاف! إلا بغيتي، نقدرو نقيمو المستوى ديالك دابا.',
      darijaLat: 'Ghadi mzyan bzaf! Ila bghiti, nqdro nqiyymo mostawak daba.',
    },
  ],
  'policia-federal': [
    {
      pt: 'Perfeito, obrigado. Você trouxe também o comprovante de residência atualizado e o protocolo?',
      phonetic: 'pehr-fay-too, oh-bree-gah-doo. voh-seh troh-see tahm-behng oo kohm-proh-vahn-chee jee heh-zee-dehn-see-ah?',
      en: 'Perfect, thank you. Did you also bring your updated proof of address and the protocol?',
      fr: 'Parfait, merci. Avez-vous aussi apporté le justificatif de domicile à jour et le protocole ?',
      darijaAr: 'مزيان، شكراً. واش جبتي حتى شهادة السكنى الجديدة والوصل؟',
      darijaLat: 'Mzyan, shokran. Wash jebti 7tta shahadat s-sokna l-jdida w l-wasl?',
    },
    {
      pt: 'Ótimo. Há quanto tempo você mora no Brasil e em qual cidade você trabalha atualmente?',
      phonetic: 'oh-chee-moo. ah kwahn-too tehm-poo voh-seh moh-rah noo brah-zeew ee ehng kwahw see-dah-jee voh-seh trah-bah-lyah?',
      en: 'Great. How long have you lived in Brazil and in which city do you currently work?',
      fr: 'Très bien. Depuis combien de temps habitez-vous au Brésil et dans quelle ville travaillez-vous ?',
      darijaAr: 'ممتاز. شحال هادي ونتا ساكن ف البرازيل وف أي مدينة خدام دابا؟',
      darijaLat: 'Momtaz. Sh7al hadi w nta saken f Brazil w f ay mdina khddam daba?',
    },
    {
      pt: 'Tudo certinho no sistema! Você tem alguma dúvida sobre os prazos do processo de naturalização?',
      phonetic: 'too-doo sehr-chee-nyoo noo sees-teh-mah! voh-seh tehng ahw-goo-mah doo-vee-dah?',
      en: 'Everything looks good in the system! Do you have any questions about the naturalization timeline?',
      fr: 'Tout est en ordre dans le système ! Avez-vous des questions sur les délais de naturalisation ?',
      darijaAr: 'كلشي مزيان ف السيستيم! واش عندك شي سؤال على المدة ديال الجنسية؟',
      darijaLat: 'Kolshi mzyan f s-system! Wash 3endek shi so2al 3la l-modda d-l-jinsiya?',
    },
    {
      pt: 'Excelente! Seu atendimento foi registrado. Pode acompanhar pelo portal da Polícia Federal.',
      phonetic: 'eh-seh-lehn-chee! seh-oo ah-tehn-jee-mehn-too foy heh-zhees-trah-doo.',
      en: 'Excellent! Your appointment has been recorded. You can track it on the Federal Police portal.',
      fr: 'Excellent ! Votre dossier est enregistré. Vous pouvez le suivre sur le portail de la Police Fédérale.',
      darijaAr: 'ممتاز! الطلب ديالك تسجل. تقدر تبعو ف الموقع ديال البوليس الفيدرالي.',
      darijaLat: 'Momtaz! T-talab dyalek tsjjel. Tqder ttb3o f l-mawqi3 d-Polícia Federal.',
    },
  ],
  neighbors: [
    {
      pt: 'Que demais! Eu sempre quis conhecer o Marrocos! Você está gostando daqui do prédio?',
      phonetic: 'kee jee-mais! eh-oo sehm-pree kees koh-nyeh-sehr oo mah-hoh-koos! voh-seh ees-tah gohs-tahn-doo dah-kee?',
      en: 'How awesome! I have always wanted to visit Morocco! Are you liking our building?',
      fr: 'Génial ! J’ai toujours voulu visiter le Maroc ! Tu te plais dans l’immeuble ?',
      darijaAr: 'واعر! ديما بغيت نزور المغرب! واش عاجباك العمارة هنا؟',
      darijaLat: 'Wa3er! Dima bghit nzur l-Maghrib! Wash 3ajbak l-3imara hna?',
    },
    {
      pt: 'Fico feliz! Se precisar de qualquer dica de padaria, feira ou mercado por aqui, pode me chamar!',
      phonetic: 'fee-koo feh-lees! see preh-see-zahr jee kwahw-kehr jee-kah, poh-jee mee shah-mahr!',
      en: 'I am glad! If you ever need any tips for bakeries, markets, or shops around here, just ask me!',
      fr: 'Super ! Si tu as besoin de bons plans boulangerie ou marché dans le coin, n’hésite pas !',
      darijaAr: 'فرحت ليك! إلا احتاجيتي أي نصيحة على مخبزة ولا سوق قريب، غير عيط ليا!',
      darijaLat: 'Fre7t lik! Ila 7tajiti ay nasi7a 3la makhbaza wla soq qrib, ghir 3eyyet liya!',
    },
    {
      pt: 'Qualquer dia desses vamos tomar um café ou chá juntos! O que você costuma fazer à noite?',
      phonetic: 'kwahw-kehr jee-ah deh-sees vah-moos toh-mahr oong kah-feh oh shah zhoon-toos!',
      en: 'One of these days let’s grab coffee or tea together! What do you usually do in the evenings?',
      fr: 'Un de ces jours on prend un café ou un thé ensemble ! Que fais-tu le soir en général ?',
      darijaAr: 'شي نهار نشربو قهوة ولا أتاي مجموعين! شنو كدير عادة ف الليل؟',
      darijaLat: 'Shi nhar nshorbo qahwa wla atay mjmo3in! Shno katdir 3adatan f l-lil?',
    },
    {
      pt: 'Combinado! Foi ótimo conversar com você. Até mais, vizinho!',
      phonetic: 'kohm-bee-nah-doo! foy oh-chee-moo kohn-vehr-sahr kohng voh-seh. ah-teh mais!',
      en: 'Deal! It was great chatting with you. See you around, neighbor!',
      fr: 'C’est noté ! Ravi d’avoir discuté avec toi. À bientôt voisin !',
      darijaAr: 'متافقين! كان زوين نهضر معاك. بالسلامة جاري!',
      darijaLat: 'Mtafqin! Kan zwin nhder m3ak. B-slama jari!',
    },
  ],
  health: [
    {
      pt: 'Entendi. Você teve febre, tosse ou alergia a algum medicamento?',
      phonetic: 'ehn-tehn-jee. voh-seh teh-vee feh-bree, toh-see oh ah-lehr-zhee-ah ah ahw-goong meh-jee-kah-mehn-too?',
      en: 'I understand. Have you had a fever, cough, or allergies to any medication?',
      fr: 'Je comprends. Avez-vous eu de la fièvre, de la toux ou une allergie à un médicament ?',
      darijaAr: 'فهمت. واش كانت عندك السخانة، الكحة، ولا حساسية من شي دوا؟',
      darijaLat: 'Fhemt. Wash kanet 3endek skhana, ko77a, wla 7asasiya mn shi dwa?',
    },
    {
      pt: 'Certo, já anotei aqui. Você tomou algum remédio em casa antes de vir?',
      phonetic: 'sehr-too, zhah ah-noh-tay ah-kee. voh-seh toh-moh ahw-goong heh-meh-jee-oo ehng kah-zah?',
      en: 'Okay, I noted that down. Did you take any medicine at home before coming?',
      fr: 'D’accord, c’est noté. Avez-vous pris un médicament à la maison avant de venir ?',
      darijaAr: 'واخا، قيدت هادشي. واش شربتي شي دوا ف الدار قبل ما تجي؟',
      darijaLat: 'Wakha, qeyyedt hadshi. Wash shrebti shi dwa f d-dar qbel ma tji?',
    },
    {
      pt: 'Vou passar uma receita simples. Tome bastante água e descanse dois dias. Ficou claro como tomar?',
      phonetic: 'voh pah-sahr oo-mah heh-say-tah seem-plees. toh-mee bahs-tahn-chee ah-gwah ee dees-kahn-see.',
      en: 'I will write a simple prescription. Drink plenty of water and rest for two days. Is it clear how to take it?',
      fr: 'Je vous fais une ordonnance simple. Buvez beaucoup d’eau et reposez-vous deux jours. Tout est clair ?',
      darijaAr: 'غادي نعطيك وصفة بسيطة. شرب الما بزاف وارتاح يومين. واش واضح كيفاش تاخدو؟',
      darijaLat: 'Ghadi n3tik wasfa basita. Shreb l-ma bzaf w rta7 youmayn. Wash wade7?',
    },
    {
      pt: 'Ótimo! Você pode retirar o remédio gratuitamente na farmácia do posto. Melhoras!',
      phonetic: 'oh-chee-moo! voh-seh poh-jee heh-chee-rahr oo heh-meh-jee-oo grah-twee-tah-mehn-chee. meh-lyoh-rahs!',
      en: 'Great! You can pick up the medicine for free at the clinic pharmacy. Get well soon!',
      fr: 'Parfait ! Vous pouvez retirer le médicament gratuitement à la pharmacie du centre. Bon rétablissement !',
      darijaAr: 'مزيان! تقدر تاخد الدوا فابور من الفارماسي ديال المركز. الله يشافي!',
      darijaLat: 'Mzyan! Tqder takhod d-dwa fabor mn farmasi d-l-markaz. Lah yshafi!',
    },
  ],
  'daily-services': [
    {
      pt: 'Beleza, já anotei! Vai querer mais alguma coisa, tipo um suco natural ou salgado?',
      phonetic: 'beh-leh-zah, zhah ah-noh-tay! vai keh-rehr mais ahw-goo-mah koy-zah?',
      en: 'Awesome, got it! Would you like anything else, like a fresh juice or a savory snack?',
      fr: 'Super, c’est noté ! Voulez-vous autre chose, comme un jus frais ou un encas ?',
      darijaAr: 'مزيان، قيدتو! واش بغيتي شي حاجة أخرى، بحال عصير طبيعي؟',
      darijaLat: 'Mzyan, qeyyedto! Wash bghiti shi 7aja okhra, bhal 3asir tabi3i?',
    },
    {
      pt: 'Show! Deu vinte e quatro reais no total. Vai pagar no Pix, débito ou crédito? Quer CPF na nota?',
      phonetic: 'shoh! deh-oo veen-chee ee kwah-troo heh-ais noo toh-tahw. vai pah-gahr noo peex?',
      en: 'Great! That comes to 24 reais total. Paying by Pix, debit, or credit? Want your CPF on the receipt?',
      fr: 'Parfait ! Ça fait 24 reais au total. Vous payez par Pix, débit ou crédit ? CPF sur la facture ?',
      darijaAr: 'زوين! المجموع 24 ريال. غادي تخلص بـ Pix ولا كارط؟ بغيتي CPF ف الفاتورة؟',
      darijaLat: 'Zwin! L-majmo3 24 reais. Ghadi tkhlles b Pix wla carte? Bghiti CPF na nota?',
    },
    {
      pt: 'Perfeito, já aprovou aqui! Pode aguardar na mesa que eu levo rapidinho para você.',
      phonetic: 'pehr-fay-too, zhah ah-proh-voh ah-kee! poh-jee ah-gwahr-dahr nah meh-zah.',
      en: 'Perfect, payment approved! You can wait at the table and I will bring it right over.',
      fr: 'Parfait, c’est validé ! Installez-vous à table, je vous apporte ça tout de suite.',
      darijaAr: 'ممتاز، داز الخلاص! جلس ف الطابلة دابا نجيبو ليك دغيا.',
      darijaLat: 'Momtaz, daz l-khlas! Gles f t-tabla daba njibo lik dghya.',
    },
    {
      pt: 'Prontinho! Bom apetite e volte sempre!',
      phonetic: 'prohn-chee-nyoo! bohng ah-peh-chee-chee ee vohw-chee sehm-pree!',
      en: 'All set! Enjoy your meal and come back anytime!',
      fr: 'Et voilà ! Bon appétit et à très bientôt !',
      darijaAr: 'بالصحة والراحة ومرحبا بيك ديما!',
      darijaLat: 'B-sa7a w r-ra7a w merhba bik dima!',
    },
  ],
  'business-banking': [
    {
      pt: 'Com certeza! Para isso, vamos precisar do seu CPF regular, CRNM e comprovante de endereço. Você já tem tudo?',
      phonetic: 'kohng sehr-teh-zah! pah-rah ee-soo, vah-moos preh-see-zahr doo seh-oo seh-peh-eh-fee.',
      en: 'Of course! For that, we will need your active CPF, CRNM, and proof of address. Do you have everything?',
      fr: 'Bien sûr ! Il nous faudra votre CPF actif, CRNM et justificatif de domicile. Vous avez tout ?',
      darijaAr: 'بطبيعة الحال! غادي نحتاجو CPF، CRNM، وشهادة السكنى. واش عندك كلشي؟',
      darijaLat: 'B-tabi3at l-7al! Ghadi n7tajo CPF, CRNM, w shahadat s-sokna. Wash 3endek kolshi?',
    },
    {
      pt: 'Excelente! Você prefere receber pagamentos por Pix, boleto ou cartão de crédito?',
      phonetic: 'eh-seh-lehn-chee! voh-seh preh-feh-ree heh-seh-behr pah-gah-mehn-toos pohr peex?',
      en: 'Excellent! Do you prefer receiving payments via Pix, boleto, or credit card?',
      fr: 'Excellent ! Préférez-vous recevoir les paiements par Pix, boleto ou carte bancaire ?',
      darijaAr: 'ممتاز! واش كتفضل تشد الفلوس بـ Pix، boleto، ولا كارط؟',
      darijaLat: 'Momtaz! Wash katfeddel tshdd l-flus b Pix, boleto, wla carte?',
    },
    {
      pt: 'Muito prático! Com a conta digital você não paga taxa mensal e faz transferências na hora. Ficou alguma dúvida?',
      phonetic: 'mween-too prah-chee-koo! kohng ah kohn-tah jee-zhee-tahw voh-seh nahwng pah-gah tah-shah.',
      en: 'Very practical! With the digital account there is no monthly fee and transfers are instant. Any questions?',
      fr: 'Très pratique ! Avec le compte numérique, il n’y a pas de frais mensuels et les virements sont instantanés.',
      darijaAr: 'عملي بزاف! مع الحساب الرقمي ما كتخلصش رسوم شهرية والتحويل فوري. كاين شي سؤال؟',
      darijaLat: '3amali bzaf! M3a l-7sab r-raqmi ma katkhllessh rosum shahriya. Kayn shi so2al?',
    },
    {
      pt: 'Perfeito! Já deixei seu atendimento encaminhado. Muito sucesso nos seus projetos no Brasil!',
      phonetic: 'pehr-fay-too! mween-too soo-seh-soo noos seh-oos proh-zheh-toos noo brah-zeew!',
      en: 'Perfect! Your request is all set. Wishing you much success with your projects in Brazil!',
      fr: 'Parfait ! Votre demande est lancée. Beaucoup de succès dans vos projets au Brésil !',
      darijaAr: 'ممتاز! كلشي مقاد. بالتوفيق ف المشاريع ديالك ف البرازيل!',
      darijaLat: 'Momtaz! Kolshi mqad. B-tawfiq f l-mashari3 dyalek f Brazil!',
    },
  ],
};

export function generateOfflineTutorReply(
  scenarioId: string,
  userMessage: string,
  turnIndex: number,
  uiLang: UiLanguage
): OfflineTutorTurnResult {
  const pool = OFFLINE_REPLIES_BY_SCENARIO[scenarioId] || OFFLINE_REPLIES_BY_SCENARIO.free;
  const pick = pool[Math.min(turnIndex, pool.length - 1)];
  const coaching = coachPortugueseTextOffline(userMessage, uiLang);

  return {
    replyPt: pick.pt,
    replyPhonetic: pick.phonetic,
    replyTranslation:
      uiLang === 'fr' ? pick.fr : uiLang === 'darija' ? pick.darijaLat : uiLang === 'pt' ? pick.pt : pick.en,
    replyDarijaAr: pick.darijaAr,
    replyDarijaLat: pick.darijaLat,
    coaching,
    source: 'offline',
  };
}

export function evaluateOfflineLevel(
  samples: Array<{ prompt: string; response: string }>,
  mode: 'conversation' | 'guided-test',
  uiLang: UiLanguage
): LevelEvaluationRecord {
  const validResponses = samples.map((s) => s.response.trim()).filter(Boolean);
  const fullText = validResponses.join(' ');
  const words = fullText.split(/\s+/).filter(Boolean);
  const avgWords = validResponses.length ? words.length / validResponses.length : 0;
  const uniqueWords = new Set(words.map((w) => normalizePtText(w)).filter(Boolean));

  const hasPastVerbs = /\b(fui|fiz|comi|comprei|trabalhei|vim|disse|paguei|fiquei|morei|estive|gostei|trouxe|pedi)\b/i.test(
    fullText
  );
  const hasConnectors = /\b(porque|mas|então|entao|também|tambem|além|alem|quando|onde|depois|antes|porém)\b/i.test(
    fullText
  );
  const hasFutureOrPlans = /\b(vou|vamos|vai|pretendo|gostaria|quero|preciso|espero)\b/i.test(fullText);
  const hasPoliteBrazilian = /\b(por favor|obrigado|obrigada|com licença|desculpa|tudo bem|bom dia|boa tarde|a gente)\b/i.test(
    fullText
  );

  const corrections: LevelEvaluationRecord['corrections'] = [];
  let ruleHits = 0;

  for (const sample of validResponses) {
    const note = coachPortugueseTextOffline(sample, uiLang);
    if (!note.isNatural) {
      ruleHits += 1;
      corrections.push({
        original: sample.slice(0, 120),
        naturalPt: note.naturalPt,
        explanation: note.explanation,
        phonetic: note.phonetic,
        darijaAr: note.darijaAr,
        darijaLat: note.darijaLat,
      });
    }
  }

  const vocabularyScore = Math.min(96, Math.max(22, Math.round(uniqueWords.size * 2.1 + (avgWords >= 8 ? 14 : 4))));
  const grammarScore = Math.min(
    95,
    Math.max(20, Math.round(42 + (hasPastVerbs ? 18 : 0) + (hasConnectors ? 14 : 0) + (hasFutureOrPlans ? 10 : 0) - ruleHits * 9))
  );
  const naturalnessScore = Math.min(
    95,
    Math.max(25, Math.round(45 + (hasPoliteBrazilian ? 22 : 0) + (avgWords >= 7 ? 14 : 0) - ruleHits * 7))
  );
  const clarityScore = Math.min(
    96,
    Math.max(28, Math.round(44 + Math.min(validResponses.length * 8, 32) + (avgWords >= 6 ? 12 : 0)))
  );

  const composite = Math.round((vocabularyScore + grammarScore + naturalnessScore + clarityScore) / 4);

  let level: LevelCode = 'Pre-A1';
  let levelLabel = 'Foundation Beginner';
  if (composite >= 82 && hasPastVerbs && hasConnectors) {
    level = 'B1';
    levelLabel = 'Independent Brazilian Speaker (MEC Ready)';
  } else if (composite >= 72 && (hasPastVerbs || hasConnectors)) {
    level = 'A2+';
    levelLabel = 'Upper Elementary (Strong MEC Track)';
  } else if (composite >= 60) {
    level = 'A2';
    levelLabel = 'Everyday Survival & Conversational';
  } else if (composite >= 48) {
    level = 'A1+';
    levelLabel = 'Growing Beginner';
  } else if (composite >= 35) {
    level = 'A1';
    levelLabel = 'Beginner';
  }

  const mecReadinessPercent = Math.min(96, Math.max(18, Math.round(composite * 0.95)));

  const strengths: string[] = [];
  if (hasPoliteBrazilian) {
    strengths.push(
      {
        en: 'Polite, warm Brazilian expressions that sound natural with locals.',
        fr: 'Expressions brésiliennes polies et chaleureuses qui sonnent naturel.',
        darija: 'Ta3abir brazilia mohtarama w tabi3iya m3a n-nas.',
        pt: 'Uso de expressões educadas e acolhedoras naturais no Brasil.',
      }[uiLang]
    );
  }
  if (hasPastVerbs) {
    strengths.push(
      {
        en: 'Good ability to describe past events in Simple Past (Pretérito Perfeito).',
        fr: 'Bonne maîtrise du passé simple pour raconter des événements.',
        darija: 'Qodra mzyana 3la l-hdra f l-madi (Pretérito Perfeito).',
        pt: 'Bom uso do passado simples para contar experiências.',
      }[uiLang]
    );
  }
  if (hasConnectors || avgWords >= 8) {
    strengths.push(
      {
        en: 'Clear, complete sentences that communicate your meaning effectively.',
        fr: 'Phrases complètes et claires qui transmettent bien vos idées.',
        darija: 'Jomal kamla w wad7a katwessel l-fikra mzyan.',
        pt: 'Frases completas e claras que comunicam bem sua mensagem.',
      }[uiLang]
    );
  }
  if (strengths.length === 0) {
    strengths.push(
      {
        en: 'Strong willingness to communicate directly in Brazilian Portuguese.',
        fr: 'Belle initiative pour communiquer directement en portugais brésilien.',
        darija: 'Shaja3a mzyana bash thder mobashara b-l-portugaliya.',
        pt: 'Boa iniciativa ao se comunicar diretamente em português do Brasil.',
      }[uiLang]
    );
  }

  const weaknesses: LevelEvaluationRecord['weaknesses'] = [];
  if (!hasPastVerbs) {
    weaknesses.push({
      issue: {
        en: 'Practice Simple Past verbs (eu fui, eu fiz, a gente comeu) for MEC storytelling.',
        fr: 'Pratiquez le passé simple (eu fui, eu fiz, a gente comeu) pour l’examen MEC.',
        darija: 'Tderreb 3la l-madi (eu fui, eu fiz, a gente comeu) bash t3awed qisas f MEC.',
        pt: 'Pratique verbos no passado simples (eu fui, eu fiz, a gente comeu).',
      }[uiLang],
      moduleId: 'mod-03',
      moduleTitle: 'Module 3 — Past & Future in Daily Brazil',
    });
  }
  if (!hasConnectors) {
    weaknesses.push({
      issue: {
        en: 'Add connectors (porque, mas, então, além disso) to reach A2+/B1 fluency.',
        fr: 'Ajoutez des connecteurs (porque, mas, então, além disso) pour atteindre A2+/B1.',
        darija: 'Zid rawabit (porque, mas, então, além disso) bash twsel l-A2+/B1.',
        pt: 'Use mais conectores (porque, mas, então, além disso) para alcançar A2+/B1.',
      }[uiLang],
      moduleId: 'mod-11',
      moduleTitle: 'Module 11 — Opinions, Stories & MEC Writing',
    });
  }
  if (ruleHits > 0 || !hasPoliteBrazilian) {
    weaknesses.push({
      issue: {
        en: 'Review Brazilian pronouns ("a gente", "você") and French→Portuguese false friends.',
        fr: 'Révisez « a gente » / « você » et les faux-amis français→portugais.',
        darija: 'Raje3 "a gente" / "você" w l-kalimat l-mofakhakha bin l-français w l-portugaliya.',
        pt: 'Revise "a gente", "você" e falsos cognatos entre francês e português.',
      }[uiLang],
      moduleId: 'mod-04',
      moduleTitle: 'Module 4 — French Bridge & False Friends',
    });
  }
  if (weaknesses.length < 3) {
    weaknesses.push({
      issue: {
        en: 'Drill Polícia Federal & MEC oral interview answers for natural confidence.',
        fr: 'Entraînez-vous aux réponses orales Polícia Federal & MEC.',
        darija: 'Tderreb 3la as2ila d-Polícia Federal w l-moqabala d-MEC.',
        pt: 'Treine respostas da Polícia Federal e entrevista oral do MEC.',
      }[uiLang],
      moduleId: 'mod-12',
      moduleTitle: 'Module 12 — MEC Oral & Naturalization Mastery',
    });
  }

  return {
    id: `eval-${Date.now()}`,
    completedAt: new Date().toISOString(),
    mode,
    level,
    levelLabel,
    mecReadinessPercent,
    skills: {
      grammar: grammarScore,
      vocabulary: vocabularyScore,
      naturalness: naturalnessScore,
      clarity: clarityScore,
    },
    strengths: strengths.slice(0, 3),
    weaknesses: weaknesses.slice(0, 3),
    corrections: corrections.slice(0, 5),
  };
}

interface OfflineQuickPhrase {
  keywords: string[];
  naturalPt: string;
  formalPt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  explanation: Record<UiLanguage, string>;
  frenchBridge?: string;
}

const OFFLINE_QUICK_PHRASES: OfflineQuickPhrase[] = [
  {
    keywords: ['pix', 'pay', 'payer', 'khlles', 'nkhlles', 'pagamento'],
    naturalPt: 'Vocês aceitam Pix?',
    formalPt: 'Seria possível efetuar o pagamento via Pix, por favor?',
    phonetic: 'voh-sehs ah-say-tahwng peex?',
    darijaAr: 'واش كتقبلو Pix؟',
    darijaLat: 'Wash katqeblo Pix?',
    explanation: {
      en: 'Pix is Brazil’s instant payment system used everywhere from street markets to clinics.',
      fr: 'Pix est le paiement instantané utilisé partout au Brésil.',
      darija: 'Pix howa l-khlas l-fawri li khddam f kol blasa f Brazil.',
      pt: 'Pix é a forma de pagamento instantâneo mais usada no Brasil.',
    },
  },
  {
    keywords: ['installment', 'parcel', 'plusieurs fois', 'taqsit', 'parcelar', 'credit'],
    naturalPt: 'Dá para parcelar no cartão?',
    formalPt: 'É possível parcelar o pagamento no cartão de crédito?',
    phonetic: 'dah pah-rah pahr-seh-lahr noo kahr-tahwng?',
    darijaAr: 'واش ممكن نخلص بالتقسيط بالكارط؟',
    darijaLat: 'Wash momkin nkhlles b-taqsit b-l-carte?',
    explanation: {
      en: 'In Brazil, paying in installments ("parcelar sem juros") is super common in stores.',
      fr: 'Au Brésil, payer en plusieurs fois (« parcelar ») est très courant.',
      darija: 'F Brazil, l-khlas b-taqsit ("parcelar") 3adi bzaf f l-m7allat.',
      pt: '"Dá para parcelar?" é a forma mais natural de perguntar sobre pagamento em vezes.',
    },
  },
  {
    keywords: ['crnm', 'renew', 'renouveler', 'njedded', 'tajdid', 'policia', 'federal', 'documento'],
    naturalPt: 'Onde eu posso renovar meu CRNM?',
    formalPt: 'Gostaria de saber qual é o procedimento para renovar o meu CRNM.',
    phonetic: 'ohn-jee eh-oo poh-soo heh-noh-vahr meh-oo seh-eh-hee-eh-nee-eh-mee?',
    darijaAr: 'فين نقدر نجدد CRNM ديالي؟',
    darijaLat: 'Fin nqder njedded CRNM dyali?',
    explanation: {
      en: 'Use this at the Polícia Federal or when asking for immigration guidance.',
      fr: 'Utile à la Polícia Federal ou pour demander des renseignements administratifs.',
      darija: 'Jomla mohimma f Polícia Federal wla melli tsewwel 3la l-wraq.',
      pt: 'Ideal para tirar dúvidas na Polícia Federal sobre renovação de residência.',
    },
  },
  {
    keywords: ['headache', 'tete', 'tête', 'ras', 'rasi', 'dor', 'medicine', 'medicament', 'dwa', 'farmacia', 'remedio'],
    naturalPt: 'Tô com dor de cabeça e preciso de um remédio.',
    formalPt: 'Estou com dor de cabeça; o senhor poderia me indicar um medicamento?',
    phonetic: 'toh kohng dohr jee kah-beh-sah ee preh-see-zoo jee oong heh-meh-jee-oo.',
    darijaAr: 'راسي كيضرني ومحتاج شي دوا.',
    darijaLat: 'Rasi kaydrrni w m7taj shi dwa.',
    explanation: {
      en: 'In Brazil, people almost always say "remédio" for everyday medicine at the pharmacy.',
      fr: 'Au Brésil, on dit presque toujours « remédio » à la pharmacie.',
      darija: 'F Brazil, d-dwa f l-farmasi kaygulo lih dima "remédio".',
      pt: 'No dia a dia, "remédio" é a palavra mais comum na farmácia.',
    },
  },
  {
    keywords: ['how much', 'combien', 'sh7al', 'bsh7al', 'price', 'prix', 'quanto', 'custa'],
    naturalPt: 'Quanto fica isso aqui?',
    formalPt: 'Por gentileza, qual é o valor deste produto?',
    phonetic: 'kwahn-too fee-kah ee-soo ah-kee?',
    darijaAr: 'بشحال هاد الشي؟',
    darijaLat: 'B-sh7al hadshi?',
    explanation: {
      en: 'Brazilians say "Quanto fica?" or "Quanto tá?" much more often than textbook "Quanto custa?".',
      fr: 'Les Brésiliens disent très souvent « Quanto fica? » ou « Quanto tá? ».',
      darija: 'L-braziliyin kaygulo "Quanto fica?" kter mn "Quanto custa?".',
      pt: '"Quanto fica?" é super natural em lojas, mercados e padarias.',
    },
  },
  {
    keywords: ['appointment', 'rendez-vous', 'maw3id', 'agendar', 'marcar', 'doctor', 'medecin', 'tbib'],
    naturalPt: 'Quero marcar uma consulta, por favor.',
    formalPt: 'Gostaria de agendar uma consulta médica, por gentileza.',
    phonetic: 'keh-roo mahr-kahr oo-mah kohn-soow-tah, pohr fah-vohr.',
    darijaAr: 'بغيت نشد موعد عند الطبيب، عافاك.',
    darijaLat: 'Bghit nshedd maw3id 3end t-tbib, 3afak.',
    explanation: {
      en: '"Marcar uma consulta" is the natural way to book a doctor visit in Brazil.',
      fr: '« Marcar uma consulta » est l’expression naturelle pour prendre rendez-vous.',
      darija: '"Marcar uma consulta" hiya bash katshedd rendez-vous 3end t-tbib.',
      pt: 'Usamos "marcar" no dia a dia e "agendar" em situações mais formais.',
    },
  },
  {
    keywords: ['slow', 'lentement', 'shwiya', 'devagar', 'repeat', 'repeter', '3awed', 'understand', 'comprends'],
    naturalPt: 'Pode falar um pouquinho mais devagar, por favor?',
    formalPt: 'O senhor poderia repetir um pouco mais devagar, por gentileza?',
    phonetic: 'poh-jee fah-lahr oong poh-kee-nyoo mais jee-vah-gahr, pohr fah-vohr?',
    darijaAr: 'واش تقدر تهضر بشوية، عافاك؟',
    darijaLat: 'Wash tqder thder b-shwiya, 3afak?',
    explanation: {
      en: 'Adding the diminutive "pouquinho" sounds extra warm and Brazilian!',
      fr: 'Le diminutif « pouquinho » rend la demande très chaleureuse au Brésil !',
      darija: 'Kelmat "pouquinho" katkhlli l-jomla latifa w brazilia 100%.',
      pt: 'O diminutivo "pouquinho" deixa o pedido super educado e natural.',
    },
  },
  {
    keywords: ['bill', 'check', 'addition', 'fatura', 'conta', 'l7sab', 'restaurant'],
    naturalPt: 'Pode trazer a conta, por favor?',
    formalPt: 'Por gentileza, poderia nos trazer a conta?',
    phonetic: 'poh-jee trah-zehr ah kohn-tah, pohr fah-vohr?',
    darijaAr: 'عافاك تقدر تجيب لينا الحساب؟',
    darijaLat: '3afak tqder tjib lina l-7sab?',
    explanation: {
      en: 'Simple, warm, and used in every restaurant and café across Brazil.',
      fr: 'Simple, poli et utilisé dans tous les restaurants du Brésil.',
      darija: 'Sahla w mohtarama f ay resto wla qahwa f Brazil.',
      pt: 'A forma mais usada em restaurantes e cafés no Brasil.',
    },
  },
];

export function resolveOfflineQuickHelper(
  query: string,
  uiLang: UiLanguage
): QuickHelperResult {
  const qNorm = normalizePtText(query);
  const qWords = qNorm.split(' ').filter((w) => w.length >= 2);

  let bestPhrase: OfflineQuickPhrase | null = null;
  let bestScore = 0;

  for (const item of OFFLINE_QUICK_PHRASES) {
    let score = 0;
    for (const kw of item.keywords) {
      if (qNorm.includes(normalizePtText(kw))) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestPhrase = item;
    }
  }

  if (bestPhrase && bestScore >= 2) {
    return {
      naturalPt: bestPhrase.naturalPt,
      formalPt: bestPhrase.formalPt,
      phonetic: bestPhrase.phonetic,
      darijaAr: bestPhrase.darijaAr,
      darijaLat: bestPhrase.darijaLat,
      explanation: bestPhrase.explanation[uiLang],
      frenchBridge: bestPhrase.frenchBridge,
      source: 'offline',
    };
  }

  // Fallback search across our 106-card built-in flashcard deck
  let bestCard = INITIAL_FLASHCARDS[0];
  let bestCardScore = 0;
  for (const card of INITIAL_FLASHCARDS) {
    const haystack = normalizePtText(
      `${card.pt} ${card.meaningEn || ''} ${card.meaningFr || ''} ${card.darijaLat} ${card.examplePt}`
    );
    let score = 0;
    for (const w of qWords) {
      if (haystack.includes(w)) score += 1;
    }
    if (score > bestCardScore) {
      bestCardScore = score;
      bestCard = card;
    }
  }

  if (bestCardScore >= 1) {
    return {
      naturalPt: bestCard.pt,
      formalPt: `${bestCard.pt} — por gentileza.`,
      phonetic: bestCard.phonetic,
      darijaAr: bestCard.darijaAr,
      darijaLat: bestCard.darijaLat,
      explanation: {
        en: `Closest match from your offline FalaBrasil phrasebank (${bestCard.category}). Example: "${bestCard.examplePt}"`,
        fr: `Meilleure correspondance hors ligne (${bestCard.category}). Exemple : « ${bestCard.examplePt} »`,
        darija: `Aqrab jomla mn l-qa2ima offline (${bestCard.category}). Mital: "${bestCard.examplePt}"`,
        pt: `Melhor correspondência offline (${bestCard.category}). Exemplo: "${bestCard.examplePt}"`,
      }[uiLang],
      frenchBridge: bestCard.frenchBridge,
      source: 'offline',
    };
  }

  return {
    naturalPt: 'Com licença, você pode me ajudar, por favor?',
    formalPt: 'Por gentileza, o senhor poderia me ajudar com uma dúvida?',
    phonetic: 'kohng lee-sehn-sah, voh-seh poh-jee mee ah-zhoo-dahr, pohr fah-vohr?',
    darijaAr: 'سمح ليا، واش تقدر تعاونّي عافاك؟',
    darijaLat: 'Sme7 liya, wash tqder t3awenni 3afak?',
    explanation: {
      en: 'Offline phrasebook fallback: try simpler keywords (like "Pix", "CRNM", "headache", "how much", "bill"), or connect Gemini API for custom translations.',
      fr: 'Mode hors ligne : essayez des mots-clés simples (« Pix », « CRNM », « facture », « combien »), ou activez l’API Gemini.',
      darija: 'Mode Offline: jerreb kalimat basita (bhal "Pix", "CRNM", "rasi", "bsh7al", "fatura").',
      pt: 'Modo offline: tente palavras-chave simples ("Pix", "CRNM", "dor de cabeça", "conta") ou ative a IA.',
    }[uiLang],
    source: 'offline',
  };
}
