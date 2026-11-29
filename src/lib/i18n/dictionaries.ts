export type UiLanguage = "de" | "en";

export const UI_LANG_COOKIE = "ui_lang";

type EnumLabels<K extends string> = Record<K, string>;

export interface Dictionary {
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
    errorGeneric: string;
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
    nav: {
      dashboard: "Übersicht",
      profile: "Mein Profil",
      cv: "Lebenslauf",
      jobs: "Jobs finden",
      companies: "Firmen",
      prep: "Interview-Vorbereitung",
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
      companyFocusedSub: "Für eine bestimmte Firma",
      jobFocused: "Job-Fokus",
      jobFocusedSub: "Für eine Stellenanzeige",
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
      completeSub: "Gut gemacht! Die Auswertung folgt in einer späteren Phase.",
      backToDashboard: "Zurück zur Übersicht",
      newInterview: "Neues Interview",
      errorGeneric: "Deine Antwort konnte nicht gesendet werden. Bitte versuche es erneut.",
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
      footer: "Einstieg — Interviewtraining für internationale Talente.",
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
    nav: {
      dashboard: "Dashboard",
      profile: "My Profile",
      cv: "CV",
      jobs: "Find Jobs",
      companies: "Companies",
      prep: "Interview Prep",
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
      companyFocusedSub: "For a specific company",
      jobFocused: "Job-focused",
      jobFocusedSub: "For a job posting",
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
      completeSub: "Well done! Scoring and feedback arrive in a later phase.",
      backToDashboard: "Back to dashboard",
      newInterview: "New interview",
      errorGeneric: "Your answer could not be sent. Please try again.",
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
      footer: "Einstieg — interview training for international talent.",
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
