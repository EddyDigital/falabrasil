import type { UiLanguage } from '../types';

export interface OralPrepQuestion {
  id: string;
  order: number;
  topic: Record<UiLanguage, string>;
  examinerQuestionPt: string;
  phonetic: string;
  darijaAr: string;
  darijaLat: string;
  recommendedSeconds: number;
  tips: Record<UiLanguage, string[]>;
  keyKeywordsPt: string[];
  sampleAnswerPt: string;
}

export interface CelpeBrasMiniTask {
  id: string;
  kind: 'listening' | 'reading';
  register: 'formal' | 'semi-formal';
  badge: Record<UiLanguage, string>;
  title: Record<UiLanguage, string>;
  contextLabel: Record<UiLanguage, string>;
  sourceSenderPt: string;
  sourceSubjectPt?: string;
  sourceTextPt: string;
  taskPromptPt: string;
  instructions: Record<UiLanguage, string>;
  checklist: Record<UiLanguage, string[]>;
  expectedKeywordsPt: string[];
  modelResponsePt: string;
}

export const ORAL_INTERVIEW_QUESTIONS: OralPrepQuestion[] = [
  {
    id: 'oral-1',
    order: 1,
    topic: {
      en: 'Introduction & Background',
      fr: 'Présentation et parcours',
      darija: 'Ta3rif b rask w mnine jiti',
      pt: 'Apresentação e origem',
    },
    examinerQuestionPt:
      'Olá! Seja bem-vindo(a). Para começar, você pode se apresentar, contar de onde você veio e há quanto tempo mora no Brasil?',
    phonetic:
      'o-LAH! SE-zha beng-VEEN-do(a). pa-ra ko-me-SAR, vo-SE PO-jee see a-pre-zen-TAR, kon-TAR jee ON-jee vo-SE VEY-o ee ah KWAN-to TEM-po MO-ra no bra-ZEW?',
    darijaAr: 'أهلاً! مرحبا بيك. باش نبداو، واش تقدر تعرف براسك، تقول منين جيتي وشحال هادي ونتا ساكن فالبرازيل؟',
    darijaLat: 'Ahlan! Marhba bik. Bach nbdaaw, wach tqder t3arref brasek, tgoul mnin jiti w ch7al hadi w nta saken f Brasil?',
    recommendedSeconds: 90,
    tips: {
      en: ['State your name and city in Morocco', 'Say how long you have lived in Brazil (Moro aqui há...)', 'Mention why you came to Brazil'],
      fr: ['Donnez votre nom et votre ville au Maroc', 'Dites depuis combien de temps vous vivez au Brésil (Moro aqui há...)', 'Expliquez pourquoi vous êtes venu(e) au Brésil'],
      darija: ['Goul smiytek w l-mdina dyalk f L-Maghrib', 'Goul ch7al hadi w nta f Brasil (Moro aqui há...)', 'Chra7 3lach jiti l Brasil'],
      pt: ['Diga seu nome e sua cidade de origem', 'Use "Moro no Brasil há..." para falar do tempo', 'Explique o motivo da sua mudança para o Brasil'],
    },
    keyKeywordsPt: ['nome', 'chamo', 'marrocos', 'moro', 'brasil', 'anos', 'meses', 'vim'],
    sampleAnswerPt:
      'Olá, muito prazer! Eu me chamo Youssef, sou do Marrocos e moro no Brasil há dois anos. Eu vim para cá com a minha família em busca de novas oportunidades de trabalho e qualidade de vida. Hoje moro em São Paulo e estou estudando português todos os dias para me integrar ainda melhor.',
  },
  {
    id: 'oral-2',
    order: 2,
    topic: {
      en: 'Life, Routine & Neighborhood',
      fr: 'Vie quotidienne et quartier',
      darija: 'L-7ayat l-yawmiya w l-7ouma',
      pt: 'Rotina e bairro no Brasil',
    },
    examinerQuestionPt:
      'Como é a sua rotina aqui no Brasil e o que você mais gosta — ou acha difícil — no bairro onde mora?',
    phonetic:
      'KO-mo EH ah SOO-a ho-CHEE-na a-KEE no bra-ZEW ee oo kee vo-SE mais GOS-ta — oo A-sha jee-FEE-sew — no BAI-ho ON-jee MO-ra?',
    darijaAr: 'كيفاش داير الروتين اليومي ديالك هنا فالبرازيل وشنو أكثر حاجة كتعجبك ولا كتجيك صعيبة فالحي اللي ساكن فيه؟',
    darijaLat: 'Kifach dayr r-routine l-yawmi dyalk hna f Brasil w chnou ktar 7aja kat3jbk wla katjik s3iba f l-7ouma li saken fiha?',
    recommendedSeconds: 90,
    tips: {
      en: ['Describe morning, afternoon, and evening habits', 'Mention 1 thing you like in your neighborhood (padaria, transporte, parque)', 'Mention 1 challenge honestly (trânsito, barulho, distância)'],
      fr: ['Décrivez votre matinée, après-midi et soirée', 'Citez 1 point positif de votre quartier (boulangerie, transport, parc)', 'Citez 1 difficulté (trafic, bruit, distance)'],
      darija: ['Hder 3la s-sba7, l-3chiya w l-lil dyalk', 'Dker 7aja zwina f l-7ouma (padaria, transport, parc)', 'Dker chi s3ouba bsita (z-z7am, s-sda3)'],
      pt: ['Descreva sua manhã, tarde e noite', 'Cite o que você gosta no bairro (padaria, transporte, parque)', 'Fale de um desafio do dia a dia (trânsito, barulho, distância)'],
    },
    keyKeywordsPt: ['acordo', 'trabalho', 'estudo', 'bairro', 'gosto', 'perto', 'trânsito', 'padaria', 'rotina'],
    sampleAnswerPt:
      'Durante a semana eu acordo cedo, tomo café e vou trabalhar ou estudar português. À tarde eu costumo fazer compras no mercado perto de casa e conversar com os vizinhos. Eu gosto muito do meu bairro porque tem padaria, farmácia e ônibus por perto, mas acho o trânsito um pouco difícil nos horários de pico.',
  },
  {
    id: 'oral-3',
    order: 3,
    topic: {
      en: 'Family, Work or Study Plans',
      fr: 'Famille, travail ou études',
      darija: 'L-3a2ila, l-khedma wla l-qraya',
      pt: 'Família, trabalho e estudos',
    },
    examinerQuestionPt:
      'Você pode me contar sobre a sua família, o seu trabalho ou os seus estudos atualmente?',
    phonetic:
      'vo-SE PO-jee mee kon-TAR SO-bree ah SOO-a fa-MEE-lya, oo SEW tra-BA-lyo oo oos SEWS es-TOO-dos a-too-aw-MEN-chee?',
    darijaAr: 'واش تقدر تهضر لي على العائلة ديالك، الخدمة ديالك ولا القراية ديالك حالياً؟',
    darijaLat: 'Wach tqder thder liya 3la l-3a2ila dyalk, l-khedma dyalk wla l-qraya dyalk daba?',
    recommendedSeconds: 90,
    tips: {
      en: ['Talk about who lives with you or family back in Morocco', 'Describe your job, business, or university course', 'Use "atualmente" or "hoje em dia" cleanly (watch out for FR "actuellement")'],
      fr: ['Parlez des proches ici ou au Maroc', 'Décrivez votre métier, commerce ou études', 'Mentionnez ce que vous voulez développer professionnellement'],
      darija: ['Hder 3la 3a2iltek hna wla f L-Maghrib', 'Chra7 ach katkhdem wla ach katqra', 'Goul chnou bghiti t-tawer f l-mostaqbal'],
      pt: ['Fale sobre quem mora com você ou sua família no país de origem', 'Descreva seu trabalho, negócio ou curso', 'Comente seus objetivos profissionais ou acadêmicos'],
    },
    keyKeywordsPt: ['família', 'trabalho', 'estudo', 'curso', 'esposa', 'marido', 'filhos', 'empresa', 'faculdade'],
    sampleAnswerPt:
      'Minha família é muito importante para mim; parte dela mora comigo no Brasil e outra parte ainda está no Marrocos, mas a gente conversa quase todos os dias por vídeo. Atualmente eu trabalho na área de atendimento e vendas, e também faço um curso para melhorar o meu português e crescer profissionalmente aqui.',
  },
  {
    id: 'oral-4',
    order: 4,
    topic: {
      en: 'Brazilian Culture & Habits',
      fr: 'Culture et habitudes brésiliennes',
      darija: 'T-taqafa w l-3adat dyal Brasil',
      pt: 'Cultura e costumes brasileiros',
    },
    examinerQuestionPt:
      'Qual costume ou aspecto da cultura brasileira mais chamou a sua atenção desde que você chegou? Como ele se compara ao seu país?',
    phonetic:
      'kwaw kos-TOO-mee oo as-PEK-to da kool-TOO-ra bra-zee-LEY-ra mais sha-MOO ah SOO-a a-teng-SOWng DEZ-jee kee vo-SE she-GOO?',
    darijaAr: 'شنو العادة ولا الحاجة فالثقافة البرازيلية اللي لفتات الانتباه ديالك أكثر منين وصلتي؟ وكيفاش كتقارنها مع بلادك؟',
    darijaLat: 'Chnou l-3ada wla l-7aja f t-taqafa dyal Brasil li lftat intibah dyalk ktar mnin wselti? W kifach katqarenha m3a bladek?',
    recommendedSeconds: 90,
    tips: {
      en: ['Pick a vivid example: hospitality, food (arroz e feijão, churrasco), music, or friendliness', 'Compare respectfully with Moroccan traditions (hospitality, family meals, tea)', 'Use connectors like "por outro lado", "assim como", "enquanto"'],
      fr: ['Choisissez un exemple précis : accueil, cuisine (arroz e feijão), musique', 'Comparez avec le Maroc (hospitalité, repas en famille, thé)', 'Utilisez des connecteurs : "assim como", "por outro lado"'],
      darija: ['Khtar mital wad7: t-tar7ib, l-makla (arroz e feijão), l-mousiqa', 'Qaren m3a L-Maghrib (l-karam, l-makla m3a l-3a2ila, atay)', 'Sta3mel rawabit b7al "assim como" w "por outro lado"'],
      pt: ['Escolha um exemplo concreto: hospitalidade, comida, música ou convivência', 'Compare com costumes do seu país usando "assim como" ou "enquanto"', 'Explique por que isso chamou sua atenção'],
    },
    keyKeywordsPt: ['cultura', 'pessoas', 'comida', 'feijão', 'alegre', 'marrocos', 'parecido', 'diferente', 'costume'],
    sampleAnswerPt:
      'O que mais chamou a minha atenção foi a hospitalidade dos brasileiros. As pessoas são muito acolhedoras, gostam de conversar e sempre convidam para tomar um cafezinho. Isso lembra bastante a cultura marroquina, onde também recebemos os amigos com muito carinho e chá de hortelã, embora a comida e os horários das refeições sejam diferentes.',
  },
  {
    id: 'oral-5',
    order: 5,
    topic: {
      en: 'Everyday Challenges & Future Plans',
      fr: 'Imprévus du quotidien et projets',
      darija: 'Machaakil l-yawm w machari3 l-mostaqbal',
      pt: 'Imprevistos e planos para o futuro',
    },
    examinerQuestionPt:
      'Quando surge um imprevisto — por exemplo, no banco, na clínica ou na Polícia Federal — como você resolve? E quais são seus planos para o futuro no Brasil?',
    phonetic:
      'KWAN-do SOOR-zhee oong eem-pre-VEES-to — por e-ZEM-plo, no BANG-ko, na KLEE-nee-ka oo na po-LEE-sya fe-de-RAW — KO-mo vo-SE he-ZOW-vee?',
    darijaAr: 'مللي كيوقع شي مشكل غير متوقع فالبنك ولا الكلينيك ولا الشرطة الفيدرالية كيفاش كتحلو؟ وشنو هما الخطط ديالك للمستقبل فالبرازيل؟',
    darijaLat: 'Mlli kaywqa3 chi mouchkil f l-bank, l-clinique wla Polícia Federal kifach kat7ellou? W chnou houma l-khitat dyalk l-mostaqbal f Brasil?',
    recommendedSeconds: 90,
    tips: {
      en: ['Explain practical steps: keep calm, ask to speak slowly ("pode falar mais devagar?"), organize documents', 'Share clear future plans: naturalization, stable career, university, or buying a home', 'Use future expressions: "pretendo", "quero", "vou"'],
      fr: ['Expliquez comment vous gérez : rester calme, demander de parler plus lentement, préparer les papiers', 'Partagez vos projets : naturalisation, travail stable, études', 'Utilisez "pretendo", "quero", "vou"'],
      darija: ['Chra7 kifach kat-tsarref: t-bqa hadi2, t-tleb yhdro b chwiya, t-wajjed l-wraq', 'Hder 3la l-mostaqbal: l-jinsiya, khedma mzyana, qraya', 'Sta3mel "pretendo", "quero", "vou"'],
      pt: ['Explique sua estratégia prática para resolver problemas (pedir para repetir, organizar documentos)', 'Fale sobre planos concretos: naturalização, trabalho, estudos ou família', 'Use verbos de futuro como "pretendo", "quero" e "vou"'],
    },
    keyKeywordsPt: ['calma', 'devagar', 'documentos', 'ajuda', 'planos', 'futuro', 'pretendo', 'naturalização', 'cidadania', 'estudar'],
    sampleAnswerPt:
      'Quando acontece algum imprevisto, eu tento manter a calma, organizo todos os meus documentos antes de ir e, se não entendo alguma palavra, peço educadamente para a pessoa falar mais devagar. Para o futuro, eu pretendo conquistar a minha naturalização brasileira, continuar crescendo no meu trabalho e construir uma vida tranquila aqui no Brasil.',
  },
];

export const CELPE_BRAS_MINI_TASKS: CelpeBrasMiniTask[] = [
  // 3 LISTENING -> WRITING TASKS
  {
    id: 'task-listen-1',
    kind: 'listening',
    register: 'semi-formal',
    badge: {
      en: 'Listening → Writing',
      fr: 'Écoute → Écriture',
      darija: 'Sma3 → Kteb',
      pt: 'Áudio → Escrita',
    },
    title: {
      en: 'Landlord WhatsApp Audio',
      fr: 'Audio WhatsApp du propriétaire',
      darija: 'Audio WhatsApp mn moul d-dar',
      pt: 'Áudio do proprietário no WhatsApp',
    },
    contextLabel: {
      en: 'Housing · WhatsApp Reply',
      fr: 'Logement · Réponse WhatsApp',
      darija: 'S-sken · Jawab WhatsApp',
      pt: 'Moradia · Resposta por WhatsApp',
    },
    sourceSenderPt: 'Sr. Roberto (Proprietário do apartamento)',
    sourceTextPt:
      'Oi, tudo bem? Aqui é o Roberto, proprietário do apartamento 304. Estou mandando esse áudio para avisar que amanhã, quarta-feira, o condomínio vai fazer a limpeza da caixa d’água das nove da manhã até as duas da tarde, então vai ficar sem água nesse período. Também queria confirmar se você vai fazer o Pix do aluguel até o dia dez, como combinado no contrato. Qualquer dúvida, pode me responder por mensagem aqui mesmo. Obrigado!',
    taskPromptPt:
      'Escreva uma mensagem educada (4 a 6 frases) para o Sr. Roberto confirmando que recebeu o aviso, fazendo uma pergunta prática sobre a água e confirmando o pagamento do aluguel via Pix.',
    instructions: {
      en: 'Listen to the landlord’s WhatsApp voice note and write a polite 4–6 sentence reply in Portuguese confirming the notice, asking about the water return, and confirming your Pix payment date.',
      fr: 'Écoutez le message vocal du propriétaire et rédigez une réponse polie de 4 à 6 phrases en portugais confirmant l’avis, posant une question sur l’eau et confirmant la date du virement Pix.',
      darija: 'Sma3 l-audio dyal moul d-dar w kteb jawab m2addeb (4 tal 6 jomal) b l-portugais: akked annak fhemti l-i3lan, swwel 3la rjou3 l-ma, w akked tarikh l-khlas b Pix.',
      pt: 'Ouça o áudio do proprietário e escreva uma resposta educada de 4 a 6 frases confirmando o aviso, tirando uma dúvida prática e confirmando o Pix do aluguel.',
    },
    checklist: {
      en: [
        'Greet Sr. Roberto politely and thank him for the heads-up',
        'Confirm you understood the Wednesday water shutoff (9h–14h)',
        'Ask a practical question (e.g., if water returns right at 14h or if you need to open anything)',
        'Confirm you will send the rent via Pix by the 10th and send the receipt (comprovante)',
      ],
      fr: [
        'Saluer M. Roberto poliment et le remercier pour l’avis',
        'Confirmer avoir compris la coupure d’eau de mercredi (9h–14h)',
        'Poser une question pratique sur le retour de l’eau',
        'Confirmer le paiement du loyer par Pix avant le 10 avec envoi du reçu (comprovante)',
      ],
      darija: [
        'Sellem 3la Sr. Roberto b adab w chkrou 3la l-i3lan',
        'Akked annak fhemti qti3 l-ma nhar l-arb3a (9h–14h)',
        'Swwel chi sou2al 3amali 3la imta kayrje3 l-ma',
        'Akked annak ghadi t-sift l-kra b Pix qbel nhar 10 m3a l-comprovante',
      ],
      pt: [
        'Cumprimentar o Sr. Roberto e agradecer pelo aviso',
        'Confirmar ciência da limpeza da caixa d’água na quarta (9h às 14h)',
        'Fazer uma pergunta prática sobre o retorno da água',
        'Confirmar o pagamento via Pix até o dia 10 com envio do comprovante',
      ],
    },
    expectedKeywordsPt: ['roberto', 'obrigado', 'obrigada', 'aviso', 'água', 'quarta', 'pix', 'aluguel', 'dia 10', 'comprovante'],
    modelResponsePt:
      'Olá, Sr. Roberto, tudo bem? Muito obrigado pelo aviso sobre a limpeza da caixa d’água amanhã. Eu já vou me organizar para guardar água antes das nove da manhã. Só queria confirmar se a água costuma voltar exatamente às duas da tarde ou se pode atrasar um pouco. Sobre o aluguel, pode ficar tranquilo: vou fazer o Pix até o dia dez e envio o comprovante aqui pelo WhatsApp. Um abraço!',
  },
  {
    id: 'task-listen-2',
    kind: 'listening',
    register: 'semi-formal',
    badge: {
      en: 'Listening → Writing',
      fr: 'Écoute → Écriture',
      darija: 'Sma3 → Kteb',
      pt: 'Áudio → Escrita',
    },
    title: {
      en: 'Clinic Appointment Update',
      fr: 'Changement de rendez-vous médical',
      darija: 'T-taghyir dyal rendez-vous f l-clinique',
      pt: 'Alteração de consulta na clínica',
    },
    contextLabel: {
      en: 'Health · Clinic / UBS Message',
      fr: 'Santé · Message à la clinique',
      darija: 'S-sa7a · Risala l l-clinique',
      pt: 'Saúde · Mensagem para a clínica',
    },
    sourceSenderPt: 'Recepção — Clínica Saúde Viva',
    sourceTextPt:
      'Bom dia! Aqui é a Carla, da recepção da Clínica Saúde Viva. Sua consulta de rotina com a doutora Fernanda, que estava marcada para quinta-feira às dez horas, precisou ser remarcada para sexta-feira às nove e meia da manhã. Por favor, responda confirmando se você pode comparecer no novo horário ou se prefere outro dia. Lembre-se de trazer seu documento com foto, o cartão do SUS e o resultado do último exame de sangue.',
    taskPromptPt:
      'Responda à recepção (4 a 6 frases) informando se você pode ir na sexta às 9h30 (ou pedindo remarcação), confirmando os documentos que vai levar e agradecendo.',
    instructions: {
      en: 'Listen to the clinic voice message and write a clear 4–6 sentence reply confirming the new Friday slot (or requesting an afternoon time), confirming your documents, and thanking the receptionist.',
      fr: 'Écoutez le message de la clinique et rédigez une réponse claire de 4 à 6 phrases confirmant le nouveau créneau de vendredi (ou demandant l’après-midi), confirmant vos documents et remerciant la réception.',
      darija: 'Sma3 l-message dyal l-clinique w kteb jawab wad7 (4 tal 6 jomal) kat-akked fih nhar l-jem3a (wla tatleb l-3chiya), kat-akked l-wraq li ghadi tjib, w t-chker l-reception.',
      pt: 'Ouça o recado da clínica e escreva uma resposta clara de 4 a 6 frases confirmando (ou remarcando) o horário, confirmando os documentos solicitados e agradecendo.',
    },
    checklist: {
      en: [
        'Greet Carla / the clinic reception politely',
        'Confirm Friday at 9:30 (or politely request an afternoon slot if you work)',
        'Confirm you will bring photo ID (RNM/CRNM), SUS card, and blood test result',
        'Close with a polite thank you',
      ],
      fr: [
        'Saluer Carla / la réception poliment',
        'Confirmer vendredi à 9h30 (ou demander un horaire l’après-midi)',
        'Confirmer que vous apporterez pièce d’identité, carte SUS et prise de sang',
        'Conclure par un remerciement poli',
      ],
      darija: [
        'Sellem 3la Carla / l-reception b adab',
        'Akked l-jem3a m3a 9h30 (wla tleb waqt f l-3chiya)',
        'Akked annak ghadi tjib l-wraq (RNM, carte SUS, ta7alil d-dem)',
        'Khtem b chokr m2addeb',
      ],
      pt: [
        'Cumprimentar a Carla / recepção educadamente',
        'Confirmar sexta às 9h30 ou pedir remarcação para a tarde',
        'Confirmar que levará documento com foto, cartão do SUS e exame de sangue',
        'Agradecer e encerrar educadamente',
      ],
    },
    expectedKeywordsPt: ['bom dia', 'carla', 'consulta', 'sexta', 'horário', 'documento', 'sus', 'exame', 'obrigado', 'obrigada'],
    modelResponsePt:
      'Bom dia, Carla! Muito obrigado por avisar com antecedência sobre a mudança da consulta. Eu consigo sim comparecer na sexta-feira às nove e meia da manhã com a doutora Fernanda. Já separei meu documento de identidade, o cartão do SUS e o resultado do último exame de sangue para levar. Preciso chegar quantos minutos antes para o cadastro? Obrigado pela atenção e até sexta!',
  },
  {
    id: 'task-listen-3',
    kind: 'listening',
    register: 'semi-formal',
    badge: {
      en: 'Listening → Writing',
      fr: 'Écoute → Écriture',
      darija: 'Sma3 → Kteb',
      pt: 'Áudio → Escrita',
    },
    title: {
      en: 'Neighborhood & Condomínio Notice',
      fr: 'Annonce de la copropriété',
      darija: 'I3lan dyal s-syndic w l-7ouma',
      pt: 'Aviso do condomínio e vizinhança',
    },
    contextLabel: {
      en: 'Community · Message to Síndico',
      fr: 'Communauté · Message au syndic',
      darija: 'L-moujtama3 · Risala l s-syndic',
      pt: 'Comunidade · Mensagem ao síndico',
    },
    sourceSenderPt: 'Marcos (Síndico do Condomínio Jardim Paulista)',
    sourceTextPt:
      'Boa tarde, moradores! Aqui é o Marcos, síndico do prédio. Quero lembrar que neste sábado, às dez da manhã, vamos ter uma reunião rápida no salão para falar sobre a nova coleta seletiva de lixo reciclável e a segurança da garagem. Quem não puder participar presencialmente pode mandar sugestões por escrito até sexta-feira à noite. Contamos com a participação de todos!',
    taskPromptPt:
      'Envie uma mensagem ao síndico Marcos (4 a 6 frases) dizendo se você vai participar da reunião de sábado, deixando uma sugestão ou dúvida sobre a coleta seletiva e agradecendo.',
    instructions: {
      en: 'Listen to the building manager’s announcement and write a 4–6 sentence message saying whether you can attend Saturday’s meeting, sharing one question or suggestion about recycling/security, and thanking him.',
      fr: 'Écoutez l’annonce du syndic et écrivez un message de 4 à 6 phrases indiquant si vous viendrez samedi, posant une question ou suggestion sur le tri sélectif/sécurité et le remerciant.',
      darija: 'Sma3 l-i3lan dyal s-syndic w kteb risala (4 tal 6 jomal) goul fiha wach ghadi t-7der nhar s-sebt, 3ti chi qtira7 wla sou2al 3la l-recycling/l-aman, w chkrou.',
      pt: 'Ouça o anúncio do síndico e escreva uma mensagem de 4 a 6 frases confirmando presença (ou justificando ausência), fazendo uma sugestão ou pergunta e agradecendo.',
    },
    checklist: {
      en: [
        'Greet Marcos and mention your apartment/role as a resident',
        'State clearly if you can attend Saturday at 10:00',
        'Share one practical question or suggestion about recycling bins or garage lighting',
        'Thank Marcos for organizing the building improvements',
      ],
      fr: [
        'Saluer Marcos en tant que résident',
        'Indiquer clairement votre présence ou absence samedi à 10h',
        'Partager une question ou suggestion sur le tri sélectif ou le garage',
        'Remercier Marcos pour l’organisation',
      ],
      darija: [
        'Sellem 3la Marcos b sifatk saken f l-3imara',
        'Goul b woudo7 wach ghadi t-7der nhar s-sebt m3a 10h',
        '3ti sou2al wla qtira7 3la l-recycling wla l-garage',
        'Chker Marcos 3la l-majhoudat dyalou',
      ],
      pt: [
        'Cumprimentar o Marcos e se identificar como morador(a)',
        'Informar se participará da reunião no sábado às 10h',
        'Deixar uma dúvida ou sugestão sobre coleta seletiva ou garagem',
        'Agradecer pela iniciativa',
      ],
    },
    expectedKeywordsPt: ['boa tarde', 'marcos', 'reunião', 'sábado', 'coleta', 'reciclável', 'sugestão', 'obrigado', 'obrigada'],
    modelResponsePt:
      'Boa tarde, Marcos! Tudo bem? Sou morador do apartamento 202 e confirmo que vou participar da reunião neste sábado às dez da manhã. Acho excelente a iniciativa da coleta seletiva porque ajuda muito o meio ambiente e mantém o prédio mais organizado. Como sugestão, seria ótimo colocar etiquetas claras nas lixeiras indicando o que é plástico, papel e vidro. Muito obrigado pelo cuidado com o condomínio e até sábado!',
  },

  // 3 READING -> WRITING TASKS
  {
    id: 'task-read-1',
    kind: 'reading',
    register: 'formal',
    badge: {
      en: 'Reading → Writing',
      fr: 'Lecture → Écriture',
      darija: 'Qra → Kteb',
      pt: 'Leitura → Escrita',
    },
    title: {
      en: 'Polícia Federal / Document Notice',
      fr: 'Avis de la Polícia Federal (documents)',
      darija: 'Email mn Polícia Federal (l-wraq)',
      pt: 'Notificação de documentação (PF)',
    },
    contextLabel: {
      en: 'Citizenship · Formal Email Reply',
      fr: 'Naturalisation · E-mail formel',
      darija: 'L-jinsiya · Email rasmi',
      pt: 'Naturalização · E-mail formal',
    },
    sourceSenderPt: 'Atendimento ao Migrante — Protocolo nº 2026-08419',
    sourceSubjectPt: 'Assunto: Pendência de comprovante de residência — Prazo de 10 dias',
    sourceTextPt:
      'Prezado(a) requerente,\nInformamos que o seu processo de naturalização (Protocolo nº 2026-08419) encontra-se em análise, porém identificamos uma pendência: o comprovante de residência enviado está vencido (data superior a 90 dias).\nSolicitamos o envio de um comprovante atualizado (conta de luz, água, internet ou contrato de aluguel) no prazo máximo de 10 dias úteis, respondendo a este e-mail com o arquivo em PDF e seu número de RNM.\nAtenciosamente,\nSetor de Atendimento ao Migrante',
    taskPromptPt:
      'Escreva um e-mail formal (4 a 6 frases) respondendo à notificação: cite o número do protocolo, informe que está enviando o comprovante atualizado em PDF com seu RNM e peça confirmação de recebimento.',
    instructions: {
      en: 'Read the formal document notice and write a polite, formal 4–6 sentence Portuguese email referencing your protocol number, confirming you attached an updated PDF proof of residence + RNM, and asking for confirmation.',
      fr: 'Lisez l’avis officiel et rédigez un e-mail formel de 4 à 6 phrases en portugais en mentionnant le numéro de protocole, l’envoi du justificatif de domicile en PDF + RNM, et en demandant confirmation de réception.',
      darija: 'Qra had l-i3lan r-rasmi w kteb email rasmi (4 tal 6 jomal) b l-portugais: dker raqm l-protocol, goul annak kat-sift comprovante jdid PDF m3a RNM, w tleb ta2kid l-istilam.',
      pt: 'Leia a notificação oficial e redija um e-mail formal de 4 a 6 frases citando o protocolo, informando o envio do comprovante atualizado em PDF + RNM e solicitando confirmação de recebimento.',
    },
    checklist: {
      en: [
        'Use a formal Brazilian greeting ("Prezada equipe," or "Prezados,")',
        'Cite the protocol number (2026-08419) clearly',
        'Confirm you are attaching an updated proof of residence (PDF) and your RNM number',
        'Politely request confirmation and close with "Atenciosamente,"',
      ],
      fr: [
        'Utiliser une formule formelle ("Prezados," / "Prezada equipe,")',
        'Citer clairement le numéro de protocole (2026-08419)',
        'Confirmer l’envoi du justificatif mis à jour (PDF) et du numéro RNM',
        'Demander une confirmation de réception et signer "Atenciosamente,"',
      ],
      darija: [
        'Bda b ta7iya rasmiya ("Prezados," wla "Prezada equipe,")',
        'Kteb raqm l-protocol (2026-08419)',
        'Akked annak m-attachi comprovante jdid PDF w raqm RNM',
        'Tleb ta2kid l-istilam w khtem b "Atenciosamente,"',
      ],
      pt: [
        'Usar saudação formal ("Prezados," ou "Prezada equipe,")',
        'Informar o número do protocolo (2026-08419)',
        'Declarar o envio do comprovante atualizado em PDF e do número do RNM',
        'Pedir confirmação de recebimento e encerrar com "Atenciosamente,"',
      ],
    },
    expectedKeywordsPt: ['prezados', 'protocolo', 'comprovante', 'residência', 'anexo', 'pdf', 'rnm', 'confirmação', 'atenciosamente'],
    modelResponsePt:
      'Prezados, bom dia. Em resposta à notificação referente ao meu processo de naturalização (Protocolo nº 2026-08419), envio em anexo o comprovante de residência atualizado em formato PDF, referente à conta de luz deste mês. Informo também que o meu número de RNM está incluído no corpo do documento para facilitar a conferência. Peço, por gentileza, a confirmação do recebimento dos arquivos e se há alguma outra pendência no processo. Muito obrigado pela atenção. Atenciosamente, [Seu Nome].',
  },
  {
    id: 'task-read-2',
    kind: 'reading',
    register: 'semi-formal',
    badge: {
      en: 'Reading → Writing',
      fr: 'Lecture → Écriture',
      darija: 'Qra → Kteb',
      pt: 'Leitura → Escrita',
    },
    title: {
      en: 'Condomínio Rules & Hall Booking',
      fr: 'Règlement et réservation de salle',
      darija: 'Qawanin l-3imara w 7ajz s-sala',
      pt: 'Aviso de regras e reserva do salão',
    },
    contextLabel: {
      en: 'Daily Life · Administration Message',
      fr: 'Vie quotidienne · Administration',
      darija: 'L-7ayat l-yawmiya · L-idara',
      pt: 'Dia a dia · Mensagem à administração',
    },
    sourceSenderPt: 'Administração — Residencial Bela Vista',
    sourceSubjectPt: 'Comunicado: Uso do Salão de Festas e Horário de Silêncio',
    sourceTextPt:
      'COMUNICADO AOS MORADORES:\n1. O salão de festas deve ser reservado com pelo menos 7 dias de antecedência junto à administração.\n2. É obrigatório enviar a lista de convidados até 24 horas antes do evento para a portaria.\n3. Lembramos que a Lei do Silêncio começa rigorosamente às 22h.\n4. A taxa de limpeza do espaço é de R$ 80,00, paga via boleto ou Pix.',
    taskPromptPt:
      'Escreva uma mensagem à administração (4 a 6 frases) pedindo a reserva do salão de festas para um almoço em família no próximo mês, confirmando que vai enviar a lista de convidados, respeitar o silêncio e pagar a taxa via Pix.',
    instructions: {
      en: 'Read the building notice and write a 4–6 sentence message to the administration requesting to book the party hall for a family gathering, confirming you will send the guest list, respect the 22:00 quiet rule, and pay the R$ 80 fee via Pix.',
      fr: 'Lisez le règlement de l’immeuble et écrivez un message de 4 à 6 phrases à l’administration pour réserver la salle de fête pour un déjeuner familial, en confirmant la liste d’invités, le calme après 22h et le paiement de R$ 80 par Pix.',
      darija: 'Qra had l-i3lan dyal l-3imara w kteb risala (4 tal 6 jomal) l l-idara kat-tleb fiha 7ajz s-sala l chi ghda 3a2ili, kat-akked list d-dyaf, l-houdo2 m3a 22h, w khlas R$ 80 b Pix.',
      pt: 'Leia o comunicado do prédio e escreva uma mensagem de 4 a 6 frases solicitando a reserva do salão, confirmando o envio da lista de convidados, o respeito ao silêncio e o pagamento da taxa via Pix.',
    },
    checklist: {
      en: [
        'Greet the administration and state your apartment number',
        'Request a specific date (at least 7 days ahead) for a family lunch/gathering',
        'Confirm you will send the guest list 24h in advance and follow the 22:00 quiet rule',
        'Ask for the Pix key to pay the R$ 80 cleaning fee',
      ],
      fr: [
        'Saluer l’administration et indiquer votre appartement',
        'Demander une date précise (au moins 7 jours à l’avance)',
        'Confirmer l’envoi de la liste des invités 24h avant et le respect des 22h',
        'Demander la clé Pix pour payer la taxe de nettoyage de R$ 80',
      ],
      darija: [
        'Sellem 3la l-idara w dker raqm d-dar',
        'Tleb tarikh mo7added (qbel b 7 ayam 3la l-aqal)',
        'Akked annak ghadi t-sift la list qbel b 24h w t-7tarem 22h',
        'Tleb clé Pix bach t-khelles R$ 80',
      ],
      pt: [
        'Cumprimentar a administração e informar o número do apartamento',
        'Solicitar uma data com antecedência mínima de 7 dias',
        'Confirmar o envio da lista de convidados 24h antes e o respeito às 22h',
        'Solicitar a chave Pix para pagar a taxa de limpeza de R$ 80',
      ],
    },
    expectedKeywordsPt: ['administração', 'reserva', 'salão', 'apartamento', 'lista', 'convidados', 'silêncio', '22h', 'taxa', 'pix'],
    modelResponsePt:
      'Olá, pessoal da administração! Sou morador do apartamento 405 e gostaria de verificar a disponibilidade do salão de festas para um almoço em família no dia 20 do próximo mês. Já li o comunicado e confirmo que vou enviar a lista de convidados para a portaria com 24 horas de antecedência. Também vamos encerrar o evento bem antes das 22h para respeitar a lei do silêncio. Vocês poderiam me informar a chave Pix para eu pagar a taxa de limpeza de R$ 80,00? Muito obrigado!',
  },
  {
    id: 'task-read-3',
    kind: 'reading',
    register: 'formal',
    badge: {
      en: 'Reading → Writing',
      fr: 'Lecture → Écriture',
      darija: 'Qra → Kteb',
      pt: 'Leitura → Escrita',
    },
    title: {
      en: 'Course / Job Orientation Email',
      fr: 'E-mail d’orientation (cours / emploi)',
      darija: 'Email dyal moqabala wla takwin',
      pt: 'Convite de orientação (curso / vaga)',
    },
    contextLabel: {
      en: 'Career & Study · Professional Email',
      fr: 'Carrière et études · E-mail pro',
      darija: 'L-khedma w l-qraya · Email mihani',
      pt: 'Trabalho e estudo · E-mail profissional',
    },
    sourceSenderPt: 'Coordenação de Integração — Instituto Paulista de Formação',
    sourceSubjectPt: 'Convite: Entrevista e aula inaugural do curso gratuito de qualificação',
    sourceTextPt:
      'Olá, candidato(a)!\nSua pré-inscrição para o nosso curso gratuito de Gestão e Atendimento ao Cliente foi aprovada. A reunião de orientação acontecerá na próxima terça-feira, às 14h, na unidade Centro (Rua Augusta, 420).\nPor favor, responda a este e-mail confirmando a sua presença, contando em poucas linhas a sua experiência anterior e avisando se precisa de alguma informação sobre o local ou os documentos para a matrícula.\nAbraços,\nEquipe de Coordenação',
    taskPromptPt:
      'Responda ao e-mail (4 a 6 frases) confirmando sua presença na terça-feira às 14h, apresentando brevemente sua experiência ou interesse no curso e fazendo uma pergunta sobre os documentos para a matrícula.',
    instructions: {
      en: 'Read the invitation email and write a polite 4–6 sentence reply in Portuguese confirming you will attend Tuesday at 14:00, briefly introducing your background/interest, and asking which documents to bring for enrollment.',
      fr: 'Lisez l’e-mail d’invitation et rédigez une réponse polie de 4 à 6 phrases en portugais confirmant votre présence mardi à 14h, présentant brièvement votre parcours et demandant quels documents apporter pour l’inscription.',
      darija: 'Qra had l-email w kteb jawab m2addeb (4 tal 6 jomal) b l-portugais kat-akked fih l-7odor nhar t-tlat m3a 14h, kat-qaddem fih khibrtk b khtisar, w kat-swwel 3la l-wraq dyal t-tasjil.',
      pt: 'Leia o e-mail de convite e escreva uma resposta educada de 4 a 6 frases confirmando presença na terça às 14h, resumindo sua experiência e perguntando sobre os documentos necessários para a matrícula.',
    },
    checklist: {
      en: [
        'Greet the coordination team and thank them for approving your pre-registration',
        'Confirm attendance on Tuesday at 14:00 at Rua Augusta, 420',
        'Share 1–2 sentences about your previous experience or motivation',
        'Ask which documents (e.g., RNM, CPF, proof of address) to bring for enrollment',
      ],
      fr: [
        'Saluer l’équipe et remercier pour la pré-inscription',
        'Confirmer la présence mardi à 14h',
        'Résumer votre expérience ou motivation en 1–2 phrases',
        'Demander quels documents apporter pour l’inscription (RNM, CPF)',
      ],
      darija: [
        'Sellem 3la l-fariq w chkerhoum 3la l-qoboul',
        'Akked l-7odor nhar t-tlat m3a 14h',
        'Hder b khtisar 3la khibrtk wla 3lach bghiti had l-cours',
        'Swwel ach mn wraq khassek tjib (RNM, CPF)',
      ],
      pt: [
        'Cumprimentar a coordenação e agradecer pela aprovação',
        'Confirmar presença na terça-feira às 14h',
        'Apresentar brevemente sua experiência ou motivação',
        'Perguntar quais documentos levar para a matrícula (RNM, CPF)',
      ],
    },
    expectedKeywordsPt: ['coordenação', 'obrigado', 'obrigada', 'confirmo', 'presença', 'terça', '14h', 'experiência', 'documentos', 'matrícula'],
    modelResponsePt:
      'Olá, equipe de coordenação! Muito obrigado pela ótima notícia sobre a aprovação da minha pré-inscrição. Confirmo a minha presença na reunião de orientação na próxima terça-feira, às 14h, na unidade da Rua Augusta. Já trabalhei com atendimento ao público anteriormente e tenho muito interesse em aprimorar meus conhecimentos aqui no Brasil. Gostaria apenas de confirmar se devo levar meu RNM, CPF e comprovante de residência para agilizar a matrícula. Atenciosamente, [Seu Nome].',
  },
];
