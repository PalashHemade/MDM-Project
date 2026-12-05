export type UiLanguage = "de" | "en";

export const UI_LANG_COOKIE = "ui_lang";

type EnumLabels<K extends string> = Record<K, string>;

export interface Dictionary {
  brand: { tagline: string };
  nav: {
    dashboard: string;
    profile: string;
    cv: string;
    jobs: string;
    companies: string;
    prep: string;
    interview: string;
    history: string;
    german: string;
    progress: string;
    soon: string;
    sectionMain: string;
    sectionSoon: string;
    comingLater: string;
  };
  enums: {
    cefr: EnumLabels<"NONE" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2">;
    targetLocation: EnumLabels<"GERMANY" | "ABROAD" | "OPEN">;
    targetCompanyType: EnumLabels<"GERMAN_COMPANY" | "INTERNATIONAL" | "OPEN">;
    difficulty: EnumLabels<"BEGINNER" | "INTERMEDIATE" | "ADVANCED">;
    interviewType: EnumLabels<"GENERAL" | "GERMANY_FOCUSED" | "COMPANY_FOCUSED" | "JOB_FOCUSED">;
    language: EnumLabels<"DE" | "EN">;
    jobField: EnumLabels<
      "software_it" | "data_ai" | "mechanical" | "electrical" | "civil" | "business_finance" | "marketing_sales" | "healthcare" | "logistics"
    >;
  };
  dashboard: {
    greetingTitle: (name: string) => string;
    greetingSub: string;
    heroBadge: string;
    startInterview: string;
    uploadCv: string;
    profileCompletion: string;
    germanLevel: string;
    targetLocation: string;
    scoresTitle: string;
    noDataYet: string;
    scoresSoon: string;
    completeProfileTitle: string;
    completeProfileSub: string;
    completeProfileCta: string;
    nextStepsTitle: string;
    stepBasics: string;
    stepLanguages: string;
    stepTarget: string;
    stepGoals: string;
    allDone: string;
    quickTitle: string;
    quickInterviewTitle: string;
    quickInterviewSub: string;
    quickCvTitle: string;
    quickCvSub: string;
    quickProfileTitle: string;
    quickProfileSub: string;
    logout: string;
    latestTitle: string;
    latestOpen: string;
    latestUnrated: string;
    latestEmpty: string;
    startFirst: string;
    progressTitle: string;
    progressSub: string;
    progressNeedMore: string;
    progressEmpty: string;
    showTable: string;
    tableDate: string;
    levelScoreLabel: string;
    weakestTitle: string;
    weakestAvg: string;
    weakestAvgOne: string;
    continueTitle: string;
    continueMeta: string;
    continueCta: string;
    completedCount: string;
    topJobsTitle: string;
    topJobsEmpty: string;
    topJobsAll: string;
  };
  history: {
    title: string;
    subtitle: string;
    empty: string;
    emptyCta: string;
    colDate: string;
    colInterview: string;
    colAnswers: string;
    colStatus: string;
    colScore: string;
    status: { rated: string; unrated: string; tooShort: string; unfinished: string; cancelled: string };
    open: string;
    continue: string;
    rate: string;
    loadMore: string;
    delete: string;
    deleteConfirm: string;
    deleteYes: string;
    deleteNo: string;
    deleting: string;
    deleteError: string;
    practiceLabel: string;
    backToHistory: string;
    jobReadyShort: string;
  };
  profile: {
    title: string;
    subtitle: string;
    sectionBasics: string;
    sectionLanguages: string;
    sectionGoals: string;
    name: string;
    currentCountry: string;
    degree: string;
    university: string;
    germanLevel: string;
    englishLevel: string;
    targetLocation: string;
    targetCompanyType: string;
    careerGoals: string;
    careerGoalsPlaceholder: string;
    save: string;
    saving: string;
    saved: string;
    saveError: string;
    sectionJobs: string;
    jobFieldsLabel: string;
    jobFieldsHint: string;
    jobFieldsSuggested: string;
    preferredCities: string;
    preferredCitiesHint: string;
  };
  jobs: {
    title: string;
    subtitle: string;
    updatedDaily: string;
    lastUpdate: string;
    chooseFieldTitle: string;
    chooseFieldText: string;
    chooseFieldCta: string;
    filterField: string;
    filterAllFields: string;
    filterCity: string;
    filterCityPlaceholder: string;
    filterRemote: string;
    filterVisa: string;
    filterGermanFit: string;
    filterApply: string;
    resultCount: string;
    empty: string;
    emptyFiltered: string;
    match: string;
    remote: string;
    visa: string;
    germanNone: string;
    germanPreferred: string;
    germanLevel: string;
    via: string;
    showMore: string;
    back: string;
    toPosting: string;
    practiceSoon: string;
    soon: string;
    breakdownTitle: string;
    partSkills: string;
    partLanguage: string;
    partLocation: string;
    partExperience: string;
    matchedSkills: string;
    missingSkills: string;
    noSkillsFound: string;
    descriptionTitle: string;
    salary: string;
    posted: string;
    sourceNote: string;
    aiBadge: string;
    aiRatingTitle: string;
    aiRating: string;
    aiUnavailable: string;
    aiLimit: string;
    aiRetry: string;
    aiPending: string;
    quickCheckTitle: string;
    partLocationVisa: string;
    practiceTitle: string;
    practiceSub: string;
    practiceLanguage: string;
    practiceDifficulty: string;
    practiceStart: string;
    practiceStarting: string;
    practiceError: string;
  };
  interviewSetup: {
    title: string;
    subtitle: string;
    difficultyLabel: string;
    difficultyHint: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    typeLabel: string;
    typeHint: string;
    general: string;
    generalSub: string;
    germanyFocused: string;
    germanyFocusedSub: string;
    companyFocused: string;
    companyFocusedSub: string;
    jobFocused: string;
    jobFocusedSub: string;
    jobFocusedCta: string;
    companyFocusedCta: string;
    roleLabel: string;
    roleHint: string;
    rolePlaceholder: string;
    languageLabel: string;
    languageHint: string;
    german: string;
    english: string;
    startButton: string;
    starting: string;
    tipsTitle: string;
    tip1: string;
    tip2: string;
    tip3: string;
    soon: string;
    errorGeneric: string;
  };
  interview: {
    title: string;
    interviewer: string;
    you: string;
    questionLabel: string;
    // Plain strings ("{n}" is replaced): this object is passed to a client component, so no functions.
    answeredOne: string;
    answeredMany: string;
    answerPlaceholder: string;
    answerHint: string;
    submitButton: string;
    submitting: string;
    thinking: string;
    completeTitle: string;
    completeSub: string;
    backToDashboard: string;
    newInterview: string;
    practisingFor: string;
    roleMeta: string;
    endButton: string;
    endTitle: string;
    endFinish: string;
    endFinishHint: string;
    endCancel: string;
    endCancelHint: string;
    endNeedMore: string;
    endKeep: string;
    endError: string;
    cancelledTitle: string;
    cancelledSub: string;
    practiceMeta: string;
    modeSpeak: string;
    modeType: string;
    recordStart: string;
    recordStop: string;
    recording: string;
    recordHint: string;
    transcribing: string;
    reviewTitle: string;
    reviewHint: string;
    uncertain: string;
    rerecord: string;
    heardNothing: string;
    micDenied: string;
    micUnsupported: string;
    speechUnavailable: string;
    readAloud: string;
    autoRead: string;
    viewJob: string;
    errorGeneric: string;
  };
  feedback: {
    title: string;
    evaluating: string;
    evaluatingSub: string;
    unavailable: string;
    retry: string;
    tooShort: string;
    levelScoreLabel: string;
    jobReadyLabel: string;
    jobReadyHint: string;
    bands: { excellent: string; good: string; onTrack: string; practice: string };
    answeredLabel: string;
    categoriesTitle: string;
    categories: { intent: string; grammar: string; vocabulary: string; structure: string; register: string };
    strengthsTitle: string;
    recommendationsTitle: string;
    correctionsTitle: string;
    youSaid: string;
    better: string;
    correctionTypes: { grammar: string; word_order: string; wording: string; register: string };
    noCorrections: string;
    repeatedTitle: string;
    repeatedHint: string;
    tipsTitle: string;
    tipBasedOn: string;
    review: { title: string; sub: string; why: string; result: string; followUp: string };
    delivery: {
      title: string;
      note: string;
      pace: string;
      fillers: string;
      pauses: string;
      paceValue: string;
      paceRange: string;
      paceSlow: string;
      paceFast: string;
      paceGood: string;
      fillersValue: string;
      fillersHigh: string;
      fillersGood: string;
      fillersNotDetected: string;
      fillerItem: string;
      tooShort: string;
      pausesValue: string;
      pausesHigh: string;
      pausesGood: string;
      unclearTitle: string;
      perAnswerTitle: string;
      question: string;
      wpmShort: string;
      fillersShort: string;
      longPausesShort: string;
    };
  };
  companies: {
    title: string;
    subtitle: string;
    moreSoon: string;
    filterAll: string;
    openGuide: string;
    lastScore: string;
    practised: string;
    headquarters: string;
    back: string;
    aboutTitle: string;
    lookForTitle: string;
    processTitle: string;
    germanTitle: string;
    tipsTitle: string;
    phrasesTitle: string;
    phrasesHint: string;
    questionsTitle: string;
    questionsBadge: string;
    questionsNote: string;
    sourcesTitle: string;
    checked: string;
    officialLabel: string;
    adviceLabel: string;
    legend: string;
    practiceTitle: string;
    practiceSub: string;
    disclaimer: string;
    viewGuide: string;
    industries: { automotive: string; technology: string; software: string; finance: string; pharma: string; consumer: string; logistics: string };
    germanBadges: { required: string; jobAd: string; englishOk: string; notStated: string; };
  };
  progressPage: {
    title: string;
    subtitle: string;
    kpiRated: string;
    kpiAvg: string;
    kpiChange: string;
    kpiBest: string;
    kpiSpoken: string;
    kpiDrills: string;
    chartTitle: string;
    categoriesTitle: string;
    categoriesSub: string;
    trendNew: string;
    mistakesTitle: string;
    mistakesSub: string;
    mistakesEmpty: string;
    speakingTitle: string;
    speakingSub: string;
    speakingEmpty: string;
    empty: string;
    emptyCta: string;
    practiceCta: string;
    listTitle: string;
    needMore: string;
    openDetails: string;
  };
  practice: {
    title: string;
    subtitle: string;
    empty: string;
    emptyCta: string;
    weakTitle: string;
    avgLabel: string;
    focusStart: string;
    focusStarting: string;
    focusHint: string;
    focusError: string;
    drillTitle: string;
    drillSub: string;
    drillStart: string;
    drillEmpty: string;
    youSaid: string;
    yourVersion: string;
    placeholder: string;
    check: string;
    correctMsg: string;
    almostMsg: string;
    explanationLabel: string;
    next: string;
    markCorrect: string;
    skip: string;
    resultTitle: string;
    resultScore: string;
    again: string;
    saving: string;
    saveError: string;
    progressOf: string;
    lastDrill: string;
    languageLabel: string;
    focusWhy: { intent: string; grammar: string; vocabulary: string; structure: string; register: string; };
  };
  auth: {
    email: string;
    password: string;
    passwordHint: string;
    fullName: string;
    logIn: string;
    loginSubtitle: string;
    createAccount: string;
    signupSubtitle: string;
    noAccount: string;
    haveAccount: string;
    loggingIn: string;
    creatingAccount: string;
    errorGeneric: string;
    panelTitle: string;
    panelSub: string;
    panelPoint1: string;
    panelPoint2: string;
    panelPoint3: string;
  };
  landing: {
    welcome: string;
    navFeatures: string;
    navSteps: string;
    cardTitle: string;
    trust1: string;
    trust2: string;
    trust3: string;
    badge: string;
    tagline: string;
    subtitle: string;
    createAccount: string;
    logIn: string;
    statQuestions: string;
    statLanguages: string;
    statCategories: string;
    featuresTitle: string;
    featuresSub: string;
    f1Title: string;
    f1Sub: string;
    f2Title: string;
    f2Sub: string;
    f3Title: string;
    f3Sub: string;
    f4Title: string;
    f4Sub: string;
    stepsTitle: string;
    s1Title: string;
    s1Sub: string;
    s2Title: string;
    s2Sub: string;
    s3Title: string;
    s3Sub: string;
    ctaTitle: string;
    ctaSub: string;
    footer: string;
    previewQuestion: string;
    previewAnswer: string;
    previewFollowUp: string;
  };
  cv: {
    title: string;
    subtitle: string;
    uploadLabel: string;
    uploadHint: string;
    chooseFile: string;
    noFileChosen: string;
    analyzeButton: string;
    analyzing: string;
    orDivider: string;
    manualEntry: string;
    manualEntrySub: string;
    existingTitle: string;
    noExistingData: string;
    reviewTitle: string;
    reviewSubtitle: string;
    degree: string;
    university: string;
    experiencesTitle: string;
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    present: string;
    description: string;
    projectsTitle: string;
    projectTitle: string;
    technologies: string;
    skillsTitle: string;
    skillName: string;
    hobbiesTitle: string;
    interestsTitle: string;
    replaceNote: string;
    missingStartDate: string;
    suggestionsTitle: string;
    removeEntry: string;
    addEntry: string;
    back: string;
    applyButton: string;
    applying: string;
    appliedSuccess: string;
    errorGeneric: string;
  };
}

export const dictionaries: Record<UiLanguage, Dictionary> = {
  de: {
    brand: { tagline: "Your Guide to Working in Germany" },
    nav: {
      dashboard: "Übersicht",
      profile: "Mein Profil",
      cv: "Lebenslauf",
      jobs: "Jobs finden",
      companies: "Firmen",
      prep: "Schwächen üben",
      interview: "KI-Interview",
      history: "Verlauf",
      german: "Deutsch lernen",
      progress: "Fortschritt",
      soon: "Bald",
      sectionMain: "Bereiche",
      sectionSoon: "Demnächst",
      comingLater: "Kommt in einer späteren Phase",
    },
    enums: {
      cefr: { NONE: "Keine Kenntnisse", A1: "A1", A2: "A2", B1: "B1", B2: "B2", C1: "C1", C2: "C2" },
      targetLocation: { GERMANY: "Deutschland", ABROAD: "Ausland", OPEN: "Noch offen" },
      targetCompanyType: { GERMAN_COMPANY: "Deutsche Firma", INTERNATIONAL: "Internationale Firma", OPEN: "Noch offen" },
      difficulty: { BEGINNER: "Anfänger", INTERMEDIATE: "Mittel", ADVANCED: "Fortgeschritten" },
      interviewType: {
        GENERAL: "Allgemein",
        GERMANY_FOCUSED: "Deutschland-Fokus",
        COMPANY_FOCUSED: "Firmen-Fokus",
        JOB_FOCUSED: "Job-Fokus",
      },
      language: { DE: "Deutsch", EN: "Englisch" },
      jobField: {
        software_it: "Software & IT",
        data_ai: "Data & KI",
        mechanical: "Maschinenbau",
        electrical: "Elektrotechnik",
        civil: "Bauingenieurwesen",
        business_finance: "Wirtschaft & Finanzen",
        marketing_sales: "Marketing & Vertrieb",
        healthcare: "Pflege & Gesundheit",
        logistics: "Logistik & Einkauf",
      },
    },
    dashboard: {
      greetingTitle: (name: string) => `Hallo, ${name}!`,
      greetingSub: "Willkommen zurück. Übe heute ein Interview oder ergänze dein Profil.",
      heroBadge: "Dein Weg in den deutschen Arbeitsmarkt",
      startInterview: "Interview starten",
      uploadCv: "Lebenslauf hochladen",
      profileCompletion: "Profil vollständig",
      germanLevel: "Deutschniveau",
      targetLocation: "Zielregion",
      scoresTitle: "Interview-Auswertung",
      noDataYet: "Noch keine Daten",
      scoresSoon: "Bewertungen kommen in einer späteren Phase.",
      completeProfileTitle: "Profil vervollständigen",
      completeProfileSub: "Fehlende Angaben ergänzen",
      completeProfileCta: "Öffnen",
      nextStepsTitle: "Nächste Schritte",
      stepBasics: "Land, Abschluss und Universität angeben",
      stepLanguages: "Deutsch- und Englischniveau wählen",
      stepTarget: "Zielregion und Firmentyp festlegen",
      stepGoals: "Karriereziele beschreiben",
      allDone: "Alles erledigt — dein Profil ist bereit.",
      quickTitle: "Schnellzugriff",
      quickInterviewTitle: "KI-Interview",
      quickInterviewSub: "Übe ein HR-Gespräch mit Rückfragen.",
      quickCvTitle: "Lebenslauf",
      quickCvSub: "Hochladen, prüfen und ins Profil übernehmen.",
      quickProfileTitle: "Mein Profil",
      quickProfileSub: "Sprachniveau, Ziele und Hintergrund.",
      logout: "Abmelden",
      latestTitle: "Letztes Ergebnis",
      latestOpen: "Auswertung öffnen",
      latestUnrated: "Noch nicht ausgewertet — öffne das Interview.",
      latestEmpty: "Noch kein Interview abgeschlossen.",
      startFirst: "Erstes Interview starten",
      progressTitle: "Fortschritt",
      progressSub: "Job-ready-Wert deiner letzten Interviews",
      progressNeedMore: "Schließe noch ein Interview ab, um deinen Verlauf zu sehen.",
      progressEmpty: "Noch keine bewerteten Interviews in dieser Sprache.",
      showTable: "Als Tabelle anzeigen",
      tableDate: "Datum",
      levelScoreLabel: "Level-Wert",
      weakestTitle: "Dein Schwerpunkt",
      weakestAvg: "⌀ {avg} aus {n} Interviews",
      weakestAvgOne: "⌀ {avg} aus 1 Interview",
      continueTitle: "Du hast ein unfertiges Interview",
      continueMeta: "{n} Fragen beantwortet",
      continueCta: "Weitermachen",
      completedCount: "{n} Interviews abgeschlossen",
      topJobsTitle: "Deine Top-Jobs",
      topJobsEmpty: "Wähle ein Berufsfeld, um passende Jobs zu sehen.",
      topJobsAll: "Alle Jobs ansehen",
    },
    history: {
      title: "Verlauf",
      subtitle: "Alle deine Übungsinterviews mit Ergebnis und Auswertung.",
      empty: "Du hast noch kein Interview geübt.",
      emptyCta: "Erstes Interview starten",
      colDate: "Datum",
      colInterview: "Interview",
      colAnswers: "Antworten",
      colStatus: "Status",
      colScore: "Ergebnis",
      status: { rated: "Bewertet", unrated: "Nicht bewertet", tooShort: "Zu kurz", unfinished: "Unfertig", cancelled: "Abgebrochen" },
      open: "Ansehen",
      continue: "Weitermachen",
      rate: "Auswerten",
      loadMore: "Mehr laden",
      delete: "Löschen",
      deleteConfirm: "Wirklich löschen?",
      deleteYes: "Ja, löschen",
      deleteNo: "Nein",
      deleting: "Wird gelöscht …",
      deleteError: "Löschen fehlgeschlagen.",
      practiceLabel: "Übung: {focus}",
      backToHistory: "Zurück zum Verlauf",
      jobReadyShort: "Job-ready",
    },
    profile: {
      title: "Mein Profil",
      subtitle: "Diese Angaben personalisieren deine Interviews.",
      sectionBasics: "Persönliche Angaben",
      sectionLanguages: "Sprachen",
      sectionGoals: "Ziele",
      name: "Name",
      currentCountry: "Aktuelles Land",
      degree: "Abschluss",
      university: "Universität",
      germanLevel: "Deutschniveau",
      englishLevel: "Englischniveau",
      targetLocation: "Zielregion",
      targetCompanyType: "Zielfirmentyp",
      careerGoals: "Karriereziele",
      careerGoalsPlaceholder: "Zum Beispiel: Backend-Entwicklerin in Berlin in den nächsten zwei Jahren.",
      save: "Speichern",
      saving: "Wird gespeichert …",
      saved: "Gespeichert.",
      saveError: "Speichern fehlgeschlagen. Bitte versuche es erneut.",
      sectionJobs: "Berufsfeld & Wunschorte",
      jobFieldsLabel: "Berufsfeld",
      jobFieldsHint: "Wähle bis zu 2 Bereiche. Du siehst nur Jobs aus diesen Bereichen.",
      jobFieldsSuggested: "Vorschlag aus deinem Lebenslauf",
      preferredCities: "Wunschorte (Komma-getrennt)",
      preferredCitiesHint: "Zum Beispiel: Berlin, München. Jobs dort bekommen mehr Punkte.",
    },
    jobs: {
      title: "Jobs finden",
      subtitle: "Passende Stellen in Deutschland — sortiert nach deiner Übereinstimmung.",
      updatedDaily: "Täglich aktualisiert",
      lastUpdate: "zuletzt",
      chooseFieldTitle: "Wähle zuerst dein Berufsfeld",
      chooseFieldText: "Damit wir dir nur passende Jobs zeigen, wähle in deinem Profil bis zu 2 Berufsfelder.",
      chooseFieldCta: "Berufsfeld wählen",
      filterField: "Bereich",
      filterAllFields: "Alle meine Bereiche",
      filterCity: "Ort",
      filterCityPlaceholder: "z. B. Berlin",
      filterRemote: "Remote möglich",
      filterVisa: "Visum-Unterstützung",
      filterGermanFit: "Passend zu meinem Deutsch",
      filterApply: "Filtern",
      resultCount: "{n} passende Stellen",
      empty: "Noch keine Jobs in deinen Bereichen. Die Liste wird jeden Tag neu geladen.",
      emptyFiltered: "Keine Treffer mit diesen Filtern.",
      match: "Übereinstimmung",
      remote: "Remote",
      visa: "Visum",
      germanNone: "Kein Deutsch nötig",
      germanPreferred: "Deutsch von Vorteil",
      germanLevel: "Deutsch {level}",
      via: "über",
      showMore: "Mehr anzeigen",
      back: "Zurück zu den Jobs",
      toPosting: "Zur Stelle",
      practiceSoon: "Für diesen Job üben",
      soon: "Bald",
      breakdownTitle: "Deine Übereinstimmung",
      partSkills: "Skills",
      partLanguage: "Deutsch",
      partLocation: "Ort",
      partExperience: "Erfahrung",
      matchedSkills: "Deine passenden Skills",
      missingSkills: "In der Anzeige, aber nicht in deinem Profil",
      noSkillsFound: "Keine bekannten Skills gefunden.",
      descriptionTitle: "Stellenbeschreibung",
      salary: "Gehalt",
      posted: "Veröffentlicht",
      sourceNote: "Diese Stelle stammt von {source}. Du bewirbst dich direkt dort.",
      aiBadge: "KI",
      aiRatingTitle: "KI-Bewertung",
      aiRating: "Die KI bewertet diese Stelle für dich …",
      aiUnavailable: "Die KI-Bewertung ist gerade nicht verfügbar.",
      aiLimit: "Tageslimit für KI-Bewertungen erreicht. Morgen geht es weiter.",
      aiRetry: "Erneut versuchen",
      aiPending: "Die KI bewertet gerade deine Top-Jobs. In wenigen Sekunden aktualisiert sich die Liste.",
      quickCheckTitle: "Schnell-Check (Stichwörter)",
      partLocationVisa: "Ort & Visum",
      practiceTitle: "Für diesen Job üben",
      practiceSub: "Ein KI-Interview mit deinem Lebenslauf und genau dieser Stellenanzeige.",
      practiceLanguage: "Sprache",
      practiceDifficulty: "Schwierigkeit",
      practiceStart: "Übungsinterview starten",
      practiceStarting: "Wird gestartet …",
      practiceError: "Das Interview konnte nicht gestartet werden. Bitte versuche es erneut.",
    },
    interviewSetup: {
      title: "Interview einrichten",
      subtitle: "Wähle Sprache, Schwierigkeit und Interviewtyp für dein Übungsgespräch.",
      difficultyLabel: "Schwierigkeit",
      difficultyHint: "Bestimmt, wie anspruchsvoll die Fragen sind.",
      beginner: "Anfänger",
      intermediate: "Mittel",
      advanced: "Fortgeschritten",
      typeLabel: "Interviewtyp",
      typeHint: "Worauf soll sich das Gespräch konzentrieren?",
      general: "Allgemein",
      generalSub: "Klassische HR-Fragen",
      germanyFocused: "Deutschland-Fokus",
      germanyFocusedSub: "Umzug, Kultur, Motivation",
      companyFocused: "Firmen-Fokus",
      companyFocusedSub: "30 Top-Arbeitgeber – von Mercedes-Benz bis Lufthansa",
      jobFocused: "Job-Fokus",
      jobFocusedSub: "Mit deinem Lebenslauf und einer Stellenanzeige",
      jobFocusedCta: "Stelle unter „Jobs finden“ wählen",
      companyFocusedCta: "Firma unter „Firmen“ wählen",
      roleLabel: "Deine Rolle",
      roleHint: "Für welche Rolle übst du? Aus deinem Lebenslauf übernommen – du kannst sie ändern.",
      rolePlaceholder: "z. B. Software-Entwickler, Konstrukteur",
      languageLabel: "Interviewsprache",
      languageHint: "In dieser Sprache stellt der Interviewer seine Fragen.",
      german: "Deutsch",
      english: "Englisch",
      startButton: "Interview starten",
      starting: "Wird gestartet …",
      tipsTitle: "So funktioniert es",
      tip1: "Der Interviewer stellt eine Frage nach der anderen.",
      tip2: "Bei kurzen oder vagen Antworten fragt er nach — wie im echten Gespräch.",
      tip3: "Er kennt deinen Lebenslauf und bezieht sich darauf.",
      soon: "Bald",
      errorGeneric: "Das Interview konnte nicht gestartet werden. Bitte versuche es erneut.",
    },
    interview: {
      title: "Übungsinterview",
      interviewer: "HR-Interviewer",
      you: "Du",
      questionLabel: "Frage",
      answeredOne: "1 Frage beantwortet",
      answeredMany: "{n} Fragen beantwortet",
      answerPlaceholder: "Schreibe deine Antwort hier …",
      answerHint: "Tipp: Nenne ein konkretes Beispiel.",
      submitButton: "Antwort senden",
      submitting: "Wird gesendet …",
      thinking: "Der Interviewer denkt nach …",
      completeTitle: "Interview abgeschlossen",
      completeSub: "Gut gemacht! Hier ist deine Auswertung.",
      backToDashboard: "Zurück zur Übersicht",
      newInterview: "Neues Interview",
      practisingFor: "Übung für",
      roleMeta: "Rolle: {role}",
      endButton: "Interview beenden",
      endTitle: "Interview beenden?",
      endFinish: "Beenden & auswerten",
      endFinishHint: "Du bekommst die Auswertung für deine {n} Antworten.",
      endCancel: "Ohne Auswertung abbrechen",
      endCancelHint: "Wird als „Abgebrochen“ gespeichert – du kannst es später löschen.",
      endNeedMore: "Für eine Auswertung brauchst du mindestens {min} Antworten (bisher {n}).",
      endKeep: "Weiter üben",
      endError: "Das hat nicht geklappt. Bitte versuche es erneut.",
      cancelledTitle: "Interview abgebrochen",
      cancelledSub: "Dieses Interview wurde ohne Auswertung beendet.",
      practiceMeta: "Übung: {focus}",
      modeSpeak: "Sprechen",
      modeType: "Schreiben",
      recordStart: "Antwort aufnehmen",
      recordStop: "Tippe zum Beenden",
      recording: "Aufnahme läuft",
      recordHint: "Sprich deine Antwort laut — max. 3 Minuten.",
      transcribing: "Deine Antwort wird erkannt …",
      reviewTitle: "So haben wir dich verstanden",
      reviewHint: "Korrigiere falsch erkannte Wörter und sende dann deine Antwort.",
      uncertain: "Unsicher erkannt:",
      rerecord: "Neu aufnehmen",
      heardNothing: "Wir haben nichts verstanden. Sprich etwas lauter und versuche es noch einmal.",
      micDenied: "Kein Zugriff auf das Mikrofon. Du kannst deine Antwort stattdessen tippen.",
      micUnsupported: "Dein Browser kann keine Audioaufnahmen machen. Bitte tippe deine Antwort.",
      speechUnavailable: "Die Spracherkennung ist gerade nicht verfügbar. Bitte tippe deine Antwort.",
      readAloud: "Frage vorlesen",
      autoRead: "Fragen vorlesen",
      viewJob: "Stelle ansehen",
      errorGeneric: "Deine Antwort konnte nicht gesendet werden. Bitte versuche es erneut.",
    },
    feedback: {
      title: "Deine Auswertung",
      evaluating: "Dein Interview wird ausgewertet …",
      evaluatingSub: "Das dauert nur ein paar Sekunden.",
      unavailable: "Die Auswertung ist gerade nicht verfügbar.",
      retry: "Erneut versuchen",
      tooShort: "Dieses Interview ist zu kurz für eine Bewertung.",
      levelScoreLabel: "Dein Ergebnis auf Stufe {level}",
      jobReadyLabel: "Job-ready-Wert",
      jobReadyHint: "Gemessen am Niveau eines echten Bewerbungsgesprächs.",
      bands: { excellent: "Sehr stark", good: "Gut vorbereitet", onTrack: "Auf gutem Weg", practice: "Weiter üben" },
      answeredLabel: "{n} Antworten ausgewertet",
      categoriesTitle: "Bewertung nach Kategorien",
      categories: {
        intent: "Absicht & Relevanz",
        grammar: "Grammatik",
        vocabulary: "Wortschatz",
        structure: "Struktur",
        register: "Professioneller Ton",
      },
      strengthsTitle: "Das hast du gut gemacht",
      recommendationsTitle: "Schnelle Empfehlungen",
      correctionsTitle: "Kleine Korrekturen",
      youSaid: "Du hast gesagt",
      better: "Besser",
      correctionTypes: { grammar: "Grammatik", word_order: "Satzstellung", wording: "Wortwahl", register: "Ton" },
      noCorrections: "Keine größeren Fehler gefunden — stark!",
      repeatedTitle: "Oft wiederholte Wörter",
      repeatedHint: "Nutze Synonyme, damit deine Antworten abwechslungsreicher klingen.",
      tipsTitle: "Tipps & Tricks",
      tipBasedOn: "Aus deiner Antwort",
      review: { title: "Warum diese Fragen?", sub: "Was der Interviewer mit jeder Frage prüfen wollte – und wie gut es dir gelungen ist.", why: "Warum diese Frage?", result: "So lief es", followUp: "Nachfrage" },
      delivery: {
        title: "Deine Sprechweise",
        note: "Aus {n} gesprochenen Antworten gemessen · zählt nicht zum Job-ready-Wert.",
        pace: "Sprechtempo",
        fillers: "Füllwörter",
        pauses: "Lange Pausen",
        paceValue: "{n} Wörter/Min.",
        paceRange: "Angenehm: {low}–{high}",
        paceSlow: "Du sprichst eher langsam. Übe deine wichtigsten Sätze (Vorstellung, Stärken, Motivation) laut, bis sie flüssig kommen.",
        paceFast: "Du sprichst recht schnell. Mach nach jedem Hauptgedanken eine kurze Pause – das wirkt ruhig und souverän.",
        paceGood: "Dein Tempo ist angenehm und gut zu verstehen.",
        fillersValue: "{n} pro 100 Wörter",
        fillersHigh: "Statt „äh“ lieber kurz schweigen – eine stille Pause wirkt sicherer als ein Füllwort.",
        fillersGood: "Kaum Füllwörter – das klingt sicher.",
        tooShort: "Du hast zu wenig gesprochen, um sie zu bewerten. Beantworte beim nächsten Mal mehr Fragen laut – mindestens ein paar Sätze pro Antwort.",
        fillerItem: "„{w}“ ×{n}",
        fillersNotDetected: "Füllwörter wie „äh“ werden bei deutschen Antworten noch nicht erkannt. Zögern zählt stattdessen bei den Pausen.",
        pausesValue: "{n} über 2 Sekunden",
        pausesHigh: "Denkpausen sind normal. Überbrücke sie mit Sätzen wie „Das ist eine gute Frage …“ oder „Lassen Sie mich kurz überlegen …“.",
        pausesGood: "Du sprichst ohne lange Unterbrechungen.",
        unclearTitle: "Diese Wörter wurden unsicher erkannt – sprich sie beim nächsten Mal etwas deutlicher:",
        perAnswerTitle: "Pro Antwort",
        question: "Frage {n}",
        wpmShort: "Wörter/Min.",
        fillersShort: "Füllwörter",
        longPausesShort: "lange Pausen",
      },
    },
    companies: {
      title: "Firmen",
      subtitle: "Kurze Interview-Leitfäden für Top-Arbeitgeber in Deutschland – und für jede Firma ein eigenes Übungsinterview.",
      moreSoon: "Alle Angaben stammen von den offiziellen Karriereseiten der Firmen (Stand: Dezember 2026).",
      filterAll: "Alle",
      openGuide: "Leitfaden öffnen",
      lastScore: "Zuletzt geübt: {score}",
      practised: "Geübt",
      headquarters: "Hauptsitz",
      back: "Alle Firmen",
      aboutTitle: "Kurzprofil",
      lookForTitle: "Worauf sie achten",
      processTitle: "Bewerbungsprozess",
      germanTitle: "Deutsch-Erwartung",
      tipsTitle: "Bewerbungstipps",
      phrasesTitle: "Einstiegssätze fürs Interview",
      phrasesHint: "Laut üben und mit deinen eigenen Angaben füllen.",
      questionsTitle: "Übungsfragen",
      questionsBadge: "KI-generiert",
      questionsNote: "Repräsentative Übungsfragen auf Basis der offiziellen Angaben – keine echten, von Bewerbern berichteten Fragen.",
      sourcesTitle: "Quellen",
      checked: "Geprüft am {date}",
      officialLabel: "Offizielle Angabe",
      adviceLabel: "NordStern-Tipp",
      legend: "Nummern [1] verweisen auf offizielle Karriereseiten. „NordStern-Tipp“ ist unsere allgemeine Empfehlung.",
      practiceTitle: "Interview für {company} üben",
      practiceSub: "Firmenspezifische und allgemeine HR-Fragen, mit Auswertung am Ende.",
      disclaimer: "Alle Angaben ohne Gewähr – maßgeblich ist immer die aktuelle Stellenanzeige.",
      viewGuide: "Leitfaden ansehen",
      industries: { automotive: "Automobil", technology: "Technologie & Industrie", software: "Software & Telekom", finance: "Finanzen & Versicherung", pharma: "Chemie, Pharma & Medizin", consumer: "Konsum & Handel", logistics: "Logistik & Luftfahrt" },
      germanBadges: { required: "Deutsch + Englisch", jobAd: "Sprache laut Stellenanzeige", englishOk: "Englisch willkommen", notStated: "Deutsch: nicht angegeben" },
    },
    progressPage: {
      title: "Fortschritt",
      subtitle: "So entwickeln sich deine Interviews – Ergebnis für Ergebnis.",
      kpiRated: "Bewertete Interviews",
      kpiAvg: "Ø Job-ready (letzte 3)",
      kpiChange: "Seit dem ersten",
      kpiBest: "Bestwert",
      kpiSpoken: "Minuten gesprochen",
      kpiDrills: "Übungen gemacht",
      chartTitle: "Job-ready-Wert pro Interview",
      categoriesTitle: "Kategorien im Trend",
      categoriesSub: "Letzte 3 Interviews im Vergleich zu den 3 davor.",
      trendNew: "noch kein Vergleich",
      mistakesTitle: "Deine häufigsten Fehlerarten",
      mistakesSub: "Aus den letzten 5 Auswertungen.",
      mistakesEmpty: "Keine Korrekturen – sehr gut!",
      speakingTitle: "Sprechweise",
      speakingSub: "Bewertung deiner gesprochenen Antworten pro Interview.",
      speakingEmpty: "Noch keine gesprochenen Interviews mit Bewertung.",
      empty: "Noch keine bewerteten Interviews in dieser Sprache.",
      emptyCta: "Interview starten",
      practiceCta: "Schwächen gezielt üben",
      listTitle: "Alle Ergebnisse",
      needMore: "Ab 2 Interviews siehst du hier deinen Verlauf.",
      openDetails: "Alle Details",
    },
    practice: {
      title: "Schwächen üben",
      subtitle: "Gezieltes Training für deine schwächsten Bereiche – aus deinen eigenen Interviews.",
      empty: "Sobald du ein Interview mit Auswertung hast, findest du hier dein persönliches Training.",
      emptyCta: "Interview starten",
      weakTitle: "Deine schwächsten Bereiche",
      avgLabel: "Ø {score} in den letzten Interviews",
      focusStart: "Fokus-Interview starten",
      focusStarting: "Wird vorbereitet …",
      focusHint: "4 Fragen, die genau diesen Bereich trainieren – mit Auswertung.",
      focusError: "Das Interview konnte nicht gestartet werden. Bitte versuche es erneut.",
      drillTitle: "Deine Fehler korrigieren",
      drillSub: "Sätze aus deinen Interviews. Schreib sie richtig – dann vergleichen wir.",
      drillStart: "Training starten ({n} Sätze)",
      drillEmpty: "Keine Korrekturen gefunden – mach ein Interview, dann üben wir deine Sätze.",
      youSaid: "Du hast gesagt",
      yourVersion: "Deine Version",
      placeholder: "Schreib den Satz richtig …",
      check: "Prüfen",
      correctMsg: "Richtig!",
      almostMsg: "Nicht ganz – so ist es richtig:",
      explanationLabel: "Warum",
      next: "Weiter",
      markCorrect: "Meins war auch richtig",
      skip: "Überspringen",
      resultTitle: "Geschafft!",
      resultScore: "{correct} von {total} richtig",
      again: "Nochmal üben",
      saving: "Wird gespeichert …",
      saveError: "Ergebnis konnte nicht gespeichert werden.",
      progressOf: "Satz {i} von {n}",
      lastDrill: "Zuletzt: {correct}/{total} richtig",
      languageLabel: "Sprache",
      focusWhy: { intent: "Beantworte genau die gestellte Frage – mit klaren Gründen.", grammar: "Verbstellung und Nebensätze (weil, dass, wenn) beim Sprechen.", vocabulary: "Abwechslungsreiche, präzise Fachwörter statt Wiederholungen.", structure: "Antworten mit Beispiel: Situation → Aufgabe → Handlung → Ergebnis.", register: "Höflich und formell bleiben – auch in heiklen Situationen." },
    },
    auth: {
      email: "E-Mail",
      password: "Passwort",
      passwordHint: "Mindestens 8 Zeichen",
      fullName: "Vollständiger Name",
      logIn: "Einloggen",
      loginSubtitle: "Schön, dass du wieder da bist.",
      createAccount: "Konto erstellen",
      signupSubtitle: "Starte deine Vorbereitung — kostenlos.",
      noAccount: "Neu hier? Konto erstellen",
      haveAccount: "Schon registriert? Einloggen",
      loggingIn: "Wird eingeloggt …",
      creatingAccount: "Konto wird erstellt …",
      errorGeneric: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
      panelTitle: "Bereit für dein Interview in Deutschland.",
      panelSub: "Übe realistische HR-Gespräche — auf Deutsch oder Englisch.",
      panelPoint1: "KI-Interviewer mit echten Rückfragen",
      panelPoint2: "Lebenslauf nach deutschem Standard",
      panelPoint3: "Sprache und Kultur im Arbeitsalltag",
    },
    landing: {
      welcome: "Willkommen",
      navFeatures: "Funktionen",
      navSteps: "So geht's",
      cardTitle: "Dein Partner für das Interview in Deutschland",
      trust1: "100 echte HR-Fragen",
      trust2: "Deutsch & Englisch",
      trust3: "Kostenlos starten",
      badge: "KI-Interviewtraining für Deutschland",
      tagline: "Lerne die Sprache. Verstehe die Kultur. Bereite dich auf das Interview vor.",
      subtitle: "Ein KI-gestützter HR-Interview-Simulator für internationale Kandidaten, die in Deutschland arbeiten möchten.",
      createAccount: "Kostenlos starten",
      logIn: "Einloggen",
      statQuestions: "HR-Fragen",
      statLanguages: "Sprachen",
      statCategories: "Themenbereiche",
      featuresTitle: "Alles für dein Interview in Deutschland",
      featuresSub: "Von der ersten Frage bis zum fertigen Lebenslauf.",
      f1Title: "Adaptives KI-Interview",
      f1Sub: "Der Interviewer reagiert auf deine Antworten und fragt nach, wenn etwas unklar bleibt.",
      f2Title: "Lebenslauf-Coaching",
      f2Sub: "Lade deinen Lebenslauf hoch und erhalte Tipps nach deutschen Standards.",
      f3Title: "Deutsch oder Englisch",
      f3Sub: "Übe in der Sprache deines echten Interviews — vom Anfänger bis Fortgeschritten.",
      f4Title: "Deutsche Arbeitskultur",
      f4Sub: "Sie oder du? Pünktlichkeit, Direktheit, Umzug — die Themen, die wirklich gefragt werden.",
      stepsTitle: "In drei Schritten zum Übungsinterview",
      s1Title: "Profil anlegen",
      s1Sub: "Sprachniveau, Ziele und Hintergrund.",
      s2Title: "Lebenslauf hochladen",
      s2Sub: "Die KI liest deine Erfahrung aus.",
      s3Title: "Interview üben",
      s3Sub: "Persönliche Fragen, echte Rückfragen.",
      ctaTitle: "Dein nächstes Interview kann kommen.",
      ctaSub: "Erstelle ein Konto und starte dein erstes Übungsgespräch in wenigen Minuten.",
      footer: "NordStern — dein Leitstern für Interview und Karriere in Deutschland.",
      previewQuestion: "Warum möchten Sie in Deutschland arbeiten?",
      previewAnswer: "Ich war sehr motiviert, nach Deutschland zu ziehen.",
      previewFollowUp: "Was genau hat Sie motiviert? Können Sie ein konkretes Beispiel nennen?",
    },
    cv: {
      title: "Lebenslauf",
      subtitle: "Lade deinen Lebenslauf hoch, damit das Interview deinen echten Hintergrund kennt.",
      uploadLabel: "Lebenslauf hochladen",
      uploadHint: "PDF, Word (.docx) oder Textdatei, max. 10 MB",
      chooseFile: "Datei auswählen",
      noFileChosen: "Keine Datei ausgewählt",
      analyzeButton: "Analysieren",
      analyzing: "Wird analysiert …",
      orDivider: "oder",
      manualEntry: "Manuell ausfüllen",
      manualEntrySub: "Gespeicherte Angaben bearbeiten oder neu eintragen.",
      existingTitle: "Aktuell im Profil gespeichert",
      noExistingData: "Noch keine Erfahrungen, Projekte oder Skills gespeichert.",
      reviewTitle: "Ergebnis der Analyse",
      reviewSubtitle: "Prüfe und bearbeite die erkannten Angaben, bevor du sie übernimmst.",
      degree: "Abschluss",
      university: "Universität",
      experiencesTitle: "Berufserfahrung",
      company: "Firma",
      role: "Position",
      startDate: "Start",
      endDate: "Ende",
      present: "Aktuell",
      description: "Beschreibung",
      projectsTitle: "Projekte",
      projectTitle: "Titel",
      technologies: "Technologien (Komma-getrennt)",
      skillsTitle: "Skills",
      skillName: "Skill",
      hobbiesTitle: "Hobbys (Komma-getrennt)",
      interestsTitle: "Interessen (Komma-getrennt)",
      replaceNote: "Beim Speichern werden Berufserfahrung, Projekte und Skills in deinem Profil durch diese Angaben ersetzt.",
      missingStartDate: "Bitte gib für jede Berufserfahrung ein Startdatum an.",
      suggestionsTitle: "Verbesserungsvorschläge",
      removeEntry: "Entfernen",
      addEntry: "Hinzufügen",
      back: "Zurück",
      applyButton: "Im Profil übernehmen",
      applying: "Wird übernommen …",
      appliedSuccess: "Im Profil gespeichert.",
      errorGeneric: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
    },
  },
  en: {
    brand: { tagline: "Your Guide to Working in Germany" },
    nav: {
      dashboard: "Dashboard",
      profile: "My Profile",
      cv: "CV",
      jobs: "Find Jobs",
      companies: "Companies",
      prep: "Practise weak spots",
      interview: "AI Interview",
      history: "History",
      german: "German for Work",
      progress: "Progress",
      soon: "Soon",
      sectionMain: "Workspace",
      sectionSoon: "Coming soon",
      comingLater: "Coming in a later phase",
    },
    enums: {
      cefr: { NONE: "No knowledge", A1: "A1", A2: "A2", B1: "B1", B2: "B2", C1: "C1", C2: "C2" },
      targetLocation: { GERMANY: "Germany", ABROAD: "Abroad", OPEN: "Undecided" },
      targetCompanyType: { GERMAN_COMPANY: "German company", INTERNATIONAL: "International company", OPEN: "Undecided" },
      difficulty: { BEGINNER: "Beginner", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" },
      interviewType: {
        GENERAL: "General",
        GERMANY_FOCUSED: "Germany-focused",
        COMPANY_FOCUSED: "Company-focused",
        JOB_FOCUSED: "Job-focused",
      },
      language: { DE: "German", EN: "English" },
      jobField: {
        software_it: "Software & IT",
        data_ai: "Data & AI",
        mechanical: "Mechanical engineering",
        electrical: "Electrical engineering",
        civil: "Civil engineering",
        business_finance: "Business & finance",
        marketing_sales: "Marketing & sales",
        healthcare: "Nursing & healthcare",
        logistics: "Logistics & purchasing",
      },
    },
    dashboard: {
      greetingTitle: (name: string) => `Hello, ${name}!`,
      greetingSub: "Welcome back. Practise an interview today or fill in your profile.",
      heroBadge: "Your way into the German job market",
      startInterview: "Start interview",
      uploadCv: "Upload CV",
      profileCompletion: "Profile completeness",
      germanLevel: "German level",
      targetLocation: "Target region",
      scoresTitle: "Interview scores",
      noDataYet: "No data yet",
      scoresSoon: "Scoring arrives in a later phase.",
      completeProfileTitle: "Complete your profile",
      completeProfileSub: "Fill in missing details",
      completeProfileCta: "Open",
      nextStepsTitle: "Next steps",
      stepBasics: "Add country, degree and university",
      stepLanguages: "Choose your German and English level",
      stepTarget: "Set target region and company type",
      stepGoals: "Describe your career goals",
      allDone: "All done — your profile is ready.",
      quickTitle: "Quick access",
      quickInterviewTitle: "AI Interview",
      quickInterviewSub: "Practise an HR conversation with follow-ups.",
      quickCvTitle: "CV",
      quickCvSub: "Upload, review and save it to your profile.",
      quickProfileTitle: "My Profile",
      quickProfileSub: "Language level, goals and background.",
      logout: "Log out",
      latestTitle: "Latest result",
      latestOpen: "Open feedback",
      latestUnrated: "Not rated yet — open the interview.",
      latestEmpty: "No interview completed yet.",
      startFirst: "Start your first interview",
      progressTitle: "Progress",
      progressSub: "Job-ready score of your recent interviews",
      progressNeedMore: "Complete one more interview to see your trend.",
      progressEmpty: "No rated interviews in this language yet.",
      showTable: "Show as table",
      tableDate: "Date",
      levelScoreLabel: "Level score",
      weakestTitle: "Your focus area",
      weakestAvg: "⌀ {avg} over {n} interviews",
      weakestAvgOne: "⌀ {avg} from 1 interview",
      continueTitle: "You have an unfinished interview",
      continueMeta: "{n} questions answered",
      continueCta: "Continue",
      completedCount: "{n} interviews completed",
      topJobsTitle: "Your top jobs",
      topJobsEmpty: "Choose a job field to see matching jobs.",
      topJobsAll: "See all jobs",
    },
    history: {
      title: "History",
      subtitle: "All your practice interviews with results and feedback.",
      empty: "You haven't practised an interview yet.",
      emptyCta: "Start your first interview",
      colDate: "Date",
      colInterview: "Interview",
      colAnswers: "Answers",
      colStatus: "Status",
      colScore: "Score",
      status: { rated: "Rated", unrated: "Not rated", tooShort: "Too short", unfinished: "Unfinished", cancelled: "Cancelled" },
      open: "View",
      continue: "Continue",
      rate: "Rate",
      loadMore: "Load more",
      delete: "Delete",
      deleteConfirm: "Delete for good?",
      deleteYes: "Yes, delete",
      deleteNo: "No",
      deleting: "Deleting …",
      deleteError: "Delete failed.",
      practiceLabel: "Practice: {focus}",
      backToHistory: "Back to history",
      jobReadyShort: "Job-ready",
    },
    profile: {
      title: "My Profile",
      subtitle: "This information personalizes your interviews.",
      sectionBasics: "Personal details",
      sectionLanguages: "Languages",
      sectionGoals: "Goals",
      name: "Name",
      currentCountry: "Current country",
      degree: "Degree",
      university: "University",
      germanLevel: "German level",
      englishLevel: "English level",
      targetLocation: "Target region",
      targetCompanyType: "Target company type",
      careerGoals: "Career goals",
      careerGoalsPlaceholder: "For example: backend developer in Berlin within the next two years.",
      save: "Save",
      saving: "Saving …",
      saved: "Saved.",
      saveError: "Could not save. Please try again.",
      sectionJobs: "Job field & preferred cities",
      jobFieldsLabel: "Job field",
      jobFieldsHint: "Choose up to 2. You will only see jobs from these fields.",
      jobFieldsSuggested: "Suggested from your CV",
      preferredCities: "Preferred cities (comma-separated)",
      preferredCitiesHint: "For example: Berlin, Munich. Jobs there score higher.",
    },
    jobs: {
      title: "Find jobs",
      subtitle: "Matching jobs in Germany — sorted by how well they fit you.",
      updatedDaily: "Updated daily",
      lastUpdate: "last",
      chooseFieldTitle: "Choose your job field first",
      chooseFieldText: "So we only show relevant jobs, pick up to 2 job fields in your profile.",
      chooseFieldCta: "Choose job field",
      filterField: "Field",
      filterAllFields: "All my fields",
      filterCity: "City",
      filterCityPlaceholder: "e.g. Berlin",
      filterRemote: "Remote possible",
      filterVisa: "Visa support",
      filterGermanFit: "Fits my German",
      filterApply: "Filter",
      resultCount: "{n} matching jobs",
      empty: "No jobs in your fields yet. The list is refreshed every day.",
      emptyFiltered: "No results with these filters.",
      match: "Match",
      remote: "Remote",
      visa: "Visa",
      germanNone: "No German needed",
      germanPreferred: "German a plus",
      germanLevel: "German {level}",
      via: "via",
      showMore: "Show more",
      back: "Back to jobs",
      toPosting: "View posting",
      practiceSoon: "Practise for this job",
      soon: "Soon",
      breakdownTitle: "Your match",
      partSkills: "Skills",
      partLanguage: "German",
      partLocation: "Location",
      partExperience: "Experience",
      matchedSkills: "Your matching skills",
      missingSkills: "In the posting, not in your profile",
      noSkillsFound: "No known skills found.",
      descriptionTitle: "Job description",
      salary: "Salary",
      posted: "Posted",
      sourceNote: "This job comes from {source}. You apply directly there.",
      aiBadge: "AI",
      aiRatingTitle: "AI rating",
      aiRating: "The AI is rating this job for you …",
      aiUnavailable: "The AI rating is not available right now.",
      aiLimit: "Daily limit for AI ratings reached. More tomorrow.",
      aiRetry: "Try again",
      aiPending: "The AI is rating your top jobs. The list refreshes in a few seconds.",
      quickCheckTitle: "Quick check (keywords)",
      partLocationVisa: "Location & visa",
      practiceTitle: "Practise for this job",
      practiceSub: "An AI interview based on your CV and exactly this job posting.",
      practiceLanguage: "Language",
      practiceDifficulty: "Difficulty",
      practiceStart: "Start practice interview",
      practiceStarting: "Starting …",
      practiceError: "Could not start the interview. Please try again.",
    },
    interviewSetup: {
      title: "Set up interview",
      subtitle: "Choose a language, difficulty and interview type for your practice session.",
      difficultyLabel: "Difficulty",
      difficultyHint: "Sets how demanding the questions are.",
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
      typeLabel: "Interview type",
      typeHint: "What should the conversation focus on?",
      general: "General",
      generalSub: "Classic HR questions",
      germanyFocused: "Germany-focused",
      germanyFocusedSub: "Relocation, culture, motivation",
      companyFocused: "Company-focused",
      companyFocusedSub: "30 top employers – from Mercedes-Benz to Lufthansa",
      jobFocused: "Job-focused",
      jobFocusedSub: "With your CV and a job posting",
      jobFocusedCta: "Pick a job in “Find jobs”",
      companyFocusedCta: "Pick a company in “Companies”",
      roleLabel: "Your role",
      roleHint: "Which role are you practising for? Taken from your CV – you can change it.",
      rolePlaceholder: "e.g. software developer, design engineer",
      languageLabel: "Interview language",
      languageHint: "The interviewer asks questions in this language.",
      german: "German",
      english: "English",
      startButton: "Start interview",
      starting: "Starting …",
      tipsTitle: "How it works",
      tip1: "The interviewer asks one question at a time.",
      tip2: "Short or vague answers get a follow-up — just like a real interview.",
      tip3: "It knows your CV and refers to it.",
      soon: "Soon",
      errorGeneric: "Could not start the interview. Please try again.",
    },
    interview: {
      title: "Practice interview",
      interviewer: "HR interviewer",
      you: "You",
      questionLabel: "Question",
      answeredOne: "1 question answered",
      answeredMany: "{n} questions answered",
      answerPlaceholder: "Write your answer here …",
      answerHint: "Tip: give a concrete example.",
      submitButton: "Submit answer",
      submitting: "Submitting …",
      thinking: "The interviewer is thinking …",
      completeTitle: "Interview complete",
      completeSub: "Well done! Here are your results.",
      backToDashboard: "Back to dashboard",
      newInterview: "New interview",
      practisingFor: "Practising for",
      roleMeta: "Role: {role}",
      endButton: "End interview",
      endTitle: "End the interview?",
      endFinish: "End & get feedback",
      endFinishHint: "You'll get feedback on your {n} answers.",
      endCancel: "Cancel without feedback",
      endCancelHint: "Saved as “Cancelled” – you can delete it later.",
      endNeedMore: "You need at least {min} answers for feedback (so far {n}).",
      endKeep: "Keep going",
      endError: "That didn't work. Please try again.",
      cancelledTitle: "Interview cancelled",
      cancelledSub: "This interview was ended without feedback.",
      practiceMeta: "Practice: {focus}",
      modeSpeak: "Speak",
      modeType: "Type",
      recordStart: "Record your answer",
      recordStop: "Tap to stop",
      recording: "Recording",
      recordHint: "Say your answer out loud — max. 3 minutes.",
      transcribing: "Recognising your answer …",
      reviewTitle: "This is what we heard",
      reviewHint: "Fix any words we got wrong, then send your answer.",
      uncertain: "Not sure about:",
      rerecord: "Record again",
      heardNothing: "We didn't catch anything. Speak a little louder and try again.",
      micDenied: "No access to the microphone. You can type your answer instead.",
      micUnsupported: "Your browser can't record audio. Please type your answer.",
      speechUnavailable: "Speech recognition isn't available right now. Please type your answer.",
      readAloud: "Read question aloud",
      autoRead: "Read questions aloud",
      viewJob: "View job",
      errorGeneric: "Your answer could not be sent. Please try again.",
    },
    feedback: {
      title: "Your results",
      evaluating: "Evaluating your interview …",
      evaluatingSub: "This only takes a few seconds.",
      unavailable: "Feedback is not available right now.",
      retry: "Try again",
      tooShort: "This interview is too short to rate.",
      levelScoreLabel: "Your score at {level} level",
      jobReadyLabel: "Job-ready score",
      jobReadyHint: "Measured against a real job interview.",
      bands: { excellent: "Excellent", good: "Well prepared", onTrack: "On track", practice: "Keep practising" },
      answeredLabel: "{n} answers evaluated",
      categoriesTitle: "Scores by category",
      categories: {
        intent: "Intent & relevance",
        grammar: "Grammar",
        vocabulary: "Vocabulary",
        structure: "Structure",
        register: "Professional tone",
      },
      strengthsTitle: "What you did well",
      recommendationsTitle: "Quick recommendations",
      correctionsTitle: "Small corrections",
      youSaid: "You said",
      better: "Better",
      correctionTypes: { grammar: "Grammar", word_order: "Word order", wording: "Wording", register: "Tone" },
      noCorrections: "No major mistakes found — great!",
      repeatedTitle: "Frequently repeated words",
      repeatedHint: "Use synonyms so your answers sound more varied.",
      tipsTitle: "Tips & tricks",
      tipBasedOn: "From your answer",
      review: { title: "Why these questions?", sub: "What the interviewer wanted to check with each question – and how well you did.", why: "Why this question?", result: "How it went", followUp: "Follow-up" },
      delivery: {
        title: "How you spoke",
        note: "Measured from {n} spoken answers · not part of the job-ready score.",
        pace: "Pace",
        fillers: "Filler words",
        pauses: "Long pauses",
        paceValue: "{n} words/min",
        paceRange: "Comfortable: {low}–{high}",
        paceSlow: "You speak rather slowly. Practise your key sentences (introduction, strengths, motivation) out loud until they flow.",
        paceFast: "You speak quite fast. Pause briefly after each main point – it sounds calm and confident.",
        paceGood: "Your pace is comfortable and easy to follow.",
        fillersValue: "{n} per 100 words",
        fillersHigh: "Instead of “uh”, simply pause for a moment – silence sounds more confident than a filler.",
        fillersGood: "Hardly any filler words – that sounds confident.",
        tooShort: "You didn't speak enough for us to rate it. Next time, answer more questions out loud – at least a few sentences each.",
        fillerItem: "“{w}” ×{n}",
        fillersNotDetected: "Fillers like “äh” can't be detected in German answers yet. Hesitation counts towards pauses instead.",
        pausesValue: "{n} longer than 2 seconds",
        pausesHigh: "Thinking pauses are normal. Bridge them with phrases like “That's a good question …” or “Let me think for a moment …”.",
        pausesGood: "You speak without long interruptions.",
        unclearTitle: "These words were hard to recognise – try saying them a little more clearly next time:",
        perAnswerTitle: "Per answer",
        question: "Question {n}",
        wpmShort: "words/min",
        fillersShort: "fillers",
        longPausesShort: "long pauses",
      },
    },
    companies: {
      title: "Companies",
      subtitle: "Short interview guides for top employers in Germany – and a dedicated practice interview for each company.",
      moreSoon: "All information comes from the companies' official careers pages (as of December 2026).",
      filterAll: "All",
      openGuide: "Open guide",
      lastScore: "Last practice: {score}",
      practised: "Practised",
      headquarters: "Headquarters",
      back: "All companies",
      aboutTitle: "At a glance",
      lookForTitle: "What they look for",
      processTitle: "Application process",
      germanTitle: "German expectations",
      tipsTitle: "Application tips",
      phrasesTitle: "Phrases to open the interview",
      phrasesHint: "Practise out loud and fill in your own details.",
      questionsTitle: "Practice questions",
      questionsBadge: "AI-generated",
      questionsNote: "Representative practice questions based on the official information – not real questions reported by candidates.",
      sourcesTitle: "Sources",
      checked: "Checked on {date}",
      officialLabel: "Official statement",
      adviceLabel: "NordStern tip",
      legend: "Numbers [1] link to official careers pages. “NordStern tip” is our general advice.",
      practiceTitle: "Practise an interview for {company}",
      practiceSub: "Company-specific and general HR questions, with feedback at the end.",
      disclaimer: "No guarantee – the current job ad always takes precedence.",
      viewGuide: "View guide",
      industries: { automotive: "Automotive", technology: "Technology & industry", software: "Software & telecoms", finance: "Finance & insurance", pharma: "Chemicals, pharma & medtech", consumer: "Consumer & retail", logistics: "Logistics & aviation" },
      germanBadges: { required: "German + English", jobAd: "Language per job ad", englishOk: "English welcome", notStated: "German: not stated" },
    },
    progressPage: {
      title: "Progress",
      subtitle: "How your interviews develop – result by result.",
      kpiRated: "Rated interviews",
      kpiAvg: "Avg. job-ready (last 3)",
      kpiChange: "Since the first",
      kpiBest: "Best",
      kpiSpoken: "Minutes spoken",
      kpiDrills: "Drills done",
      chartTitle: "Job-ready score per interview",
      categoriesTitle: "Category trends",
      categoriesSub: "Last 3 interviews compared with the 3 before.",
      trendNew: "no comparison yet",
      mistakesTitle: "Your most frequent mistake types",
      mistakesSub: "From your last 5 reports.",
      mistakesEmpty: "No corrections – very good!",
      speakingTitle: "How you speak",
      speakingSub: "Rating of your spoken answers per interview.",
      speakingEmpty: "No rated spoken interviews yet.",
      empty: "No rated interviews in this language yet.",
      emptyCta: "Start an interview",
      practiceCta: "Practise your weak spots",
      listTitle: "All results",
      needMore: "From 2 interviews on you'll see your trend here.",
      openDetails: "All details",
    },
    practice: {
      title: "Practise weak spots",
      subtitle: "Targeted training for your weakest areas – built from your own interviews.",
      empty: "Once you have a rated interview, your personal training appears here.",
      emptyCta: "Start an interview",
      weakTitle: "Your weakest areas",
      avgLabel: "Avg. {score} in your recent interviews",
      focusStart: "Start focus interview",
      focusStarting: "Preparing …",
      focusHint: "4 questions that train exactly this area – with feedback.",
      focusError: "The interview couldn't be started. Please try again.",
      drillTitle: "Fix your own mistakes",
      drillSub: "Sentences from your interviews. Write them correctly – then we compare.",
      drillStart: "Start training ({n} sentences)",
      drillEmpty: "No corrections found – do an interview and we'll practise your sentences.",
      youSaid: "You said",
      yourVersion: "Your version",
      placeholder: "Write the sentence correctly …",
      check: "Check",
      correctMsg: "Correct!",
      almostMsg: "Not quite – this is correct:",
      explanationLabel: "Why",
      next: "Next",
      markCorrect: "Mine was correct too",
      skip: "Skip",
      resultTitle: "Done!",
      resultScore: "{correct} of {total} correct",
      again: "Practise again",
      saving: "Saving …",
      saveError: "Couldn't save the result.",
      progressOf: "Sentence {i} of {n}",
      lastDrill: "Last time: {correct}/{total} correct",
      languageLabel: "Language",
      focusWhy: { intent: "Answer exactly the question asked – with clear reasons.", grammar: "Verb position and subordinate clauses (weil, dass, wenn) when speaking.", vocabulary: "Varied, precise professional words instead of repetition.", structure: "Answers with an example: situation → task → action → result.", register: "Stay polite and formal – even in delicate situations." },
    },
    auth: {
      email: "Email",
      password: "Password",
      passwordHint: "At least 8 characters",
      fullName: "Full name",
      logIn: "Log in",
      loginSubtitle: "Good to see you again.",
      createAccount: "Create account",
      signupSubtitle: "Start preparing — it's free.",
      noAccount: "New here? Create an account",
      haveAccount: "Already registered? Log in",
      loggingIn: "Logging in …",
      creatingAccount: "Creating account …",
      errorGeneric: "Something went wrong. Please try again.",
      panelTitle: "Get ready for your interview in Germany.",
      panelSub: "Practise realistic HR conversations — in German or English.",
      panelPoint1: "AI interviewer with real follow-up questions",
      panelPoint2: "CV coaching for German standards",
      panelPoint3: "Language and workplace culture",
    },
    landing: {
      welcome: "Willkommen",
      navFeatures: "Features",
      navSteps: "How it works",
      cardTitle: "Your partner for the interview in Germany",
      trust1: "100 real HR questions",
      trust2: "German & English",
      trust3: "Free to start",
      badge: "AI interview training for Germany",
      tagline: "Learn the language. Understand the culture. Prepare for the interview.",
      subtitle: "An AI-powered HR interview simulator for international candidates applying for jobs in Germany.",
      createAccount: "Start for free",
      logIn: "Log in",
      statQuestions: "HR questions",
      statLanguages: "Languages",
      statCategories: "Topic areas",
      featuresTitle: "Everything for your interview in Germany",
      featuresSub: "From the first question to a finished CV.",
      f1Title: "Adaptive AI interview",
      f1Sub: "The interviewer reacts to your answers and follows up when something stays vague.",
      f2Title: "CV coaching",
      f2Sub: "Upload your CV and get tips based on German conventions.",
      f3Title: "German or English",
      f3Sub: "Practise in the language of your real interview — beginner to advanced.",
      f4Title: "German workplace culture",
      f4Sub: "Sie or du? Punctuality, directness, relocation — the topics that actually come up.",
      stepsTitle: "Three steps to your practice interview",
      s1Title: "Create your profile",
      s1Sub: "Language level, goals and background.",
      s2Title: "Upload your CV",
      s2Sub: "The AI reads out your experience.",
      s3Title: "Practise the interview",
      s3Sub: "Personal questions, real follow-ups.",
      ctaTitle: "Your next interview can come.",
      ctaSub: "Create an account and start your first practice session in minutes.",
      footer: "NordStern — the guiding star for your interview and career in Germany.",
      previewQuestion: "Why do you want to work in Germany?",
      previewAnswer: "I was very motivated to move to Germany.",
      previewFollowUp: "What exactly motivated you? Could you give a concrete example?",
    },
    cv: {
      title: "CV",
      subtitle: "Upload your CV so the interview knows your real background.",
      uploadLabel: "Upload CV",
      uploadHint: "PDF, Word (.docx), or plain text, max 10MB",
      chooseFile: "Choose file",
      noFileChosen: "No file chosen",
      analyzeButton: "Analyze",
      analyzing: "Analyzing …",
      orDivider: "or",
      manualEntry: "Fill in manually",
      manualEntrySub: "Edit what's saved or enter it yourself.",
      existingTitle: "Currently saved in your profile",
      noExistingData: "No experience, projects, or skills saved yet.",
      reviewTitle: "Analysis result",
      reviewSubtitle: "Review and edit what was detected before applying it.",
      degree: "Degree",
      university: "University",
      experiencesTitle: "Work experience",
      company: "Company",
      role: "Role",
      startDate: "Start",
      endDate: "End",
      present: "Present",
      description: "Description",
      projectsTitle: "Projects",
      projectTitle: "Title",
      technologies: "Technologies (comma-separated)",
      skillsTitle: "Skills",
      skillName: "Skill",
      hobbiesTitle: "Hobbies (comma-separated)",
      interestsTitle: "Interests (comma-separated)",
      replaceNote: "Saving replaces the work experience, projects and skills in your profile with what is shown here.",
      missingStartDate: "Please enter a start date for every work experience entry.",
      suggestionsTitle: "Suggestions",
      removeEntry: "Remove",
      addEntry: "Add",
      back: "Back",
      applyButton: "Apply to profile",
      applying: "Applying …",
      appliedSuccess: "Saved to your profile.",
      errorGeneric: "Something went wrong. Please try again.",
    },
  },
};
