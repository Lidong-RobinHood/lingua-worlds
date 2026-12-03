// LANGUAGE_PACK_SPEC §3.4 (speech), §3.12 (error taxonomy) and §3.14 (AI profile) for the ES pilot.
// Status: AI-drafted, unreviewed (owner review pending). Castilian forms, vosotros, tú with peers.
import type { AiProfile, ErrorTaxonomy, LanguagePack } from '@lw/core';

export const errors: ErrorTaxonomy = {
  tags: {
    ACC: { group: 'ACC', label: { en: 'written accent (tilde)', de: 'Akzent (Tilde)', zh: '重音符号' } },
    'SER-ESTAR': { group: 'GR', label: { en: 'ser vs estar', de: 'ser oder estar', zh: 'ser 与 estar' } },
    'POR-PARA': { group: 'GR', label: { en: 'por vs para', de: 'por oder para', zh: 'por 与 para' } },
    'PRET-IMPF': { group: 'GR', label: { en: 'preterite vs imperfect', de: 'Indefinido oder Imperfekt', zh: '简单过去时与未完成过去时' } },
    'AGR-GN': { group: 'GR', label: { en: 'gender/number agreement', de: 'Angleichung Genus/Numerus', zh: '性数一致' } },
    'GR-conj': { group: 'GR', label: { en: 'verb form', de: 'Verbform', zh: '动词变位' } },
    'GR-pron': { group: 'GR', label: { en: 'pronoun', de: 'Pronomen', zh: '代词' } },
    'RG-TU-USTED': { group: 'RG', label: { en: 'tú / usted / vosotros', de: 'tú / usted / vosotros', zh: 'tú / usted / vosotros' } },
    'OR-spelling': { group: 'OR', label: { en: 'spelling', de: 'Rechtschreibung', zh: '拼写' } },
    'PU-inv': { group: 'PU', label: { en: '¿ ¡ opening marks', de: '¿ ¡ am Satzanfang', zh: '句首 ¿ ¡' } },
    'LX-word': { group: 'LX', label: { en: 'word choice', de: 'Wortwahl', zh: '用词' } },
    'INT-FR': { group: 'INT', label: { en: 'French interference', de: 'Einfluss aus dem Französischen', zh: '法语干扰' } },
    'INT-EN': { group: 'INT', label: { en: 'English interference', de: 'Einfluss aus dem Englischen', zh: '英语干扰' } },
    'INT-DE': { group: 'INT', label: { en: 'German interference', de: 'Einfluss aus dem Deutschen', zh: '德语干扰' } },
  },
};

export const ai: AiProfile = {
  tutorNotes: {
    fr: 'French speakers: watch false friends (embarazada, constipado), ser/estar, and the opening ¿ ¡ marks.',
    en: 'English speakers: watch ser/estar, por/para, and subject pronouns that Spanish usually drops.',
    de: 'German speakers: watch ser/estar, adjective position, and the preterite vs imperfect contrast.',
    zh: 'Chinese speakers: watch verb endings for person and tense, articles, and gender agreement.',
  },
  registerDefault: 'tú with peers, friends and family; usted with strangers in service settings and in formal emails; vosotros for a group of friends (Spain).',
  forbiddenProduction: [],
  varietyRule: 'Castilian Spanish (Spain): vosotros forms, tú with peers.',
  personas: [
    { id: 'es.persona.flatmate', name: 'Lucía', role: 'your flatmate in Madrid', register: 'casual', slangLevel: 1, goals: 'plan the weekend together', boundaries: 'friendly, no slang beyond everyday colloquial words' },
    { id: 'es.persona.receptionist', name: 'Sr. Ortega', role: 'a hotel receptionist in Sevilla', register: 'formal', slangLevel: 0, goals: 'check the guest in', boundaries: 'polite, uses usted' },
  ],
  scenarios: [
    {
      id: 'es.sc.weekend',
      personaId: 'es.persona.flatmate',
      title: 'Planes para el finde',
      situation: 'At home in the kitchen; your flatmate asks what you and your friends want to do this weekend.',
      goal: 'agree on one plan for Saturday, with a time and a place',
      targetUnitIds: ['es.gram.ES017', 'es.gram.ES019'],
      help: { en: 'Plan the weekend with your flatmate (tú, vosotros).', de: 'Plane das Wochenende mit deiner Mitbewohnerin (tú, vosotros).', zh: '和室友商量周末计划（tú、vosotros）。' },
    },
    {
      id: 'es.sc.hotel',
      personaId: 'es.persona.receptionist',
      title: 'En la recepción del hotel',
      situation: 'You arrive at a small hotel with a booking for two nights.',
      goal: 'check in and ask what time breakfast is',
      targetUnitIds: ['es.gram.ES016'],
      help: { en: 'Check in at a hotel (usted).', de: 'Im Hotel einchecken (usted).', zh: '在酒店办理入住（usted）。' },
    },
  ],
  writingTasks: [
    {
      id: 'es.w.weekend',
      prompt: 'Escribe a una amiga qué hiciste el fin de semana y qué te gustó.',
      situation: 'mensaje a una amiga',
      register: 'casual',
      targetUnitIds: ['es.gram.ES019'],
      modelAnswer: '¡Hola, Marta! El sábado fui al Retiro con mi hermano. Hacía sol y estuvimos allí toda la tarde. Me gustó mucho el lago. ¿Y tú, qué tal el finde?',
      help: { en: 'A short message to a friend about your weekend (tú).', de: 'Eine kurze Nachricht an eine Freundin über dein Wochenende (tú).', zh: '给朋友写一条关于周末的短信（tú）。' },
    },
    {
      id: 'es.w.hotel',
      prompt: 'Escribe un correo al hotel: pregunta si tienen una habitación doble para el viernes.',
      situation: 'correo formal a un hotel',
      register: 'formal',
      targetUnitIds: ['es.gram.ES016'],
      modelAnswer: 'Estimados señores: Quisiera saber si tienen una habitación doble libre para el viernes 12. ¿Podrían indicarme también el precio? Muchas gracias. Un saludo cordial.',
      help: { en: 'A formal email to a hotel (usted).', de: 'Eine formelle E-Mail an ein Hotel (usted).', zh: '给酒店写一封正式邮件（usted）。' },
    },
  ],
  correctionExamples: [],
};

/** §3.4: only items where a typical learner error changes the recognised words (never tilde-only differences). */
export const speech: NonNullable<LanguagePack['speech']> = {
  transcriptSensitive: ['es.lexeme.abrigo', 'es.lexeme.abuela', 'es.lexeme.agua', 'es.lexeme.ahora', 'es.lexeme.abierto'],
  note: 'AI-drafted starter list (lexical items); the owner checks it with the speech-recognition check before STT grading counts.',
};
