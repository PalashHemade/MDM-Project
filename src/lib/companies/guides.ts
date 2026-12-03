/*
 * Company interview guides (Firmen).
 *
 * Content rules — see the research brief:
 *   - A Fact with `src` is stated on that official company page (checked on `checkedAt`).
 *   - A Fact WITHOUT `src` is NordStern's own general advice and is labelled as such in the UI.
 *   - Practice questions are AI-generated, representative practice material — never presented
 *     as questions candidates actually reported. They are built from the sourced facts.
 *   - Nothing here is a named "official value" unless the company page names it.
 * Anything not stated by the company is said to be "not stated" instead of guessed.
 */

import type { QuestionCategory } from "@/generated/prisma/enums";
import type { JobFieldKey } from "@/lib/jobs/fields";

export interface L {
  de: string;
  en: string;
}

export interface Fact {
  text: L;
  /** Index into `sources`. Omitted = NordStern advice, not a company statement. */
  src?: number;
}

export type IndustryKey = "automotive" | "technology" | "software" | "finance" | "pharma" | "consumer" | "logistics";

/**
 * How the company's own pages describe German for jobs in Germany:
 *  required   — German (plus English) required for most roles
 *  jobAd      — depends on the job ad; apply/interview in the ad's language
 *  englishOk  — English-first application process
 *  notStated  — the official pages we checked say nothing about it
 */
export type GermanBadge = "required" | "jobAd" | "englishOk" | "notStated";

/**
 * A business area from the company's official pages. `fields` (which job fields
 * typically work there) is NordStern's mapping, used only to judge role fit.
 */
export interface BusinessArea {
  name: string;
  about: L;
  fields: JobFieldKey[];
  src: number;
}

export interface PracticeQuestion {
  /** Stable code, stored as InterviewTurn.bankQuestionCode ("CO:<slug>:<id>"). */
  id: string;
  category: QuestionCategory;
  de: string;
  en: string;
}

export interface CompanyGuide {
  slug: string;
  name: string;
  /** 2–3 letters for the logo tile (no trademarked logos are used). */
  mark: string;
  industry: IndustryKey;
  headquarters: string;
  /** Short description of the business, from the official pages. */
  about: Fact[];
  /** Business areas (official) — used for role fit and by the interviewer. */
  areas: BusinessArea[];
  /** Job fields at the heart of the business. A role in another area's field is "adjacent". */
  coreFields: JobFieldKey[];
  lookFor: Fact[];
  process: { step: L; detail?: L; src?: number }[];
  /** Caveat shown under the process (e.g. "varies by role"). */
  processNote?: Fact;
  german: { badge: GermanBadge; facts: Fact[] };
  applicationTips: Fact[];
  /** Opening phrases — always shown in German with an English meaning. */
  phrases: { de: string; en: string }[];
  /** The interviewer's personal greeting for this company. */
  opener: L;
  questions: PracticeQuestion[];
  sources: { title: string; url: string }[];
  checkedAt: string;
}

const CHECKED = "2026-12-01";

// ---------------------------------------------------------------- Mercedes-Benz

const mercedes: CompanyGuide = {
  slug: "mercedes-benz",
  name: "Mercedes-Benz",
  mark: "MB",
  industry: "automotive",
  headquarters: "Stuttgart",
  about: [
    {
      text: {
        de: "Die Mercedes-Benz Group umfasst die Geschäftsfelder Mercedes-Benz Cars & Vans sowie Mercedes-Benz Financial Services – Premium-Pkw, Premium-Vans und Finanzdienstleistungen.",
        en: "The Mercedes-Benz Group covers Mercedes-Benz Cars & Vans and Mercedes-Benz Financial Services – premium cars, premium vans and financial services.",
      },
      src: 0,
    },
    {
      text: { de: "Die Karriereseite stellt die Arbeit an der „Zukunft der Mobilität“ in den Mittelpunkt.", en: "The careers site puts working on “the future of mobility” at the centre." },
      src: 1,
    },
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    { name: "Mercedes-Benz Cars & Vans", about: { de: "Premium-Pkw und Premium-Vans", en: "Premium cars and premium vans" }, fields: ["mechanical", "electrical", "logistics", "marketing_sales"], src: 0 },
    { name: "Mercedes-Benz Financial Services", about: { de: "Finanzdienstleistungen rund ums Fahrzeug", en: "Financial services around the vehicle" }, fields: ["business_finance"], src: 0 },
    {
      name: "MB.OS (Mercedes-Benz Operating System)",
      about: {
        de: "Eigenes, updatefähiges Fahrzeug-Betriebssystem (Infotainment, automatisiertes Fahren, Komfort, Fahren & Laden); zentraler Software-Hub in Sindelfingen, weitere Hubs weltweit",
        en: "Own updatable vehicle operating system (infotainment, automated driving, comfort, driving & charging); central software hub in Sindelfingen, more hubs worldwide",
      },
      fields: ["software_it", "data_ai", "electrical"],
      src: 4,
    },
    {
      name: "IT-Töchter: Mercedes-Benz Tech Innovation, Mercedes-Benz.io, MBition",
      about: {
        de: "Software fürs Fahrzeug, Website und E-Commerce, Infotainment; Themen wie KI, Cloud, DevOps, Cybersecurity",
        en: "Vehicle software, website and e-commerce, infotainment; topics like AI, cloud, DevOps, cyber security",
      },
      fields: ["software_it", "data_ai"],
      src: 5,
    },
  ],
  lookFor: [
    { text: { de: "Eine hervorragende fachliche Qualifikation", en: "An excellent professional qualification" }, src: 1 },
    { text: { de: "Persönlichkeit, Kommunikationsstärke und Teamfähigkeit", en: "Personality, strong communication and teamwork" }, src: 1 },
    {
      text: {
        de: "Für das Graduate-Programm INspire: überdurchschnittlicher Abschluss (Master, MBA oder Promotion) und mindestens 3 Monate Auslandserfahrung – Auslandserfahrung gilt dort als „entscheidend“",
        en: "For the INspire graduate programme: an above-average degree (Master's, MBA or PhD) and at least 3 months abroad – international experience is called “decisive”",
      },
      src: 2,
    },
    {
      text: {
        de: "Bereite konkrete Beispiele vor, wie du im Team kommunizierst und Probleme löst – genau diese Eigenschaften nennt die Karriereseite.",
        en: "Prepare concrete examples of how you communicate in a team and solve problems – exactly the qualities the careers page names.",
      },
    },
  ],
  process: [
    { step: { de: "Online-Bewerbung", en: "Online application" }, detail: { de: "Lebenslauf, Zeugnisse, Praktikumsnachweise", en: "CV, certificates, internship proofs" }, src: 2 },
    { step: { de: "Online-Assessment", en: "Online assessment" }, detail: { de: "Testmodule zu Fähigkeiten und Persönlichkeit", en: "Test modules on skills and personality" }, src: 2 },
    { step: { de: "Video-Interview", en: "Video interview" }, detail: { de: "Kurz, zu Motivation und Persönlichkeit", en: "Short, on motivation and personality" }, src: 2 },
    { step: { de: "Recruiting-Event (Inspire Day)", en: "Recruiting event (Inspire Day)" }, detail: { de: "Drei Übungsformate, Business Talks", en: "Three exercise formats, business talks" }, src: 2 },
    { step: { de: "Zusage & Onboarding", en: "Offer & onboarding" }, src: 2 },
  ],
  processNote: {
    text: {
      de: "Dieser Ablauf gilt für das Graduate-Programm INspire. Für den Direkteinstieg nennt die Karriereseite keine festen Schritte.",
      en: "This is the process for the INspire graduate programme. For direct entry, the careers page lists no fixed steps.",
    },
    src: 2,
  },
  german: {
    badge: "notStated",
    facts: [
      {
        text: {
          de: "Für feste Stellen nennen die geprüften Karriereseiten keine Deutsch-Anforderung – sie steht in der jeweiligen Stellenanzeige.",
          en: "For permanent roles, the career pages we checked state no German requirement – it is in each job ad.",
        },
        src: 1,
      },
      {
        text: { de: "Für Ferienjobs verlangt Mercedes-Benz ausdrücklich „gute Deutschkenntnisse in Wort und Schrift“.", en: "For student holiday jobs, Mercedes-Benz explicitly asks for “good German, spoken and written”." },
        src: 3,
      },
      {
        text: {
          de: "Rechne in Produktion und Vertrieb mit Deutsch auf B2-Niveau oder höher; in IT- und Software-Teams ist Englisch häufiger.",
          en: "Expect German at B2 or higher in production and sales; English is more common in IT and software teams.",
        },
      },
    ],
  },
  applicationTips: [
    { text: { de: "Nachweise über Praktika und dein (Bachelor-/Master-)Zeugnis gehören zur Bewerbung.", en: "Internship proofs and your Bachelor's/Master's certificate belong in the application." }, src: 2 },
    { text: { de: "Wer beim INspire-Programm nicht genommen wird, kann sich nach einem Jahr erneut bewerben.", en: "If you aren't selected for INspire, you can reapply after one year." }, src: 2 },
  ],
  phrases: [
    { de: "Vielen Dank für die Einladung – ich freue mich sehr auf das Gespräch.", en: "Thank you for the invitation – I'm really looking forward to our conversation." },
    { de: "Mein Name ist …, ich habe … studiert und arbeite seit … Jahren im Bereich …", en: "My name is …, I studied … and have worked in … for … years." },
    { de: "Mercedes-Benz verbinde ich mit Premium-Qualität und der Zukunft der Mobilität.", en: "I associate Mercedes-Benz with premium quality and the future of mobility." },
    { de: "Besonders reizt mich an dieser Stelle, dass …", en: "What particularly appeals to me about this role is that …" },
    { de: "In meinem Auslandssemester/-praktikum in … habe ich gelernt, …", en: "During my semester/internship abroad in … I learned …" },
    { de: "Darf ich dazu kurz ein konkretes Beispiel nennen?", en: "May I give a short, concrete example?" },
  ],
  opener: {
    de: "Herzlich willkommen bei Mercedes-Benz und vielen Dank für Ihr Interesse. Erzählen Sie uns bitte kurz etwas über sich und was Sie zu Mercedes-Benz führt.",
    en: "Welcome to Mercedes-Benz, and thank you for your interest. Please tell us a little about yourself and what brings you to Mercedes-Benz.",
  },
  questions: [
    { id: "q1", category: "WHY_COMPANY", de: "Warum möchten Sie gerade bei Mercedes-Benz arbeiten?", en: "Why do you want to work at Mercedes-Benz in particular?" },
    { id: "q2", category: "MOTIVATION", de: "Was bedeutet für Sie die „Zukunft der Mobilität“, und welchen Beitrag möchten Sie dazu leisten?", en: "What does “the future of mobility” mean to you, and how would you like to contribute to it?" },
    { id: "q3", category: "EXPERIENCE", de: "Welche Erfahrungen haben Sie im Ausland gesammelt, und was haben Sie daraus für Ihre Arbeit mitgenommen?", en: "What experience have you gained abroad, and what did you take from it for your work?" },
    { id: "q4", category: "TEAMWORK", de: "Beschreiben Sie eine Situation, in der Sie in einem internationalen Team ein gemeinsames Ziel erreicht haben.", en: "Describe a situation where you reached a shared goal in an international team." },
    { id: "q5", category: "SITUATIONAL", de: "Ein Kunde erwartet Premium-Qualität, aber Ihr Projekt ist im Verzug. Wie gehen Sie vor?", en: "A customer expects premium quality, but your project is behind schedule. What do you do?" },
    { id: "q6", category: "STRENGTHS", de: "Welche Ihrer Stärken würde Ihr Team bei Mercedes-Benz am meisten schätzen?", en: "Which of your strengths would your team at Mercedes-Benz value most?" },
    { id: "q7", category: "WEAKNESSES", de: "Woran arbeiten Sie gerade, um sich fachlich oder persönlich zu verbessern?", en: "What are you currently working on to improve professionally or personally?" },
    { id: "q8", category: "CONFLICT", de: "Erzählen Sie von einer Meinungsverschiedenheit mit einer Kollegin oder einem Kollegen. Wie haben Sie sie gelöst?", en: "Tell us about a disagreement with a colleague. How did you resolve it?" },
    { id: "q9", category: "PROBLEM_SOLVING", de: "Beschreiben Sie ein technisches oder organisatorisches Problem, das Sie systematisch gelöst haben.", en: "Describe a technical or organisational problem you solved systematically." },
    { id: "q10", category: "CAREER_GOALS", de: "Wo sehen Sie sich in fünf Jahren innerhalb eines großen Automobilkonzerns?", en: "Where do you see yourself in five years within a large car company?" },
    { id: "q11", category: "PRESSURE", de: "Wie bleiben Sie konzentriert, wenn mehrere Deadlines gleichzeitig anstehen?", en: "How do you stay focused when several deadlines come up at once?" },
    { id: "q12", category: "QUESTIONS_FOR_INTERVIEWER", de: "Welche Fragen haben Sie an uns?", en: "What questions do you have for us?" },
  ],
  sources: [
    { title: "Mercedes-Benz Karriere", url: "https://group.mercedes-benz.com/karriere/" },
    { title: "Mercedes-Benz – Direkteinstieg", url: "https://group.mercedes-benz.com/karriere/absolventen/direkteinstieg/" },
    { title: "Mercedes-Benz INspire – So bewerben Sie sich", url: "https://group.mercedes-benz.com/karriere/absolventen/inspire-journey/so-bewerben-sie-sich/" },
    { title: "Mercedes-Benz Ferienjobs – FAQ Auswahlprozess", url: "https://group.mercedes-benz.com/karriere/studenten/ferienjobs/faq-auswahlprozess.html" },
    { title: "Mercedes-Benz – MB.OS", url: "https://group.mercedes-benz.com/karriere/ueber-uns/mercedes-benz-operating-system/" },
    { title: "Mercedes-Benz – IT bei Mercedes-Benz", url: "https://group.mercedes-benz.com/karriere/ueber-uns/all-about-it-mercedes-benz/" },
  ],
  checkedAt: CHECKED,
};

// ---------------------------------------------------------------- BMW Group

const bmw: CompanyGuide = {
  slug: "bmw",
  name: "BMW Group",
  mark: "BMW",
  industry: "automotive",
  headquarters: "München",
  about: [
    { text: { de: "Zur BMW Group gehören die Marken BMW, MINI, Rolls-Royce Motor Cars und BMW Motorrad.", en: "The BMW Group includes the brands BMW, MINI, Rolls-Royce Motor Cars and BMW Motorrad." }, src: 2 },
    {
      text: { de: "Jobfelder reichen von Produktion und Forschung & Entwicklung bis zu IT, Künstlicher Intelligenz und Vertrieb.", en: "Job fields range from production and R&D to IT, artificial intelligence and sales." },
      src: 0,
    },
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    { name: "Research & Development", about: { de: "Forschung und Entwicklung", en: "Research and development" }, fields: ["mechanical", "electrical", "software_it"], src: 0 },
    { name: "Production", about: { de: "Produktion in den Werken", en: "Production in the plants" }, fields: ["mechanical", "electrical", "logistics"], src: 0 },
    { name: "IT", about: { de: "IT, u. a. BMW Car IT in Ulm", en: "IT, including BMW Car IT in Ulm" }, fields: ["software_it"], src: 0 },
    { name: "Artificial Intelligence", about: { de: "Künstliche Intelligenz", en: "Artificial intelligence" }, fields: ["data_ai", "software_it"], src: 0 },
    { name: "Sales & Aftersales", about: { de: "Vertrieb und Aftersales", en: "Sales and aftersales" }, fields: ["marketing_sales"], src: 0 },
    { name: "Legal Services, IP & Compliance", about: { de: "Recht, Patente und Compliance", en: "Legal, IP and compliance" }, fields: ["business_finance"], src: 0 },
  ],
  lookFor: [
    { text: { de: "Teamfähigkeit, Motivation und Leistung – entscheidend ist der Gesamteindruck", en: "Teamwork, motivation and performance – the overall impression counts" }, src: 0 },
    {
      text: {
        de: "Noten (besonders für Talentprogramme), relevante Berufserfahrung, Auslandserfahrung (von Vorteil, teils Pflicht) und Sprachkenntnisse",
        en: "Grades (especially for talent programmes), relevant work experience, time abroad (an advantage, sometimes mandatory) and languages",
      },
      src: 2,
    },
    { text: { de: "Zeigen, dass du die Werte der BMW Group teilst und deine Erfahrung zu ihren Zielen passt", en: "Show that you share the BMW Group's values and how your experience fits its goals" }, src: 2 },
    { text: { de: "Ehrlich und authentisch bleiben – „in jedem Schritt essenziell“", en: "Stay honest and authentic – “essential in every step”" }, src: 0 },
  ],
  process: [
    { step: { de: "Online-Bewerbung", en: "Online application" }, detail: { de: "Prüfung durch die Fachabteilung: bis zu 4 Wochen", en: "Department review: up to 4 weeks" }, src: 1 },
    { step: { de: "Zeitversetztes Video-Interview", en: "Time-shifted video interview" }, detail: { de: "Für manche Zielgruppen – 1 Woche Zeit", en: "For some target groups – 1 week to complete" }, src: 0 },
    { step: { de: "Online-Test", en: "Online test" }, detail: { de: "Logik, persönliche Passung oder Fachwissen", en: "Logic, personal fit or professional knowledge" }, src: 0 },
    { step: { de: "Telefoninterview", en: "Telephone interview" }, detail: { de: "Mit HR oder der Fachabteilung", en: "With HR or the hiring department" }, src: 2 },
    {
      step: { de: "Vorstellungsgespräch", en: "Job interview" },
      detail: { de: "Immer Teil des Prozesses: Lebenslauf, kurze Fallbeispiele, Gehalt, Starttermin", en: "Always part of the process: CV, short cases, salary, start date" },
      src: 0,
    },
    {
      step: { de: "Auswahltag / Assessment Center", en: "Selection day / assessment centre" },
      detail: { de: "Selbstpräsentation, Gruppenübung, Fachpräsentation, Rollenspiel", en: "Self-presentation, group exercise, specialist presentation, role play" },
      src: 0,
    },
  ],
  processNote: {
    text: { de: "Welche Schritte du durchläufst, hängt von Zielgruppe und Einstiegslevel ab.", en: "Which steps you go through depends on target group and entry level." },
    src: 1,
  },
  german: {
    badge: "required",
    facts: [
      {
        text: {
          de: "Für die meisten Stellen in Deutschland und Österreich verlangt BMW sehr gute Deutsch- und Englischkenntnisse.",
          en: "For most positions in Germany and Austria, BMW requires very good German and English.",
        },
        src: 2,
      },
      { text: { de: "Die genauen Sprachanforderungen stehen in der jeweiligen Stellenanzeige.", en: "The exact language requirements are in each job ad." }, src: 1 },
      {
        text: {
          de: "Übe deine Selbstpräsentation auf Deutsch – sie ist ein fester Baustein am Auswahltag.",
          en: "Practise your self-presentation in German – it's a standard part of the selection day.",
        },
      },
    ],
  },
  applicationTips: [
    { text: { de: "Ein Anschreiben wird nicht mehr erwartet – du kannst aber eines beilegen.", en: "A cover letter is no longer expected – but you may attach one." }, src: 0 },
    {
      text: {
        de: "KI-Hilfe bei der Bewerbung ist grundsätzlich willkommen; in bestimmten Teilen will BMW aber deine eigenen Gedanken und Worte.",
        en: "AI help with your application is generally welcome; in certain parts, BMW wants your own thoughts and wording.",
      },
      src: 1,
    },
    { text: { de: "Eine Arbeitserlaubnis muss erst zum Arbeitsbeginn vorliegen; die Nationalität spielt keine Rolle.", en: "A work permit only has to be in place by the start date; nationality plays no role." }, src: 1 },
  ],
  phrases: [
    { de: "Vielen Dank für die Einladung. Ich freue mich, heute mehr über das Team zu erfahren.", en: "Thank you for the invitation. I'm glad to learn more about the team today." },
    { de: "In zwei Minuten: Ich bin …, habe … studiert und zuletzt bei … an … gearbeitet.", en: "In two minutes: I'm …, studied … and most recently worked on … at …" },
    { de: "An der BMW Group begeistert mich besonders …", en: "What excites me most about the BMW Group is …" },
    { de: "Ein Beispiel aus meinem letzten Projekt zeigt das gut: …", en: "An example from my last project shows this well: …" },
    { de: "In der Gruppe ist mir wichtig, dass alle zu Wort kommen.", en: "In a group, it's important to me that everyone gets a say." },
    { de: "Darf ich kurz zusammenfassen, wie ich die Aufgabe verstanden habe?", en: "May I briefly sum up how I understood the task?" },
  ],
  opener: {
    de: "Herzlich willkommen bei der BMW Group. Bitte stellen Sie sich in etwa zwei Minuten vor – wer Sie sind und was Sie zu uns führt.",
    en: "Welcome to the BMW Group. Please introduce yourself in about two minutes – who you are and what brings you to us.",
  },
  questions: [
    { id: "q1", category: "WHY_COMPANY", de: "Warum die BMW Group – und nicht einer unserer Wettbewerber?", en: "Why the BMW Group – and not one of our competitors?" },
    { id: "q2", category: "WHY_ROLE", de: "Welche unserer Marken oder Jobfelder interessiert Sie am meisten, und warum?", en: "Which of our brands or job fields interests you most, and why?" },
    { id: "q3", category: "TEAMWORK", de: "Stellen Sie sich vor, Ihre Gruppe ist bei einer Aufgabe uneinig. Welche Rolle übernehmen Sie?", en: "Imagine your group disagrees on a task. What role do you take on?" },
    { id: "q4", category: "EXPERIENCE", de: "Beschreiben Sie kurz einen Fall aus Ihrem Lebenslauf, auf den Sie besonders stolz sind.", en: "Briefly describe a case from your CV that you are particularly proud of." },
    { id: "q5", category: "MOTIVATION", de: "Was motiviert Sie, auch dann Leistung zu bringen, wenn es schwierig wird?", en: "What motivates you to perform even when things get difficult?" },
    { id: "q6", category: "SITUATIONAL", de: "Sie sollen in einer Woche ein neues Fachthema vor Kolleginnen und Kollegen präsentieren. Wie bereiten Sie sich vor?", en: "You have one week to present a new specialist topic to colleagues. How do you prepare?" },
    { id: "q7", category: "STRENGTHS", de: "Was ist Ihre größte Stärke, und wo haben Sie sie zuletzt eingesetzt?", en: "What is your greatest strength, and where did you last use it?" },
    { id: "q8", category: "WEAKNESSES", de: "Welche Rückmeldung haben Sie zuletzt bekommen, und was haben Sie daraus gemacht?", en: "What feedback did you last receive, and what did you do with it?" },
    { id: "q9", category: "CONFLICT", de: "Erzählen Sie von einer Situation, in der Sie ehrlich Nein sagen mussten.", en: "Tell us about a situation in which you had to honestly say no." },
    { id: "q10", category: "CAREER_GOALS", de: "Wie möchten Sie sich in den nächsten Jahren bei der BMW Group weiterentwickeln?", en: "How would you like to develop at the BMW Group over the next few years?" },
    { id: "q11", category: "SALARY", de: "Wie sehen Ihre Gehaltsvorstellungen aus, und wann könnten Sie anfangen?", en: "What are your salary expectations, and when could you start?" },
    { id: "q12", category: "QUESTIONS_FOR_INTERVIEWER", de: "Was möchten Sie noch von uns wissen?", en: "What else would you like to know from us?" },
  ],
  sources: [
    { title: "BMW Group – Application tips & selection process", url: "https://www.bmwgroup.jobs/de/en/professionals/application-tips.html" },
    { title: "BMW Group – Apply", url: "https://bmwgroup.jobs/de/en/jobs/apply.html" },
    { title: "BMW Group – Application tips (global)", url: "https://bmwgroup.jobs/en/application-tips.html" },
  ],
  checkedAt: CHECKED,
};

// ---------------------------------------------------------------- SAP

const sap: CompanyGuide = {
  slug: "sap",
  name: "SAP",
  mark: "SAP",
  industry: "software",
  headquarters: "Walldorf",
  about: [
    {
      text: {
        de: "Business-Software: Laut SAP helfen die Lösungen 99 der 100 größten Unternehmen der Welt; SAP-Kunden erwirtschaften 84 % des globalen Handels.",
        en: "Business software: SAP says its solutions help run 99 of the world's 100 largest companies; SAP customers generate 84% of global commerce.",
      },
      src: 1,
    },
  ],
  coreFields: ["software_it", "data_ai"],
  areas: [
    { name: "Engineering", about: { de: "Software-Entwicklung, Cloud, KI", en: "Software development, cloud, AI" }, fields: ["software_it", "data_ai"], src: 2 },
    { name: "Consulting", about: { de: "Beratung bei Kunden rund um SAP-Lösungen", en: "Consulting customers on SAP solutions" }, fields: ["software_it", "business_finance", "mechanical", "logistics"], src: 2 },
    { name: "Sales", about: { de: "Vertrieb von Software-Lösungen", en: "Selling software solutions" }, fields: ["marketing_sales"], src: 2 },
    { name: "Operations", about: { de: "Betrieb und interne Funktionen", en: "Operations and internal functions" }, fields: ["business_finance", "logistics"], src: 2 },
  ],
  lookFor: [
    { text: { de: "Fähigkeiten, Erfahrung und Motivation – danach wird jede Bewerbung geprüft", en: "Skills, experience and motivation – what every application is reviewed for" }, src: 0 },
    { text: { de: "Bei Berufseinsteigern: Potenzial, Neugier und übertragbare Fähigkeiten", en: "For early careers: potential, curiosity and transferable skills" }, src: 1 },
    { text: { de: "„Wie du denkst, nicht nur was du studiert hast“", en: "“How you think, not just what you studied”" }, src: 1 },
    { text: { de: "Du musst nicht jede Anforderung erfüllen – konzentriere dich auf deine Stärken.", en: "You don't need to meet every requirement – focus on your strengths." }, src: 1 },
  ],
  process: [
    { step: { de: "Suchen & bewerben", en: "Search & apply" }, detail: { de: "Online, auch auf mehrere Stellen", en: "Online, also for several roles" }, src: 0 },
    { step: { de: "Prüfung der Bewerbung", en: "Application review" }, detail: { de: "Fähigkeiten, Erfahrung, Motivation", en: "Skills, experience, motivation" }, src: 0 },
    {
      step: { de: "Interviews & Assessments", en: "Interviews & assessments" },
      detail: { de: "Recruiter, Hiring Manager, ggf. technische oder Verhaltens-Assessments", en: "Recruiter, hiring manager, possibly technical or behavioural assessments" },
      src: 0,
    },
    { step: { de: "Angebot & Onboarding", en: "Offer & onboarding" }, src: 0 },
  ],
  processNote: {
    text: { de: "Die Dauer hängt von Rolle, Team und Standort ab; dein Recruiter sagt dir vor jeder Stufe, was dich erwartet.", en: "Timing depends on role, team and location; your recruiter tells you what to expect before each stage." },
    src: 0,
  },
  german: {
    badge: "englishOk",
    facts: [
      { text: { de: "SAP bevorzugt Bewerbungen auf Englisch – auch in Deutschland.", en: "SAP prefers applications in English – in Germany too." }, src: 0 },
      { text: { de: "Deutsch-Anforderungen nennt die Karriereseite nicht – sie stehen in der jeweiligen Stellenanzeige.", en: "The careers site states no German requirements – they're in each job ad." }, src: 0 },
      {
        text: {
          de: "Rechne mit Interviews auf Englisch; in kundennahen Rollen in Deutschland ist Deutsch trotzdem ein klarer Vorteil.",
          en: "Expect interviews in English; in customer-facing roles in Germany, German is still a clear advantage.",
        },
      },
    ],
  },
  applicationTips: [
    { text: { de: "Passe deine Bewerbung an jede Stelle an.", en: "Tailor your application to each role." }, src: 1 },
    {
      text: {
        de: "KI-Tools sind „in vernünftigem Rahmen“ erlaubt – die Bewerbung muss aber deine echte Erfahrung zeigen.",
        en: "AI tools are allowed “within reasonable limits” – but the application must reflect your real experience.",
      },
      src: 0,
    },
    { text: { de: "SAP meldet sich nur von @sap.com-Adressen und fragt nie nach Geld oder Bankdaten.", en: "SAP only contacts you from @sap.com addresses and never asks for money or bank details." }, src: 0 },
  ],
  phrases: [
    { de: "Vielen Dank, dass ich heute hier sein darf – ich freue mich auf das Gespräch über diese Rolle.", en: "Thank you for having me – I'm excited to talk about this role." },
    { de: "Mein Name ist …, ich arbeite seit … Jahren mit … und interessiere mich besonders für Cloud- und Business-Software.", en: "My name is …, I've worked with … for … years and I'm especially interested in cloud and business software." },
    { de: "Mich reizt, dass SAP-Software in so vielen Unternehmen weltweit läuft.", en: "What appeals to me is that SAP software runs in so many companies worldwide." },
    { de: "Lassen Sie mich kurz erklären, wie ich an das Problem herangegangen bin.", en: "Let me briefly explain how I approached the problem." },
    { de: "Das habe ich mir selbst beigebracht, indem …", en: "I taught myself this by …" },
    { de: "Ich bin offen dafür, auch in einem internationalen Team auf Englisch zu arbeiten.", en: "I'm happy to work in English in an international team." },
  ],
  opener: {
    de: "Willkommen bei SAP und danke, dass Sie sich Zeit nehmen. Erzählen Sie uns bitte etwas über sich und was Sie an SAP interessiert.",
    en: "Welcome to SAP, and thank you for your time. Please tell us about yourself and what interests you about SAP.",
  },
  questions: [
    { id: "q1", category: "WHY_COMPANY", de: "Warum möchten Sie bei SAP arbeiten?", en: "Why do you want to work at SAP?" },
    { id: "q2", category: "PROBLEM_SOLVING", de: "Erzählen Sie von einem komplexen Problem und erklären Sie Schritt für Schritt, wie Sie gedacht haben.", en: "Tell us about a complex problem and explain step by step how you thought it through." },
    { id: "q3", category: "MOTIVATION", de: "Was haben Sie sich zuletzt selbst beigebracht, und warum?", en: "What did you last teach yourself, and why?" },
    { id: "q4", category: "EXPERIENCE", de: "Welche Ihrer Fähigkeiten lassen sich gut auf diese Stelle übertragen, auch wenn Sie nicht jede Anforderung erfüllen?", en: "Which of your skills transfer well to this role, even if you don't meet every requirement?" },
    { id: "q5", category: "SITUATIONAL", de: "Ein Kunde versteht eine technische Lösung nicht. Wie erklären Sie sie ihm?", en: "A customer doesn't understand a technical solution. How do you explain it to them?" },
    { id: "q6", category: "TEAMWORK", de: "Wie arbeiten Sie mit Kolleginnen und Kollegen in anderen Ländern und Zeitzonen zusammen?", en: "How do you work with colleagues in other countries and time zones?" },
    { id: "q7", category: "FAILURE", de: "Beschreiben Sie ein Projekt, das nicht wie geplant lief. Was haben Sie gelernt?", en: "Describe a project that didn't go as planned. What did you learn?" },
    { id: "q8", category: "STRENGTHS", de: "Wofür kommen andere in Ihrem Team zu Ihnen?", en: "What do others in your team come to you for?" },
    { id: "q9", category: "WEAKNESSES", de: "In welchem Bereich möchten Sie in den nächsten zwölf Monaten am meisten dazulernen?", en: "In which area would you most like to grow over the next twelve months?" },
    { id: "q10", category: "CONFLICT", de: "Wie gehen Sie damit um, wenn Sie mit der Entscheidung Ihrer Führungskraft nicht einverstanden sind?", en: "How do you handle it when you disagree with your manager's decision?" },
    { id: "q11", category: "CAREER_GOALS", de: "Welche Rolle möchten Sie in drei Jahren haben?", en: "What role would you like to have in three years?" },
    { id: "q12", category: "QUESTIONS_FOR_INTERVIEWER", de: "Welche Fragen haben Sie an uns?", en: "What questions do you have for us?" },
  ],
  sources: [
    { title: "SAP – How we hire", url: "https://jobs.sap.com/en/how-we-hire/" },
    { title: "SAP – Students and graduates", url: "https://jobs.sap.com/en/students-and-graduates/" },
    { title: "SAP Careers", url: "https://jobs.sap.com/en/" },
  ],
  checkedAt: CHECKED,
};

// ---------------------------------------------------------------- Siemens

const siemens: CompanyGuide = {
  slug: "siemens",
  name: "Siemens",
  mark: "SIE",
  industry: "technology",
  headquarters: "München",
  about: [
    {
      text: {
        de: "Technologiekonzern mit Wirkung in smarten Städten, sauberer Mobilität, nachhaltigerer Industrie und KI; Siemens bezeichnet sich als „globaler Vorreiter bei KI“.",
        en: "A technology company working on smarter cities, cleaner mobility, more sustainable industries and AI; Siemens calls itself “a global leader in AI”.",
      },
      src: 0,
    },
  ],
  // Automation and electrical engineering are the core; software is a big area, but adjacent.
  coreFields: ["electrical", "mechanical"],
  areas: [
    { name: "Digital Industries", about: { de: "Automatisierung und Digitalisierung für die Industrie, inkl. Industrie-Software", en: "Automation and digitalisation for industry, incl. industrial software" }, fields: ["software_it", "electrical", "mechanical", "data_ai"], src: 3 },
    { name: "Smart Infrastructure", about: { de: "Energiesysteme, Gebäude und Industrie vernetzen", en: "Connecting energy systems, buildings and industries" }, fields: ["electrical", "civil", "software_it"], src: 3 },
    { name: "Mobility", about: { de: "Digitale Lösungen und Infrastruktur für Bahn- und Mobilitätsbetreiber", en: "Digital solutions and infrastructure for rail and mobility operators" }, fields: ["electrical", "mechanical", "software_it"], src: 3 },
    { name: "Siemens Advanta", about: { de: "Beratung für digitale und nachhaltige Transformation", en: "Consulting for digital and sustainability transformation" }, fields: ["business_finance", "software_it", "data_ai"], src: 3 },
    { name: "Siemens Financial Services", about: { de: "Finanzierungslösungen für Unternehmen", en: "Financing solutions for businesses" }, fields: ["business_finance"], src: 3 },
  ],
  lookFor: [
    { text: { de: "„Be yourself“ – zeig, wie du den Alltag mit Siemens verändern kannst", en: "“Be yourself” – show how you can transform the everyday with Siemens" }, src: 0 },
    { text: { de: "Wissen über Siemens: Geschichte, Entwicklung und aktuelle Kennzahlen", en: "Knowledge of Siemens: history, evolution and current facts and figures" }, src: 2 },
    {
      text: {
        de: "Verbinde deine Erfahrung konkret mit einem der Felder: Städte, Mobilität, Industrie, KI.",
        en: "Connect your experience concretely to one of the fields: cities, mobility, industry, AI.",
      },
    },
  ],
  process: [
    { step: { de: "Finden & bewerben", en: "Find & apply" }, detail: { de: "Online mit Lebenslauf; KI schlägt passende Stellen vor", en: "Online with your CV; AI suggests matching roles" }, src: 0 },
    { step: { de: "Kontakt & Kennenlernen", en: "Contact & meet" }, detail: { de: "Bei Passung: Einladung zum Interview (auch per Video)", en: "If you match: interview invitation (video too)" }, src: 0 },
    { step: { de: "Angebot & Onboarding", en: "Offer & onboarding" }, src: 0 },
  ],
  processNote: {
    text: { de: "Dauer und Assessments nennt Siemens nicht; schau regelmäßig in dein Bewerber-Dashboard.", en: "Siemens doesn't state durations or assessment formats; check your applicant dashboard regularly." },
    src: 0,
  },
  german: {
    badge: "notStated",
    facts: [
      {
        text: {
          de: "Die geprüften Karriereseiten nennen keine Deutsch- oder Englisch-Anforderung – sie steht in der jeweiligen Stellenanzeige.",
          en: "The career pages we checked state no German or English requirement – it's in each job ad.",
        },
        src: 2,
      },
      {
        text: {
          de: "Ausbildung und duales Studium in Deutschland laufen über eine eigene Seite (ausbildung.siemens.com) – dort ist Deutsch in der Regel Voraussetzung.",
          en: "Apprenticeships and dual study in Germany run through a separate site (ausbildung.siemens.com) – German is usually required there.",
        },
      },
    ],
  },
  applicationTips: [
    { text: { de: "Initiativbewerbungen nimmt Siemens derzeit nicht an – richte stattdessen Job-Alerts ein.", en: "Siemens currently doesn't accept unsolicited applications – set up job alerts instead." }, src: 2 },
    {
      text: {
        de: "KI zum Polieren von Lebenslauf und Anschreiben ist erlaubt – im Live-Interview und in Assessments nicht.",
        en: "AI to polish your CV and cover letter is fine – but not during live interviews or assessments.",
      },
      src: 0,
    },
    { text: { de: "KI trifft bei Siemens keine Einstellungsentscheidungen.", en: "At Siemens, AI makes no hiring decisions." }, src: 0 },
    {
      text: {
        de: "Einstiege: Praktika, Werkstudentenjobs, Ausbildung, Graduate Program und Einstiegsrollen.",
        en: "Entry routes: internships, working student jobs, apprenticeships, graduate program and entry-level roles.",
      },
      src: 1,
    },
  ],
  phrases: [
    { de: "Vielen Dank für die Gelegenheit, mich heute vorzustellen.", en: "Thank you for the opportunity to introduce myself today." },
    { de: "Ich habe … studiert und mich auf … spezialisiert.", en: "I studied … and specialised in …" },
    { de: "Siemens verbinde ich mit Technologie, die Städte, Industrie und Mobilität nachhaltiger macht.", en: "I associate Siemens with technology that makes cities, industry and mobility more sustainable." },
    { de: "Besonders interessiert mich der Bereich …, weil …", en: "I'm particularly interested in …, because …" },
    { de: "Ich habe mich auf das Gespräch vorbereitet und mir die aktuellen Zahlen angesehen.", en: "I prepared for this conversation and looked at the current figures." },
    { de: "Können Sie mir mehr darüber erzählen, wie das Team arbeitet?", en: "Could you tell me more about how the team works?" },
  ],
  opener: {
    de: "Herzlich willkommen bei Siemens. Stellen Sie sich bitte kurz vor und erzählen Sie uns, in welchem Bereich Sie bei Siemens etwas bewegen möchten.",
    en: "Welcome to Siemens. Please introduce yourself briefly and tell us in which area you'd like to make a difference at Siemens.",
  },
  questions: [
    { id: "q1", category: "WHY_COMPANY", de: "Was wissen Sie über Siemens, und warum wollen Sie gerade hier arbeiten?", en: "What do you know about Siemens, and why do you want to work here in particular?" },
    { id: "q2", category: "MOTIVATION", de: "Welches unserer Themen – Städte, Mobilität, Industrie oder KI – begeistert Sie am meisten?", en: "Which of our topics – cities, mobility, industry or AI – excites you most?" },
    { id: "q3", category: "PROBLEM_SOLVING", de: "Beschreiben Sie, wie Sie einen Prozess effizienter oder nachhaltiger gemacht haben.", en: "Describe how you made a process more efficient or more sustainable." },
    { id: "q4", category: "EXPERIENCE", de: "Welche Erfahrung mit Digitalisierung oder Automatisierung bringen Sie mit?", en: "What experience with digitalisation or automation do you bring?" },
    { id: "q5", category: "SITUATIONAL", de: "Ein neues KI-Tool soll im Team eingeführt werden, aber einige Kollegen sind skeptisch. Was tun Sie?", en: "A new AI tool is being introduced to the team, but some colleagues are sceptical. What do you do?" },
    { id: "q6", category: "TEAMWORK", de: "Erzählen Sie von einem Projekt, bei dem Sie mit anderen Fachbereichen zusammengearbeitet haben.", en: "Tell us about a project where you worked with other departments." },
    { id: "q7", category: "STRENGTHS", de: "Welche Stärke hilft Ihnen am meisten, komplexe technische Themen zu verstehen?", en: "Which strength helps you most in understanding complex technical topics?" },
    { id: "q8", category: "WEAKNESSES", de: "Was fällt Ihnen bei der Arbeit noch schwer, und wie gehen Sie damit um?", en: "What do you still find difficult at work, and how do you deal with it?" },
    { id: "q9", category: "CONFLICT", de: "Beschreiben Sie einen Konflikt im Team und Ihren Beitrag zur Lösung.", en: "Describe a conflict in a team and your contribution to solving it." },
    { id: "q10", category: "PRESSURE", de: "Wie priorisieren Sie, wenn ein Kunde und Ihr Team gleichzeitig etwas Dringendes brauchen?", en: "How do you prioritise when a customer and your team both need something urgent?" },
    { id: "q11", category: "CAREER_GOALS", de: "Wie stellen Sie sich Ihre Entwicklung in einem großen Technologiekonzern vor?", en: "How do you picture your development in a large technology company?" },
    { id: "q12", category: "QUESTIONS_FOR_INTERVIEWER", de: "Haben Sie noch Fragen an uns?", en: "Do you have any questions for us?" },
  ],
  sources: [
    { title: "Siemens – How to apply", url: "https://www.siemens.com/en-us/company/jobs/how-to-apply" },
    { title: "Siemens – Early careers", url: "https://www.siemens.com/en-us/company/jobs/early-careers/" },
    { title: "Siemens – Jobs FAQ", url: "https://www.siemens.com/en-gb/company/jobs/faq" },
    { title: "Siemens – Businesses", url: "https://www.siemens.com/global/en/company/about/businesses.html" },
  ],
  checkedAt: CHECKED,
};

// ---------------------------------------------------------------- Bosch

const bosch: CompanyGuide = {
  slug: "bosch",
  name: "Bosch",
  mark: "BOS",
  industry: "technology",
  headquarters: "Gerlingen (Stuttgart)",
  about: [
    {
      text: {
        de: "Vier Unternehmensbereiche: Mobility, Industrial Technology, Consumer Goods sowie Energy and Building Technology – Produkte kombiniert mit Sensorik, Software und Services.",
        en: "Four business sectors: Mobility, Industrial Technology, Consumer Goods, and Energy and Building Technology – products combined with sensors, software and services.",
      },
      src: 0,
    },
    {
      text: { de: "Bosch ist unabhängig von der Börse und dem Zweck der Robert Bosch Stiftung verpflichtet.", en: "Bosch is independent of the stock markets and bound to the purpose of the Robert Bosch Stiftung." },
      src: 1,
    },
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    { name: "Mobility", about: { de: "Technik und Software rund ums Fahrzeug", en: "Technology and software for vehicles" }, fields: ["mechanical", "electrical", "software_it"], src: 0 },
    { name: "Industrial Technology", about: { de: "Industrietechnik", en: "Industrial technology" }, fields: ["mechanical", "electrical"], src: 0 },
    { name: "Consumer Goods", about: { de: "Konsumgüter wie Hausgeräte und Elektrowerkzeuge", en: "Consumer goods such as appliances and power tools" }, fields: ["mechanical", "marketing_sales"], src: 0 },
    { name: "Energy and Building Technology", about: { de: "Energie- und Gebäudetechnik", en: "Energy and building technology" }, fields: ["electrical", "civil"], src: 0 },
    { name: "Software & Services (bereichsübergreifend)", about: { de: "Produkte kombiniert mit Sensorik, Software und Services", en: "Products combined with sensors, software and services" }, fields: ["software_it", "data_ai"], src: 4 },
  ],
  lookFor: [
    {
      text: { de: "Neugierige, kreative Menschen, die den Status quo hinterfragen und neue Herausforderungen suchen", en: "Curious, creative people who question the status quo and look for new challenges" },
      src: 3,
    },
    { text: { de: "Werte wie Offenheit, Respekt, Fairness, Vielfalt und Nachhaltigkeit", en: "Values such as openness, respect, fairness, diversity and sustainability" }, src: 0 },
    {
      text: { de: "Strukturierte, selbstständige Arbeitsweise, Problemlösung und Teamgeist", en: "A structured, independent way of working, problem solving and team spirit" },
      src: 3,
    },
    { text: { de: "Ehrlichkeit: „Sei aufrichtig und gib dich nicht anders, als du bist.“", en: "Sincerity: “Be sincere and don't try to be something you are not.”" }, src: 3 },
  ],
  process: [
    { step: { de: "Online-Bewerbung", en: "Online application" }, detail: { de: "Rückmeldung meist nach 1–3 Wochen", en: "Feedback usually within 1–3 weeks" }, src: 0 },
    { step: { de: "Screening", en: "Screening" }, src: 0 },
    { step: { de: "Ein oder mehrere Interviews", en: "One or more interviews" }, detail: { de: "Per Video oder vor Ort; oft zuerst telefonisch", en: "Video or on site; often a phone interview first" }, src: 0 },
    {
      step: { de: "Assessment oder Fallstudie", en: "Assessment or case study" },
      detail: { de: "Für manche Rollen: Technik-Tests, Coding, Case oder Präsentation", en: "For some roles: technical tests, coding, case or presentation" },
      src: 0,
    },
  ],
  processNote: {
    text: { de: "Insgesamt meist 2–6 Wochen, je nach Rolle und Land.", en: "Usually 2–6 weeks overall, depending on role and country." },
    src: 0,
  },
  german: {
    badge: "jobAd",
    facts: [
      {
        text: {
          de: "Bewirb dich in der Sprache der Stellenanzeige – das Interview findet wahrscheinlich ebenfalls in dieser Sprache statt.",
          en: "Apply in the language of the job ad – the interview will likely be held in that language too.",
        },
        src: 0,
      },
      {
        text: {
          de: "Englisch ist in globalen Teams verbreitet; in Rollen mit Kundenkontakt kann die Landessprache Pflicht sein.",
          en: "English is common in global teams; customer-facing roles may require the local language.",
        },
        src: 0,
      },
    ],
  },
  applicationTips: [
    {
      text: {
        de: "Ein Lebenslauf ist immer Pflicht; ein Anschreiben wird empfohlen, wenn Motivation und Passung wichtig sind.",
        en: "A CV is always required; a cover letter is recommended when motivation and fit matter.",
      },
      src: 0,
    },
    { text: { de: "Ein Bewerbungsfoto ist kein Muss mehr.", en: "A photo is no longer required." }, src: 2 },
    {
      text: {
        de: "Mehrere Bewerbungen sind okay, wenn eine gewisse Konsistenz erkennbar ist. Gib bei Rückfragen immer die Job-ID an.",
        en: "Several applications are fine if some consistency is visible. Always quote the job ID when you contact them.",
      },
      src: 2,
    },
    { text: { de: "Vorbereitung: Stellenanzeige, eigene Projekte und die Bosch-Geschäftsbereiche durchgehen.", en: "Preparation: review the job ad, your projects and Bosch's business sectors." }, src: 0 },
  ],
  phrases: [
    { de: "Vielen Dank für die Einladung – ich freue mich, Sie kennenzulernen.", en: "Thank you for the invitation – I'm glad to meet you." },
    { de: "Ich bin …, habe … studiert und zuletzt im Bereich … gearbeitet.", en: "I'm …, studied … and most recently worked in …" },
    { de: "Bosch verbinde ich mit Technik, die das Leben verbessert – vom Auto bis zum Haushaltsgerät.", en: "I associate Bosch with technology that improves life – from cars to home appliances." },
    { de: "Mich interessiert besonders der Unternehmensbereich …", en: "I'm particularly interested in the … business sector." },
    { de: "Ich habe dabei bewusst hinterfragt, ob es einen besseren Weg gibt.", en: "I deliberately questioned whether there was a better way." },
    { de: "Was sind aus Ihrer Sicht die größten Herausforderungen in dieser Rolle?", en: "What do you see as the biggest challenges in this role?" },
  ],
  opener: {
    de: "Herzlich willkommen bei Bosch. Erzählen Sie uns bitte etwas über sich und warum Sie sich für Bosch interessieren.",
    en: "Welcome to Bosch. Please tell us about yourself and why you're interested in Bosch.",
  },
  questions: [
    { id: "q1", category: "WHY_COMPANY", de: "Warum Bosch? Was unterscheidet uns für Sie von anderen Arbeitgebern?", en: "Why Bosch? What sets us apart from other employers for you?" },
    { id: "q2", category: "WHY_ROLE", de: "Welcher unserer vier Unternehmensbereiche passt am besten zu Ihnen, und warum?", en: "Which of our four business sectors suits you best, and why?" },
    { id: "q3", category: "PROBLEM_SOLVING", de: "Erzählen Sie von einer Situation, in der Sie den Status quo hinterfragt und etwas verbessert haben.", en: "Tell us about a time you questioned the status quo and improved something." },
    { id: "q4", category: "EXPERIENCE", de: "Welches Ihrer Projekte zeigt am besten, wie strukturiert und selbstständig Sie arbeiten?", en: "Which of your projects best shows how structured and independently you work?" },
    { id: "q5", category: "TEAMWORK", de: "Was bedeutet Teamgeist für Sie – an einem konkreten Beispiel?", en: "What does team spirit mean to you – with a concrete example?" },
    { id: "q6", category: "SITUATIONAL", de: "Ihr Team soll eine Lösung entwickeln, die zugleich günstiger und nachhaltiger ist. Wie gehen Sie vor?", en: "Your team must develop a solution that is both cheaper and more sustainable. How do you go about it?" },
    { id: "q7", category: "STRENGTHS", de: "Was können Sie besonders gut, und woran merkt man das im Arbeitsalltag?", en: "What are you particularly good at, and how does it show in daily work?" },
    { id: "q8", category: "WEAKNESSES", de: "Welche Eigenschaft möchten Sie an sich noch weiterentwickeln?", en: "Which quality would you still like to develop?" },
    { id: "q9", category: "CONFLICT", de: "Wie gehen Sie respektvoll mit einer Kollegin oder einem Kollegen um, die oder der eine andere Meinung hat?", en: "How do you deal respectfully with a colleague who holds a different opinion?" },
    { id: "q10", category: "FAILURE", de: "Erzählen Sie von einem Fehler, den Sie gemacht haben, und was Sie daraus gelernt haben.", en: "Tell us about a mistake you made and what you learned from it." },
    { id: "q11", category: "CAREER_GOALS", de: "Wie stellen Sie sich Ihre Entwicklung bei Bosch vor?", en: "How do you picture your development at Bosch?" },
    { id: "q12", category: "QUESTIONS_FOR_INTERVIEWER", de: "Welche Fragen haben Sie an uns?", en: "What questions do you have for us?" },
  ],
  sources: [
    { title: "Bosch – Careers FAQ", url: "https://www.bosch.com/careers/faq/" },
    { title: "Bosch – Why Bosch", url: "https://www.bosch.com/careers/why-bosch/" },
    { title: "Bosch Karriere – FAQ", url: "https://www.bosch.de/karriere/faq/" },
    { title: "Bosch UK – Start your career", url: "https://www.bosch.co.uk/careers/start-your-career/" },
    { title: "Bosch – Careers", url: "https://www.bosch.com/careers/" },
  ],
  checkedAt: CHECKED,
};

import { MORE_GUIDES } from "./guides-more";

export const COMPANY_GUIDES: CompanyGuide[] = [mercedes, bmw, sap, siemens, bosch, ...MORE_GUIDES];

const BY_SLUG = new Map(COMPANY_GUIDES.map((g) => [g.slug, g]));

export function getCompanyGuide(slug: string): CompanyGuide | null {
  return BY_SLUG.get(slug) ?? null;
}

export type RoleFit = "core" | "adjacent" | "outside" | "unknown";

/** How a candidate's job field fits the company: core business, another area of it, or outside. */
export function roleFit(guide: CompanyGuide, field: JobFieldKey | null): RoleFit {
  if (!field) return "unknown";
  if (guide.coreFields.includes(field)) return "core";
  if (guide.areas.some((a) => a.fields.includes(field))) return "adjacent";
  return "outside";
}

/** Areas where this field typically works (the best match first). */
export function areasForField(guide: CompanyGuide, field: JobFieldKey | null): BusinessArea[] {
  return field ? guide.areas.filter((a) => a.fields.includes(field)) : [];
}

export const COMPANY_QUESTION_PREFIX = "CO:";

export function companyQuestionCode(slug: string, id: string) {
  return `${COMPANY_QUESTION_PREFIX}${slug}:${id}`;
}
