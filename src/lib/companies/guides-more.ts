/*
 * The remaining 25 company guides (same rules as guides.ts):
 *   - a Fact with `src` is stated on that official company page (checked 2026-12-03);
 *   - a Fact without `src` is NordStern's general advice;
 *   - practice questions are AI-generated practice material, not reported interview questions.
 * Where a company's site blocked automated reading, facts come from the official pages
 * themselves as found via search; anything not found is said to be "not stated".
 * Greeting, standard phrases and the general HR questions are built by `guide()`.
 */

import type { BusinessArea, CompanyGuide, Fact, GermanBadge, IndustryKey, L, PracticeQuestion } from "./guides";
import type { QuestionCategory } from "@/generated/prisma/enums";
import type { JobFieldKey } from "@/lib/jobs/fields";

const CHECKED = "2026-12-03";

const f = (de: string, en: string, src?: number): Fact => ({ text: { de, en }, ...(src !== undefined ? { src } : {}) });
const st = (de: string, en: string, dDe?: string, dEn?: string, src?: number) => ({
  step: { de, en },
  ...(dDe && dEn ? { detail: { de: dDe, en: dEn } } : {}),
  ...(src !== undefined ? { src } : {}),
});
const area = (name: string, de: string, en: string, fields: JobFieldKey[], src: number): BusinessArea => ({ name, about: { de, en }, fields, src });
const q = (id: string, category: QuestionCategory, de: string, en: string): PracticeQuestion => ({ id, category, de, en });

const NOT_STATED_GERMAN = f(
  "Die geprüften offiziellen Seiten nennen keine allgemeine Deutsch-Anforderung – sie steht in der jeweiligen Stellenanzeige.",
  "The official pages we checked state no general German requirement – it's in each job ad.",
);

interface GuideInput {
  slug: string;
  name: string;
  mark: string;
  industry: IndustryKey;
  headquarters: string;
  /** Dative phrase, e.g. "bei der Deutschen Bank". */
  bei: string;
  /** English "at …", e.g. "at Deutsche Bank". */
  at: string;
  /** "X verbinde ich mit …" — what the company stands for (from its own pages). */
  hook: L;
  about: Fact[];
  areas: BusinessArea[];
  coreFields: JobFieldKey[];
  lookFor: Fact[];
  process: CompanyGuide["process"];
  processNote?: Fact;
  german: { badge: GermanBadge; facts: Fact[] };
  applicationTips: Fact[];
  /** Company-specific practice questions (the general HR ones are added automatically). */
  specific: PracticeQuestion[];
  sources: { title: string; url: string }[];
}

/** Builds a full guide: company greeting, phrases and a 12-question practice list. */
function guide(g: GuideInput): CompanyGuide {
  const general: PracticeQuestion[] = [
    q("g1", "WHY_COMPANY", `Warum möchten Sie gerade ${g.bei} arbeiten?`, `Why do you want to work ${g.at} in particular?`),
    q("g2", "TEAMWORK", "Erzählen Sie von einem Projekt, in dem Sie im Team ein schwieriges Ziel erreicht haben.", "Tell us about a project where you reached a difficult goal as a team."),
    q("g3", "STRENGTHS", `Welche Ihrer Stärken würde Ihr Team ${g.bei} am meisten schätzen?`, `Which of your strengths would your team ${g.at} value most?`),
    q("g4", "WEAKNESSES", "Woran arbeiten Sie gerade, um sich fachlich oder persönlich weiterzuentwickeln?", "What are you currently working on to develop professionally or personally?"),
    q("g5", "CONFLICT", "Beschreiben Sie eine Meinungsverschiedenheit im Team und wie Sie sie gelöst haben.", "Describe a disagreement in a team and how you resolved it."),
    q("g6", "PRESSURE", "Wie gehen Sie vor, wenn mehrere wichtige Deadlines gleichzeitig anstehen?", "How do you proceed when several important deadlines come up at once?"),
    q("g7", "FAILURE", "Erzählen Sie von einem Fehler, den Sie gemacht haben, und was Sie daraus gelernt haben.", "Tell us about a mistake you made and what you learned from it."),
    q("g8", "CAREER_GOALS", `Wo sehen Sie sich in fünf Jahren ${g.bei}?`, `Where do you see yourself in five years ${g.at}?`),
  ];
  const usedCategories = new Set(g.specific.map((s) => s.category));
  const fillers = general.filter((x) => !usedCategories.has(x.category)).slice(0, Math.max(0, 11 - g.specific.length));
  const closing = q("q12", "QUESTIONS_FOR_INTERVIEWER", "Welche Fragen haben Sie an uns?", "What questions do you have for us?");

  return {
    slug: g.slug,
    name: g.name,
    mark: g.mark,
    industry: g.industry,
    headquarters: g.headquarters,
    about: g.about,
    areas: g.areas,
    coreFields: g.coreFields,
    lookFor: g.lookFor,
    process: g.process,
    ...(g.processNote ? { processNote: g.processNote } : {}),
    german: g.german,
    applicationTips: g.applicationTips,
    phrases: [
      { de: "Vielen Dank für die Einladung – ich freue mich sehr auf das Gespräch.", en: "Thank you for the invitation – I'm really looking forward to our conversation." },
      { de: "Mein Name ist …, ich habe … studiert und arbeite seit … Jahren im Bereich …", en: "My name is …, I studied … and have worked in … for … years." },
      { de: `${g.name} verbinde ich mit ${g.hook.de}.`, en: `I associate ${g.name} with ${g.hook.en}.` },
      { de: "Besonders reizt mich an dieser Stelle, dass …", en: "What particularly appeals to me about this role is that …" },
      { de: "Darf ich dazu kurz ein konkretes Beispiel nennen?", en: "May I give a short, concrete example?" },
      { de: "Was sind aus Ihrer Sicht die größten Herausforderungen in dieser Rolle?", en: "What do you see as the biggest challenges in this role?" },
    ],
    opener: {
      de: `Herzlich willkommen ${g.bei} und vielen Dank für Ihr Interesse. Erzählen Sie uns bitte kurz etwas über sich und was Sie zu uns führt.`,
      en: `Welcome ${g.at.replace(/^at /, "to ")}, and thank you for your interest. Please tell us a little about yourself and what brings you to us.`,
    },
    questions: [...g.specific, ...fillers, closing],
    sources: g.sources,
    checkedAt: CHECKED,
  };
}

// ================================================================= Automobil

const porsche = guide({
  slug: "porsche",
  name: "Porsche",
  mark: "POR",
  industry: "automotive",
  headquarters: "Stuttgart-Zuffenhausen",
  bei: "bei Porsche",
  at: "at Porsche",
  hook: { de: "Sportwagen und echter Leidenschaft für Produkte", en: "sports cars and real passion for products" },
  about: [
    f("Dr. Ing. h.c. F. Porsche AG mit Stammwerk in Zuffenhausen; zur Gruppe gehören u. a. Porsche Leipzig, Porsche Engineering und die Porsche Zentren.", "Dr. Ing. h.c. F. Porsche AG with its main plant in Zuffenhausen; the group includes Porsche Leipzig, Porsche Engineering and the Porsche Centres.", 1),
    f("Direkteinstieg ist in fast allen Unternehmensbereichen und an allen Standorten möglich.", "Direct entry is possible in almost all business areas and at all locations.", 2),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Fahrzeugentwicklung & Produktion", "Entwicklung und Fertigung der Sportwagen", "Developing and building the sports cars", ["mechanical", "electrical", "logistics"], 2),
    area("Porsche Engineering", "Engineering-Dienstleistungen innerhalb der Gruppe", "Engineering services within the group", ["mechanical", "electrical", "software_it"], 1),
    area("Vertrieb & Porsche Zentren", "Handel und Kundenbetreuung", "Sales and customer care", ["marketing_sales", "business_finance"], 1),
  ],
  lookFor: [
    f("Teamfähigkeit, Einsatzbereitschaft und ein selbstständiger, strukturierter Arbeitsstil", "Teamwork, commitment and an independent, structured way of working", 2),
    f("Relevante Praxiserfahrung und/oder hohe Affinität zum Themengebiet", "Relevant practical experience and/or a strong affinity for the subject", 2),
    f("Begeisterung und Leidenschaft für die Produkte", "Enthusiasm and passion for the products", 2),
    f("Zeig in der Bewerbung auch deine persönliche Seite.", "Show your personal side in the application too.", 2),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Nur über den Link in der Stellenanzeige", "Only via the link in the job ad", 1),
    st("Auswahlverfahren", "Selection", "Je nach Stelle; für Ausbildung/duales Studium: 90-minütiger Eignungstest und Auswahltag", "Depends on the role; for apprenticeships/dual study: 90-minute aptitude test and selection day", 1),
    st("Zusage", "Offer"),
  ],
  processNote: f("Eine allgemeine Dauer des Bewerbungsverfahrens nennt Porsche nicht.", "Porsche gives no general duration for the application process.", 1),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Für Praktika können Sprachnachweise beigefügt werden.", "For internships, language certificates may be attached.", 1)] },
  applicationTips: [
    f("Der Lebenslauf ist das wichtigste Dokument – ein bis drei Seiten.", "The CV is the most important document – one to three pages.", 1),
    f("Ein Anschreiben ist (außer bei Ausbildung) nicht zwingend erforderlich.", "A cover letter isn't required (except for apprenticeships).", 1),
    f("Bewerbungen per Post oder E-Mail sind nicht möglich.", "Applications by post or email aren't possible.", 1),
    f("Alle offenen Stellen findest du im Karriereportal jobs.porsche.com.", "All open positions are in the career portal jobs.porsche.com.", 0),
  ],
  specific: [
    q("q1", "MOTIVATION", "Was begeistert Sie persönlich an unseren Produkten?", "What personally excites you about our products?"),
    q("q2", "EXPERIENCE", "Welche Praxiserfahrung bringen Sie mit, die direkt zu dieser Stelle passt?", "What practical experience do you bring that fits this role directly?"),
    q("q3", "SITUATIONAL", "Ein Projekt verlangt höchste Qualität, aber der Zeitplan ist knapp. Wie strukturieren Sie Ihre Arbeit?", "A project demands top quality but the schedule is tight. How do you structure your work?"),
  ],
  sources: [
    { title: "Porsche Jobs", url: "https://jobs.porsche.com/" },
    { title: "Porsche – Bewerbung FAQ", url: "https://www.porsche.com/germany/aboutporsche/jobs/application/" },
    { title: "Porsche – Direkteinstieg", url: "https://www.porsche.com/germany/aboutporsche/jobs/professionals/" },
  ],
});

const volkswagen = guide({
  slug: "volkswagen",
  name: "Volkswagen",
  mark: "VW",
  industry: "automotive",
  headquarters: "Wolfsburg",
  bei: "bei Volkswagen",
  at: "at Volkswagen",
  hook: { de: "einem großen Konzern mit vielen starken Marken", en: "a large group with many strong brands" },
  about: [
    f("Der Volkswagen Konzern hat seinen Sitz in Wolfsburg und zehn starke Kernmarken (u. a. Volkswagen, Škoda, SEAT, CUPRA, Audi, Porsche).", "The Volkswagen Group is headquartered in Wolfsburg and has ten strong core brands (incl. Volkswagen, Škoda, SEAT, CUPRA, Audi, Porsche).", 0),
    f("Rund 663.000 Beschäftigte und 111 Produktionsstandorte weltweit.", "Around 663,000 employees and 111 production facilities worldwide.", 0),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Forschung & Entwicklung", "Fahrzeug- und Technikentwicklung, u. a. Cybersecurity", "Vehicle and technology development, incl. cyber security", ["mechanical", "electrical", "software_it"], 1),
    area("Produktion & Logistik", "Fertigung in den Werken", "Manufacturing in the plants", ["mechanical", "electrical", "logistics"], 1),
    area("Marketing & Vertrieb", "Marktforschung, Marketing, Autohaus", "Market research, marketing, dealerships", ["marketing_sales"], 1),
    area("IT & KI", "z. B. duales Studium AI Engineering", "e.g. dual study in AI engineering", ["software_it", "data_ai"], 1),
  ],
  lookFor: [
    f("Expertinnen und Experten mit unterschiedlichsten Fähigkeiten und Erfahrungen", "Experts with a wide range of skills and experience", 1),
    f("Im Interview zählt, wie du komplexe Themen angehst, mit Herausforderungen und Feedback umgehst und Verantwortung übernimmst.", "In the interview it counts how you approach complex topics, handle challenges and feedback, and take responsibility.", 2),
    f("Auch Fragen zu Integrität und Compliance sind üblich.", "Questions on integrity and compliance are common too.", 2),
    f("„Sei einfach du selbst“ – mit konkreten Beispielen.", "\"Just be yourself\" – with concrete examples.", 2),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Dauer laut VW: 2–5 Minuten", "VW says: 2–5 minutes", 1),
    st("Online-Test", "Online test", "Für Berufserfahrene und Doktoranden vor dem Interview", "For professionals and PhD candidates, before the interview", 2),
    st("Digitale Auswahl / Interview", "Digital selection / interview", "Interview, Übungen wie eine Präsentation; Praktika: 30–60 Min. Gespräch mit der Fachabteilung", "Interview, exercises such as a presentation; internships: 30–60 min with the department", 2),
    st("Feedback & Angebot", "Feedback & offer", "Kriterienbasiertes Feedback, oft direktes Angebot", "Criteria-based feedback, often a direct offer", 2),
  ],
  german: {
    badge: "jobAd",
    facts: [
      f("Interviews und Assessment Center finden auf Deutsch oder Englisch statt – je nach Muttersprache und Bedarf der Fachabteilung.", "Interviews and assessment centres are held in German or English – depending on your mother tongue and the department's needs.", 2),
      f("Ausbildung und duales Studium: Gespräche nur auf Deutsch.", "Apprenticeships and dual study: interviews in German only.", 2),
    ],
  },
  applicationTips: [
    f("Lebenslauf tabellarisch, max. 2 Seiten, Schriftgröße nicht unter 11; Sprachkenntnisse am besten mit GER-Niveau (A1–C2).", "Tabular CV, max. 2 pages, font size at least 11; list languages ideally with CEFR levels (A1–C2).", 3),
    f("Ein Anschreiben ist optional – der Lebenslauf allein genügt.", "A cover letter is optional – the CV alone is enough.", 3),
    f("Ein Foto ist freiwillig.", "A photo is voluntary.", 3),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welche Marke des Konzerns interessiert Sie am meisten, und warum?", "Which of the group's brands interests you most, and why?"),
    q("q2", "PROBLEM_SOLVING", "Wie gehen Sie an ein komplexes Thema heran, das Sie noch nicht kennen?", "How do you approach a complex topic you don't know yet?"),
    q("q3", "SITUATIONAL", "Sie bemerken, dass eine Vorgabe nicht ganz den Compliance-Regeln entspricht. Was tun Sie?", "You notice a requirement doesn't quite follow compliance rules. What do you do?"),
  ],
  sources: [
    { title: "Volkswagen Group – About us", url: "https://www.volkswagen-group.com/en/about-us-16013" },
    { title: "Volkswagen Karriere", url: "https://www.volkswagen-karriere.de/" },
    { title: "Volkswagen – Vorstellungsgespräch", url: "https://www.volkswagen-karriere.de/de/alles-zur-bewerbung/vorstellungsgespraech.html" },
    { title: "Volkswagen – Bewerbungstipps", url: "https://www.volkswagen-karriere.de/de/alles-zur-bewerbung/bewerbungstipps.html" },
  ],
});

const audi = guide({
  slug: "audi",
  name: "Audi",
  mark: "AUDI",
  industry: "automotive",
  headquarters: "Ingolstadt",
  bei: "bei Audi",
  at: "at Audi",
  hook: { de: "Premium-Technologie und dem Anspruch, vorne zu fahren", en: "premium technology and the aim to lead the way" },
  about: [
    f("AUDI AG hat zwei Hauptstandorte in Deutschland: Ingolstadt und Neckarsulm – und ist einer der größten Ausbildungsbetriebe Deutschlands.", "AUDI AG has two main locations in Germany, Ingolstadt and Neckarsulm – and is one of Germany's largest training employers.", 0),
    f("Themen: autonomes Fahren, Elektromobilität, KI und Digitalisierung.", "Topics: autonomous driving, electromobility, AI and digitalisation.", 1),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Technische Entwicklung", "Elektromobilität, autonomes Fahren, Hochvolt-Batterien", "Electromobility, autonomous driving, high-voltage batteries", ["mechanical", "electrical", "software_it"], 1),
    area("IT & Technology", "Software Engineering, vernetzte Fahrzeugplattformen, KI", "Software engineering, connected vehicle platforms, AI", ["software_it", "data_ai"], 1),
    area("Produktion", "Fertigung in Ingolstadt und Neckarsulm", "Manufacturing in Ingolstadt and Neckarsulm", ["mechanical", "electrical", "logistics"], 0),
  ],
  lookFor: [
    f("Talente, die Veränderung aktiv gestalten und Mobilität neu denken", "Talents who actively shape change and rethink mobility", 0),
    f("Neben Fachwissen zählt der Mensch hinter der Bewerbung.", "Besides professional skills, the person behind the application counts.", 2),
    f("Lass dich nicht entmutigen, wenn du nicht 100 % der Anforderungen erfüllst.", "Don't be discouraged if you don't meet 100% of the requirements.", 0),
  ],
  process: [
    st("Registrierung im Jobportal", "Register in the job portal", "Dauert nur wenige Minuten", "Takes only a few minutes", 0),
    st("Online-Bewerbung", "Online application", undefined, undefined, 0),
    st("Prüfung durch Recruiting & Fachbereich", "Review by recruiting & department", "Jede Bewerbung wird einzeln geprüft", "Each application is assessed individually", 0),
    st("Interview", "Interview", "Virtuell oder vor Ort", "Virtual or in person", 0),
    st("Auswahltag (für bestimmte Stellen)", "Selection day (certain roles)", "In der Gruppe oder einzeln", "In a group or one-on-one", 0),
    st("Vertrag", "Contract", "Nach Zustimmung der Arbeitnehmervertretung", "After approval by employee representatives", 0),
  ],
  german: {
    badge: "jobAd",
    facts: [
      f("Manche Stellen brauchen kein Deutsch, andere mindestens B2. Ist kein Niveau angegeben, reicht in der Regel Englisch.", "Some roles need no German, others at least B2. If no level is given, English is generally enough.", 0),
      f("Das Interview ist meist in der Sprache der Stelle und kann zwischen Deutsch und Englisch wechseln.", "The interview is usually in the role's language and may switch between German and English.", 0),
    ],
  },
  applicationTips: [
    f("Alle Unterlagen als ein PDF, höchstens 10 MB – unvollständige Bewerbungen werden nicht berücksichtigt.", "All documents as one PDF, max. 10 MB – incomplete applications can't be considered.", 0),
    f("Ausländische Zeugnisse brauchen eine Anerkennung, z. B. über die ZAB.", "Foreign certificates need recognition, e.g. via the ZAB.", 0),
    f("Initiativbewerbungen sind nicht möglich.", "Speculative applications aren't possible.", 0),
    f("Tipps der Recruiter: „Be bold“, „Be yourself“, „Show your passion“.", "Recruiter tips: \"Be bold\", \"Be yourself\", \"Show your passion\".", 0),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welches Zukunftsthema – Elektromobilität, autonomes Fahren oder KI – begeistert Sie am meisten?", "Which future topic – electromobility, autonomous driving or AI – excites you most?"),
    q("q2", "EXPERIENCE", "Wo haben Sie Veränderung schon aktiv mitgestaltet?", "Where have you already actively shaped change?"),
    q("q3", "SITUATIONAL", "Sie erfüllen nicht alle Anforderungen der Stelle. Wie überzeugen Sie uns trotzdem?", "You don't meet every requirement of the role. How do you still convince us?"),
  ],
  sources: [
    { title: "Audi – Your application (FAQ)", url: "https://www.audi.com/en/your-application-17200" },
    { title: "Audi – Professionals", url: "https://www.audi.com/en/professionals-17149" },
    { title: "Audi – Working at Audi", url: "https://www.audi.com/en/working-at-audi-17152" },
  ],
});

const continental = guide({
  slug: "continental",
  name: "Continental",
  mark: "CON",
  industry: "automotive",
  headquarters: "Hannover",
  bei: "bei Continental",
  at: "at Continental",
  hook: { de: "Reifen, Materialien und der Zukunft der Mobilität", en: "tyres, materials and the future of mobility" },
  about: [
    f("Führender Reifenhersteller und Industriespezialist; zwei Konzernsektoren: Tires und ContiTech.", "A leading tyre manufacturer and industry specialist; two group sectors: Tires and ContiTech.", 2),
    f("Rund 76.000 Beschäftigte in 54 Ländern und Märkten.", "Around 76,000 employees in 54 countries and markets.", 2),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Tires", "Reifen, Spezialreifen, Smart Tires", "Tyres, specialty tyres, smart tyres", ["mechanical", "electrical", "marketing_sales"], 2),
    area("ContiTech / Material Development", "Neue Materialien und Industrielösungen", "New materials and industrial solutions", ["mechanical", "electrical"], 0),
    area("Software & System Engineering", "Software und Systeme für Mobilität", "Software and systems for mobility", ["software_it", "electrical"], 0),
    area("IT & Cybersecurity", "Cybersecurity, Frontend, Daten", "Cyber security, front end, data", ["software_it", "data_ai"], 0),
  ],
  lookFor: [
    f("Das Gesamtprofil ist entscheidend – Berufserfahrung ist genauso wichtig wie der Charakter.", "The overall profile is decisive – experience matters as much as character.", 1),
    f("Identifikation mit den vier Werten: Vertrauen, Zusammenarbeit, Verantwortung und Leidenschaft für Exzellenz", "Identifying with the four values: trust, collaboration, responsibility and a passion for excellence", 1),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Unterlagen in wenigen Minuten hochladen", "Upload documents in a few minutes", 1),
    st("Online-Assessment", "Online assessment", "Zahlenverständnis, logisches Denken, Einstellungen – für manche Rollen", "Numerical, logical thinking, attitudes – for some roles", 1),
    st("Telefoninterview", "Telephone interview", undefined, undefined, 1),
    st("Vorstellungsgespräch", "Job interview", "Mit Fachbereich und HR", "With the department and HR", 1),
  ],
  processNote: f("Insgesamt ca. 1–3 Monate; der Ablauf variiert je nach Stelle und Zielgruppe.", "About 1–3 months overall; the process varies by role and target group.", 1),
  german: {
    badge: "notStated",
    facts: [
      NOT_STATED_GERMAN,
      f("Duales Studium: Deutsch auf C1, Ausbildung: B2 (beides nur in Deutschland).", "Dual study: German at C1, apprenticeship: B2 (both in Germany only).", 3),
      f("Das Assessment Center findet auf Englisch statt.", "The assessment centre is held in English.", 3),
    ],
  },
  applicationTips: [
    f("Ein gut strukturierter Lebenslauf mit den wichtigsten Stationen; Anschreiben optional.", "A well-structured CV with the key stages; cover letter optional.", 1),
    f("Fürs Interview Beispiele aus deinem Arbeitsalltag mitbringen.", "Bring examples from your day-to-day work to the interview.", 1),
    f("Online-Assessment in ruhiger Umgebung mit stabilem Internet machen.", "Take the online assessment somewhere quiet with stable internet.", 1),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welcher unserer Werte – Vertrauen, Zusammenarbeit, Verantwortung, Leidenschaft für Exzellenz – passt am besten zu Ihnen?", "Which of our values – trust, collaboration, responsibility, passion for excellence – fits you best?"),
    q("q2", "PROBLEM_SOLVING", "Beschreiben Sie, wie Sie die Qualität eines Produkts oder Prozesses messbar verbessert haben.", "Describe how you measurably improved the quality of a product or process."),
    q("q3", "EXPERIENCE", "Welche Situation aus Ihrem Arbeitsalltag zeigt am besten, wie Sie Verantwortung übernehmen?", "Which situation from your daily work best shows how you take responsibility?"),
  ],
  sources: [
    { title: "Continental – Karriere", url: "https://www.continental.com/de/karriere/" },
    { title: "Continental – Application process", url: "https://www.continental.com/en/career/application-process/" },
    { title: "Continental – Company", url: "https://www.continental.com/en/company/" },
    { title: "Continental – Career FAQs", url: "https://www.continental.com/en/career/contact-faqs/faqs/" },
  ],
});

const daimlerTruck = guide({
  slug: "daimler-truck",
  name: "Daimler Truck",
  mark: "DTG",
  industry: "automotive",
  headquarters: "Leinfelden-Echterdingen",
  bei: "bei Daimler Truck",
  at: "at Daimler Truck",
  hook: { de: "Nutzfahrzeugen, die die Welt bewegen", en: "commercial vehicles that keep the world moving" },
  about: [
    f("Einer der größten Nutzfahrzeughersteller der Welt mit 35 Hauptstandorten und ca. 100.000 Beschäftigten.", "One of the world's largest commercial vehicle manufacturers, with 35 main locations and approx. 100,000 employees.", 1),
    f("Marken u. a. Mercedes-Benz Trucks, Freightliner, Western Star, BharatBenz, Setra.", "Brands include Mercedes-Benz Trucks, Freightliner, Western Star, BharatBenz, Setra.", 1),
    f("Sitz der Daimler Truck AG: Leinfelden-Echterdingen.", "Daimler Truck AG is based in Leinfelden-Echterdingen.", 0),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Engineering", "F&E für alternative Antriebe und Komponenten", "R&D for alternative drive systems and components", ["mechanical", "electrical", "software_it"], 2),
    area("Produktion", "Metallbearbeitung, Elektrik, Mechatronik, digitale Planung", "Metalworking, electrics, mechatronics, digital planning", ["mechanical", "electrical", "logistics"], 2),
    area("IT", "IT-Infrastruktur und Lösungen", "IT infrastructure and solutions", ["software_it", "data_ai"], 2),
    area("Business", "Vertrieb, Marketing, Einkauf, Controlling, Financial Services, HR", "Sales, marketing, procurement, controlling, financial services, HR", ["business_finance", "marketing_sales", "logistics"], 2),
  ],
  lookFor: [
    f("Persönlichkeit und Motivation zählen.", "Personality and motivation count.", 2),
    f("Trainees (Expert Track): fundierte Fachexpertise, innovatives Denken, den Status quo hinterfragen", "Trainees (Expert Track): solid expertise, innovative thinking, questioning the status quo", 3),
    f("Starke Kommunikationsfähigkeit, Empathie und Authentizität", "Strong communication skills, empathy and authenticity", 3),
  ],
  process: [
    st("Online-Bewerbung", "Online application", undefined, undefined, 3),
    st("Online-Assessment", "Online assessment", "Nach Einladung", "By invitation", 3),
    st("Telefoninterview", "Telephone interview", undefined, undefined, 3),
    st("Auswahltag vor Ort", "Selection day on site", undefined, undefined, 3),
  ],
  processNote: f("Dieser Ablauf gilt für das Traineeprogramm (36 Monate); für den Direkteinstieg nennt die Seite keine Schritte.", "This is the trainee programme process (36 months); for direct entry, the page lists no steps.", 3),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Traineeprogramm: fließendes Englisch in Wort und Schrift ist erforderlich.", "Trainee programme: fluent written and spoken English is required.", 3)] },
  applicationTips: [
    f("Bewerbung nur über das Online-Tool; Papier- oder E-Mail-Bewerbungen werden nicht berücksichtigt.", "Apply only via the online tool; paper or email applications aren't considered.", 4),
    f("Formuliere das Motivationsschreiben selbst und belege Aussagen mit Beispielen.", "Write the motivation letter yourself and back up claims with examples.", 4),
    f("Am Auswahltag: authentisch sein, Initiative zeigen, Leidenschaft für das Unternehmen.", "On the selection day: be authentic, show initiative and passion for the company.", 3),
  ],
  specific: [
    q("q1", "MOTIVATION", "Warum interessieren Sie sich für Nutzfahrzeuge und alternative Antriebe?", "Why are you interested in commercial vehicles and alternative drive systems?"),
    q("q2", "PROBLEM_SOLVING", "Erzählen Sie von einer Situation, in der Sie den Status quo hinterfragt haben.", "Tell us about a time you questioned the status quo."),
    q("q3", "SITUATIONAL", "Ein Kunde braucht seinen Lkw dringend zurück, die Reparatur dauert aber länger. Wie kommunizieren Sie?", "A customer urgently needs their truck back, but the repair takes longer. How do you communicate?"),
  ],
  sources: [
    { title: "Daimler Truck – Karriere", url: "https://www.daimlertruck.com/karriere" },
    { title: "Daimler Truck – Career", url: "https://www.daimlertruck.com/en/career" },
    { title: "Daimler Truck – Direkteinstieg", url: "https://www.daimlertruck.com/karriere/berufserfahrene/direkteinstieg" },
    { title: "Daimler Truck – Expert Track", url: "https://www.daimlertruck.com/karriere/studierende-absolventen/traineeprogramm/expert-track" },
    { title: "Daimler Truck – Bewerbungstipps", url: "https://www.daimlertruck.com/karriere/schueler/bewerbungstipps" },
  ],
});

// ================================================================= Technologie & Industrie

const infineon = guide({
  slug: "infineon",
  name: "Infineon",
  mark: "IFX",
  industry: "technology",
  headquarters: "Neubiberg (München)",
  bei: "bei Infineon",
  at: "at Infineon",
  hook: { de: "Halbleitern für Dekarbonisierung und Digitalisierung", en: "semiconductors for decarbonisation and digitalisation" },
  about: [
    f("Halbleiterhersteller; die Karriereseite nennt das Ziel, Dekarbonisierung und Digitalisierung voranzutreiben.", "Semiconductor maker; the careers site names driving decarbonisation and digitalisation as its aim.", 1),
    f("Produktbereiche u. a. Mikrocontroller, Leistungshalbleiter, Sensoren, Sicherheitslösungen, Funk.", "Product areas include microcontrollers, power, sensors, security solutions, wireless.", 0),
  ],
  coreFields: ["electrical"],
  areas: [
    area("Automotive", "Halbleiter fürs Fahrzeug", "Semiconductors for vehicles", ["electrical", "software_it"], 0),
    area("Industrial & Power", "Leistungshalbleiter für Industrie und Energie", "Power semiconductors for industry and energy", ["electrical", "mechanical"], 0),
    area("Security & Connectivity", "Sicherheitslösungen, Funk, IoT", "Security solutions, wireless, IoT", ["electrical", "software_it", "data_ai"], 0),
  ],
  lookFor: [f("Die offiziellen Seiten beschreiben kein allgemeines Kandidatenprofil – orientiere dich an der Stellenanzeige.", "The official pages describe no general candidate profile – go by the job ad.")],
  process: [
    st("Online-Bewerbung", "Online application", "Lebenslauf (doc/docx/pdf, max. 1 MB) plus bis zu 5 weitere Dokumente", "CV (doc/docx/pdf, max. 1 MB) plus up to 5 more documents", 1),
    st("Auswahlgespräche", "Interviews"),
    st("Angebot", "Offer"),
  ],
  processNote: f("Die einzelnen Auswahlschritte nennen die geprüften Seiten nicht.", "The pages we checked don't list the individual selection steps.", 1),
  german: { badge: "englishOk", facts: [f("Die Bewerbung ist auf Deutsch oder Englisch möglich.", "You can apply in German or English.", 1), NOT_STATED_GERMAN] },
  applicationTips: [
    f("Nur bewerbungsrelevante Dokumente hochladen.", "Only upload application-related documents.", 1),
    f("Keine unaufgeforderten Bewerbungen über Agenturen.", "No unsolicited applications via agencies.", 1),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welche Anwendung unserer Halbleiter – Fahrzeug, Energie oder Sicherheit – interessiert Sie am meisten?", "Which application of our semiconductors – vehicles, energy or security – interests you most?"),
    q("q2", "PROBLEM_SOLVING", "Beschreiben Sie, wie Sie ein technisches Problem systematisch eingegrenzt haben.", "Describe how you systematically narrowed down a technical problem."),
    q("q3", "EXPERIENCE", "Welche Erfahrung mit Elektronik, Software oder Fertigung bringen Sie mit?", "What experience with electronics, software or manufacturing do you bring?"),
  ],
  sources: [
    { title: "Infineon – About", url: "https://www.infineon.com/cms/en/about-infineon/" },
    { title: "Infineon Jobs", url: "https://jobs.infineon.com/careers" },
  ],
});

const zeiss = guide({
  slug: "zeiss",
  name: "ZEISS",
  mark: "ZEI",
  industry: "technology",
  headquarters: "Oberkochen",
  bei: "bei ZEISS",
  at: "at ZEISS",
  hook: { de: "Optik und Innovation seit 1846", en: "optics and innovation since 1846" },
  about: [
    f("Eines der weltweit führenden Technologieunternehmen der optischen und optoelektronischen Industrie – Innovationen seit 1846.", "One of the world's leading technology companies in optics and optoelectronics – innovating since 1846.", 1),
    f("Als Stiftungsunternehmen (Carl-Zeiss-Stiftung) einem besonderen sozialen Engagement verpflichtet.", "As a foundation-owned company (Carl Zeiss Foundation) committed to social responsibility.", 1),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Semiconductor Manufacturing Technology", "Optik für die Chipfertigung", "Optics for chip manufacturing", ["mechanical", "electrical", "software_it"], 1),
    area("Industrial Quality & Research", "Messtechnik und Mikroskopie", "Metrology and microscopy", ["mechanical", "electrical", "software_it"], 1),
    area("Medical Technology", "Medizintechnik", "Medical technology", ["electrical", "mechanical", "healthcare"], 1),
    area("Consumer Markets", "Brillengläser, Fotografie u. a.", "Eyeglass lenses, photography and more", ["marketing_sales", "mechanical"], 1),
  ],
  lookFor: [
    f("„Teamplayer mit Erfindergeist. Expertin mit Tiefgang.“", "\"A team player with an inventive spirit. An expert with depth.\"", 0),
    f("Menschen mit Empathie und Leidenschaft, die Verantwortung übernehmen und Grenzen des Machbaren verschieben wollen", "People with empathy and passion who take responsibility and want to push the limits of what's possible", 1),
  ],
  process: [st("Online-Bewerbung", "Online application", undefined, undefined, 0), st("Gespräche", "Interviews"), st("Angebot", "Offer")],
  processNote: f("Einen genauen Bewerbungsablauf nennen die geprüften Seiten nicht.", "The pages we checked describe no detailed application process.", 0),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [f("Informiere dich über die vier Sparten und verbinde deine Erfahrung mit einer davon.", "Learn about the four divisions and connect your experience to one of them.")],
  specific: [
    q("q1", "MOTIVATION", "Welche unserer Sparten – Halbleiter, Messtechnik, Medizintechnik oder Konsumgüter – passt am besten zu Ihnen?", "Which of our divisions – semiconductors, metrology, medtech or consumer – fits you best?"),
    q("q2", "PROBLEM_SOLVING", "Erzählen Sie von einer Idee, mit der Sie etwas technisch besser gemacht haben.", "Tell us about an idea with which you made something technically better."),
    q("q3", "EXPERIENCE", "Wo haben Sie bisher mit hoher Präzision arbeiten müssen?", "Where have you had to work with very high precision so far?"),
  ],
  sources: [
    { title: "ZEISS Karriere", url: "https://www.zeiss.com/career/de/home.html" },
    { title: "ZEISS – Arbeiten bei ZEISS", url: "https://www.zeiss.com/career/de/arbeiten-bei-zeiss.html" },
  ],
});

const omterra = guide({
  slug: "siemens-energy",
  name: "Omterra (ehem. Siemens Energy)",
  mark: "OMT",
  industry: "technology",
  headquarters: "München",
  bei: "bei Omterra",
  at: "at Omterra",
  hook: { de: "Energietechnik vom Kraftwerk bis zur Windturbine", en: "energy technology from power plants to wind turbines" },
  about: [
    f("„Siemens Energy und Siemens Gamesa sind jetzt Omterra.“ Die börsennotierte Muttergesellschaft heißt rechtlich vorerst weiter Siemens Energy AG.", "\"Siemens Energy and Siemens Gamesa are now Omterra.\" The listed parent keeps the legal name Siemens Energy AG for now.", 0),
    f("Globales Energietechnik-Unternehmen mit über 100.000 Beschäftigten in mehr als 90 Ländern.", "A global energy technology company with more than 100,000 employees in over 90 countries.", 1),
  ],
  coreFields: ["electrical", "mechanical"],
  areas: [
    area("Gas & Power", "Gas- und Dampfturbinen, Kraftwerke, Generatoren, Elektrolyseure", "Gas and steam turbines, power plants, generators, electrolysers", ["mechanical", "electrical"], 1),
    area("Grid Technologies", "HGÜ, Transformatoren, Schaltanlagen, Umspannwerke", "HVDC, transformers, switchgear, substations", ["electrical", "civil"], 1),
    area("Wind Power", "Onshore- und Offshore-Windturbinen", "Onshore and offshore wind turbines", ["mechanical", "electrical", "civil"], 1),
    area("Digital & IT", "u. a. industrielle KI", "incl. industrial AI", ["software_it", "data_ai"], 2),
  ],
  lookFor: [
    f("Menschen, die anpacken, neugierig sind, gern im Team arbeiten und mit ihrer Arbeit etwas bewirken wollen", "People who roll up their sleeves, are curious, enjoy working with others and want their work to make a difference", 2),
  ],
  process: [
    st("Finden & bewerben", "Find & apply", "Nur ein Lebenslauf ist nötig", "Only a CV is required", 3),
    st("Posteingang prüfen", "Check your inbox", undefined, undefined, 3),
    st("Auswahl, Angebot & Onboarding", "Selection, offer & onboarding", "Je nach Rolle: Online-Assessment, Video-Interview mit festen Fragen, Gespräche mit Recruiter und Führungskraft", "Depending on the role: online assessment, on-demand video interview, interviews with recruiter and hiring manager", 3),
  ],
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Lerne Geschichte, Geschäftsbereiche und globale Präsenz kennen.", "Get to know the history, business areas and global presence.", 3),
    f("Echte Recruiter-Mails enden auf @siemens-energy.com; Omterra verlangt nie Gebühren oder Bankdaten.", "Genuine recruiter emails end in @siemens-energy.com; Omterra never asks for fees or bank details.", 3),
    f("Erwähne im Gespräch ruhig, dass du den neuen Namen kennst – das zeigt, dass du informiert bist.", "Feel free to mention that you know the new name – it shows you're informed."),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welcher Teil der Energiewende – Netze, Wind oder Wasserstoff – motiviert Sie am meisten?", "Which part of the energy transition – grids, wind or hydrogen – motivates you most?"),
    q("q2", "PROBLEM_SOLVING", "Beschreiben Sie ein technisches Projekt, das Sie trotz Hindernissen vorangebracht haben.", "Describe a technical project you moved forward despite obstacles."),
    q("q3", "SITUATIONAL", "Ein Kundenprojekt im Ausland gerät in Verzug. Wie gehen Sie mit Kunde und Team um?", "A customer project abroad falls behind. How do you handle customer and team?"),
  ],
  sources: [
    { title: "Omterra – Home", url: "https://www.omterra.com/global/en/home.html" },
    { title: "Omterra – Company", url: "https://www.omterra.com/global/en/home/company.html" },
    { title: "Omterra – Working with us", url: "https://www.omterra.com/global/en/home/careers/working-with-us.html" },
    { title: "Omterra – How we hire", url: "https://www.omterra.com/global/en/home/careers/how-we-hire.html" },
  ],
});

const rheinmetall = guide({
  slug: "rheinmetall",
  name: "Rheinmetall",
  mark: "RHM",
  industry: "technology",
  headquarters: "Düsseldorf",
  bei: "bei Rheinmetall",
  at: "at Rheinmetall",
  hook: { de: "einem internationalen Technologiekonzern", en: "an international technology group" },
  about: [
    f("Internationaler Technologiekonzern mit über 170 Standorten weltweit.", "An international technology group with over 170 locations worldwide.", 2),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Engineering", "Konstruktion und Entwicklung", "Design and development", ["mechanical", "electrical"], 2),
    area("IT", "Software, Systemintegration, Cybersecurity, Data Science", "Software, system integration, cyber security, data science", ["software_it", "data_ai"], 2),
    area("Produktion & Projektmanagement", "Fertigung und Projekte", "Manufacturing and projects", ["mechanical", "logistics"], 2),
    area("Wirtschaft", "Controlling, Einkauf, HR, Marketing, Vertrieb", "Controlling, purchasing, HR, marketing, sales", ["business_finance", "marketing_sales"], 2),
  ],
  lookFor: [
    f("Teamarbeit, selbstständiges Denken, Verantwortung und lösungsorientiertes Handeln", "Teamwork, independent thinking, responsibility and a solution-oriented approach", 2),
    f("Interesse an neuen Themen und Technologien, offen für neue Perspektiven", "Interest in new topics and technologies, open to new perspectives", 2),
    f("Traineeprogramm: Neugier, Eigenmotivation, Lust auf strukturierte Weiterentwicklung", "Trainee programme: curiosity, self-motivation, willingness to develop in a structured way", 2),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Nur online, dauert wenige Minuten", "Online only, takes a few minutes", 1),
    st("Prüfung durch Recruiting", "Recruiting check", "Kontakt per Telefon oder E-Mail", "Contact by phone or email", 1),
    st("Prüfung durch den Fachbereich", "Department review", undefined, undefined, 1),
    st("Persönliches Gespräch", "Interview", "Mit Fachbereich und HR, vor Ort oder virtuell", "With department and HR, in person or virtual", 1),
    st("Entscheidung & Vertrag", "Decision & contract", undefined, undefined, 1),
  ],
  processNote: f("Erste Rückmeldung in der Regel innerhalb von vier Wochen.", "Initial response usually within four weeks.", 1),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Rechne bei Rüstungsprojekten mit zusätzlichen Sicherheitsprüfungen – frag im Gespräch offen nach.", "For defence projects, expect additional security checks – ask openly in the interview.")] },
  applicationTips: [
    f("Anschreiben, Lebenslauf sowie Arbeits- und Abschlusszeugnisse als PDF.", "Cover letter, CV, work and degree certificates as PDFs.", 1),
    f("Keine Bewerbungen per E-Mail oder Post; mehrere Bewerbungen sind möglich.", "No applications by email or post; several applications are possible.", 1),
    f("Einstiegswege: Berufserfahrene, Absolventen, Studierende, ehemalige Soldaten, Ausbildung/duales Studium, Praktika.", "Entry routes: professionals, graduates, students, former soldiers, apprenticeships/dual study, internships.", 0),
  ],
  specific: [
    q("q1", "MOTIVATION", "Was motiviert Sie, in einem Technologiekonzern mit Sicherheits- und Verteidigungsbezug zu arbeiten?", "What motivates you to work in a technology group with a security and defence focus?"),
    q("q2", "PROBLEM_SOLVING", "Erzählen Sie von einer Situation, in der Sie lösungsorientiert Verantwortung übernommen haben.", "Tell us about a situation where you took responsibility in a solution-oriented way."),
    q("q3", "EXPERIENCE", "Mit welcher neuen Technologie haben Sie sich zuletzt beschäftigt?", "Which new technology have you recently looked into?"),
  ],
  sources: [
    { title: "Rheinmetall – Career", url: "https://www.rheinmetall.com/en/career" },
    { title: "Rheinmetall – FAQ application process", url: "https://www.rheinmetall.com/en/career/faq-application-process" },
    { title: "Rheinmetall – Career for graduates", url: "https://www.rheinmetall.com/en/career/entry-opportunities/career-for-graduates/career-for-graduates" },
  ],
});

const thyssenkrupp = guide({
  slug: "thyssenkrupp",
  name: "thyssenkrupp",
  mark: "TK",
  industry: "technology",
  headquarters: "Essen",
  bei: "bei thyssenkrupp",
  at: "at thyssenkrupp",
  hook: { de: "über 200 Jahren industrieller Innovation", en: "more than 200 years of industrial innovation" },
  about: [
    f("Mehr als 93.000 Beschäftigte und rund 33 Mrd. € Umsatz in 48 Ländern (GJ 2024/2025).", "More than 93,000 employees and around €33 billion in sales in 48 countries (FY 2024/2025).", 0),
    f("Segmente: Automotive Technology, Decarbon Technologies, Marine Systems (TKMS), Materials Services, Steel Europe.", "Segments: Automotive Technology, Decarbon Technologies, Marine Systems (TKMS), Materials Services, Steel Europe.", 0),
  ],
  coreFields: ["mechanical", "electrical"],
  areas: [
    area("Steel Europe & Materials Services", "Stahl und Werkstoffhandel", "Steel and materials trading", ["mechanical", "logistics", "business_finance"], 0),
    area("Automotive Technology", "Komponenten für die Autoindustrie", "Components for the car industry", ["mechanical", "electrical"], 0),
    area("Decarbon Technologies", "Technologien für die Dekarbonisierung", "Technologies for decarbonisation", ["mechanical", "electrical", "civil"], 0),
    area("IT & Digitalisierung", "IT-Rollen im ganzen Konzern", "IT roles across the group", ["software_it", "data_ai"], 1),
  ],
  lookFor: [
    f("Fachwissen, Teamgeist und Leidenschaft für Herausforderungen (Praktika)", "Specialist knowledge, team spirit and a passion for challenges (internships)", 2),
    f("Mut, Neugier und echte Begeisterung für die Zukunft", "Courage, curiosity and a genuine passion for the future", 1),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Über das Jobportal, automatische Bestätigung", "Via the job board, automatic confirmation", 3),
    st("Prüfung der Unterlagen", "Document check", undefined, undefined, 3),
    st("Auswahlverfahren & Eignungstests", "Selection & aptitude tests", undefined, undefined, 3),
    st("Kennenlernen (Gespräch)", "Getting to know each other (interview)", undefined, undefined, 3),
    st("Feedback", "Feedback", undefined, undefined, 3),
  ],
  processNote: f("Die Dauer hängt von der Stelle ab; für manche Stellen ist eine freiwillige Videobewerbung möglich.", "Duration depends on the role; for some roles a voluntary video application is possible.", 3),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Meist gefragt: Lebenslauf, Anschreiben, relevante Zeugnisse – die Anzeige sagt, was nötig ist.", "Usually requested: CV, cover letter, relevant certificates – the ad says what's needed.", 3),
    f("Lebenslauf mit der aktuellsten Station beginnen; saubere PDFs mit klaren Dateinamen.", "Start the CV with the most recent position; clean PDFs with clear file names.", 3),
    f("Immer so früh wie möglich bewerben.", "Always apply as early as possible.", 3),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welches unserer Segmente interessiert Sie am meisten, und warum?", "Which of our segments interests you most, and why?"),
    q("q2", "PROBLEM_SOLVING", "Wie würden Sie einen Produktionsprozess nachhaltiger machen?", "How would you make a production process more sustainable?"),
    q("q3", "EXPERIENCE", "Wo haben Sie bisher mit Mut eine neue Lösung vorgeschlagen?", "Where have you courageously proposed a new solution so far?"),
  ],
  sources: [
    { title: "thyssenkrupp – Company", url: "https://www.thyssenkrupp.com/en/company" },
    { title: "thyssenkrupp – Career", url: "https://www.thyssenkrupp.com/en/career" },
    { title: "thyssenkrupp – Undergraduates & graduates", url: "https://www.thyssenkrupp.com/en/career/undergraduates-graduates" },
    { title: "thyssenkrupp – Tips for applying", url: "https://www.thyssenkrupp.com/en/career/tips-applying" },
  ],
});

// ================================================================= Software & Telekom

const telekom = guide({
  slug: "deutsche-telekom",
  name: "Deutsche Telekom",
  mark: "DTE",
  industry: "software",
  headquarters: "Bonn",
  bei: "bei der Deutschen Telekom",
  at: "at Deutsche Telekom",
  hook: { de: "Netzen, Digitalisierung und KI für Millionen Kunden", en: "networks, digitalisation and AI for millions of customers" },
  about: [
    f("Einer der größten Telekommunikationsanbieter Europas mit 198.079 Beschäftigten (31.12.2025), mehr als die Hälfte außerhalb Deutschlands.", "One of Europe's largest telecom providers with 198,079 employees (31 Dec 2025), more than half outside Germany.", 0),
    f("Über 1.650 Nachwuchskräfte starteten 2025; das Programm Fit4Future begleitet Azubis und dual Studierende.", "Over 1,650 young talents started in 2025; the Fit4Future programme supports apprentices and dual students.", 1),
  ],
  coreFields: ["software_it", "data_ai", "electrical"],
  areas: [
    area("Netz & Technik", "Netzausbau und Technik", "Network build-out and technology", ["electrical", "software_it"], 0),
    area("IT, Cloud & KI", "Digitale Kernkompetenzen: KI, Daten, Cloud, IT-Sicherheit", "Digital core skills: AI, data, cloud, IT security", ["software_it", "data_ai"], 0),
    area("Vertrieb & Service", "Privat- und Geschäftskunden", "Private and business customers", ["marketing_sales"], 0),
  ],
  lookFor: [
    f("Leitlinien wie „Inspire our customers“, „Act with respect and integrity“, „Stay curious and grow“", "Guiding principles such as \"Inspire our customers\", \"Act with respect and integrity\", \"Stay curious and grow\"", 0),
    f("Trainees: warum du zur Telekom willst, deine Erfahrungen im Ausland und dein soziales Engagement", "Trainees: why you want to join Telekom, your experience abroad and your social commitment", 2),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Direkt über die Stellenanzeige", "Directly via the job ad", 2),
    st("Vorauswahl durch Recruiting", "Recruiting screening", undefined, undefined, 2),
    st("Assessment Center", "Assessment centre", "Einladung durch den Fachbereich (Traineeprogramm)", "Invitation by the department (trainee programme)", 2),
    st("Abschlussgespräch", "Final interview", "Mit dem Fachbereich", "With the department", 2),
  ],
  processNote: f("Dieser Ablauf gilt für das Traineeprogramm „Start up!“ (18 Monate).", "This is the process for the \"Start up!\" trainee programme (18 months).", 2),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Lebenslauf klar strukturiert, auf passende Erfahrungen fokussiert; Lücken offen ansprechen.", "Clearly structured CV, focused on relevant experience; address gaps openly.", 3),
    f("Ein Motivationsschreiben nur, wenn es verlangt wird.", "A motivation letter only if it's requested.", 3),
    f("Vorbereitung: Telekom und ihre Projekte kennen und durchdachte Fragen zur Rolle stellen.", "Preparation: know Telekom and its projects, and ask thoughtful questions about the role.", 3),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welches Thema – Netzausbau, KI oder IT-Sicherheit – reizt Sie bei uns am meisten?", "Which topic – network expansion, AI or IT security – appeals to you most here?"),
    q("q2", "SITUATIONAL", "Ein Kunde ist verärgert, weil sein Anschluss nicht funktioniert. Wie reagieren Sie?", "A customer is angry because their connection isn't working. How do you react?"),
    q("q3", "EXPERIENCE", "Was haben Sie aus einer Erfahrung im Ausland oder einem Ehrenamt gelernt?", "What did you learn from an experience abroad or from volunteering?"),
  ],
  sources: [
    { title: "Telekom – People drive our success", url: "https://www.telekom.com/en/telekom-as-an-employer/people-drive-our-success" },
    { title: "Telekom – Karriere", url: "https://www.telekom.com/de/karriere" },
    { title: "Telekom – Start up! trainee program", url: "https://www.telekom.com/en/careers/your-job-entry/entry-level-programs/start-up-trainee-program" },
    { title: "Telekom – Bewerbungstipps", url: "https://www.telekom.com/de/karriere/bewerbungtipps" },
  ],
});

// ================================================================= Finanzen & Versicherung

const allianz = guide({
  slug: "allianz",
  name: "Allianz",
  mark: "ALV",
  industry: "finance",
  headquarters: "München",
  bei: "bei der Allianz",
  at: "at Allianz",
  hook: { de: "Absicherung von Menschen weltweit seit 1890", en: "protecting people worldwide since 1890" },
  about: [
    f("Seit 1890 schützt die Allianz Leben und stärkt Menschen weltweit; präsent in über 70 Ländern.", "Since 1890, Allianz has been protecting lives and empowering people; present in over 70 countries.", 0),
    f("In Deutschland knapp 25.590 Mitarbeitende an 11 Standorten.", "In Germany, nearly 25,590 employees at 11 locations.", 1),
  ],
  coreFields: ["business_finance"],
  areas: [
    area("Aktuariat", "Versicherungsmathematik", "Actuarial science", ["business_finance", "data_ai"], 0),
    area("AI, Technology & Data", "IT, Data Science, IT-Security", "IT, data science, IT security", ["software_it", "data_ai"], 0),
    area("Investment Management", "Kapitalanlage", "Investment management", ["business_finance"], 0),
    area("Vertrieb & Beratung", "Berater, Underwriter, Service", "Advisers, underwriters, service", ["marketing_sales", "business_finance"], 0),
  ],
  lookFor: [
    f("Zeig, warum du für die Allianz arbeiten willst und warum sie dich einstellen sollte.", "Show why you want to work for Allianz and why it should hire you.", 2),
    f("Fachliche Fähigkeiten, Potenzial und Soft Skills – passend zur Unternehmenskultur", "Professional skills, potential and soft skills – matching the company culture", 2),
    f("Rund 80 % der Stellen verlangen KI-Kenntnisse.", "Around 80% of roles require some AI knowledge.", 0),
  ],
  process: [
    st("Prüfung der Bewerbung", "Application review", undefined, undefined, 2),
    st("Interview oder Assessment Center", "Interview or assessment centre", "Je nach Rolle mehrere Runden", "Several rounds depending on the role", 2),
    st("Entscheidung & Angebot", "Decision & offer", undefined, undefined, 2),
    st("Willkommen im Team", "Welcome to the team", undefined, undefined, 2),
  ],
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Rechne bei Kundenkontakt in Deutschland mit sehr guten Deutschkenntnissen.", "For customer-facing roles in Germany, expect very good German to be needed.")] },
  applicationTips: [
    f("Anschreiben ist nicht verpflichtend – wenn, dann kurz: Warum Allianz, warum diese Rolle, warum du.", "A cover letter isn't mandatory – if you write one, keep it short: why Allianz, why this role, why you.", 2),
    f("10–15 Minuten früher da sein, Erfolgsgeschichten vorbereiten, innerhalb von 24 Stunden eine Dankes-Mail schicken.", "Arrive 10–15 minutes early, prepare success stories, send a thank-you email within 24 hours.", 3),
    f("Kurz und präzise antworten und mit konkreten Beispielen belegen.", "Answer briefly and precisely and back it up with concrete examples.", 2),
  ],
  specific: [
    q("q1", "MOTIVATION", "Wie setzen Sie KI oder Daten in Ihrer Arbeit schon heute ein?", "How do you already use AI or data in your work today?"),
    q("q2", "SITUATIONAL", "Ein Kunde versteht seine Police nicht und ist verunsichert. Wie erklären Sie sie?", "A customer doesn't understand their policy and is worried. How do you explain it?"),
    q("q3", "EXPERIENCE", "Erzählen Sie eine Erfolgsgeschichte, die zeigt, wie Sie Probleme lösen.", "Tell us a success story that shows how you solve problems."),
  ],
  sources: [
    { title: "Allianz Careers", url: "https://careers.allianz.com/" },
    { title: "Allianz Karriere Deutschland", url: "https://careers.allianz.com/Deutschland?locale=de_DE" },
    { title: "Allianz – Application tips", url: "https://careers.allianz.com/global/en/application-tips" },
    { title: "Allianz – Interview checklist", url: "https://careers.allianz.com/global/en/interview-checklist" },
  ],
});

const deutscheBank = guide({
  slug: "deutsche-bank",
  name: "Deutsche Bank",
  mark: "DB",
  industry: "finance",
  headquarters: "Frankfurt am Main",
  bei: "bei der Deutschen Bank",
  at: "at Deutsche Bank",
  hook: { de: "dem langfristigen Erfolg und der finanziellen Sicherheit ihrer Kunden", en: "its clients' lasting success and financial security" },
  about: [
    f("Ziel: der langfristige Erfolg und die finanzielle Sicherheit der Kunden im In- und Ausland.", "Aim: clients' lasting success and financial security at home and abroad.", 0),
    f("Bereiche: Corporate Bank, Investment Bank, Private Bank, DWS, Infrastructure, Technology.", "Divisions: Corporate Bank, Investment Bank, Private Bank, DWS, Infrastructure, Technology.", 0),
  ],
  coreFields: ["business_finance"],
  areas: [
    area("Corporate & Investment Bank", "Firmenkunden, Kapitalmärkte", "Corporate clients, capital markets", ["business_finance"], 0),
    area("Private Bank", "Privatkunden", "Private clients", ["business_finance", "marketing_sales"], 0),
    area("Technology, Data & Innovation", "IT, Daten, Quant", "IT, data, quant", ["software_it", "data_ai"], 2),
    area("Risk, Compliance & Anti Financial Crime", "Risiko und Compliance", "Risk and compliance", ["business_finance"], 1),
  ],
  lookFor: [
    f("Im Fokus stehen Persönlichkeit und fachliche Qualifikation.", "Both personality and professional qualifications are the focus.", 1),
    f("Graduate Programme: höchstens 12 Monate relevante Vollzeit-Berufserfahrung", "Graduate Programme: no more than 12 months of relevant full-time experience", 2),
  ],
  process: [
    st("Bewerbung", "Application", "Lebenslauf (Deutsch oder Englisch) Pflicht, Anschreiben optional", "CV (German or English) mandatory, cover letter optional", 1),
    st("Auswahl", "Selection", "Mind. ein Gespräch mit dem Fachbereich und eines mit HR", "At least one interview with the business and one with HR", 1),
    st("Entscheidung", "Decision", undefined, undefined, 1),
    st("Vertrag & Onboarding", "Contract & onboarding", undefined, undefined, 1),
  ],
  processNote: f("Für Absolventen: Online-Tests (96 Stunden je Testset), Video-Interview, Assessment Center/Super Day.", "For graduates: online tests (96 hours per test set), video interview, assessment centre/Super Day.", 2),
  german: { badge: "englishOk", facts: [f("Der Lebenslauf kann auf Deutsch oder Englisch eingereicht werden.", "The CV can be submitted in German or English.", 1), NOT_STATED_GERMAN] },
  applicationTips: [
    f("Echtes Interesse an der Deutschen Bank zeigen und den Lebenslauf an die Stelle anpassen.", "Show genuine interest in Deutsche Bank and tailor your CV to the role.", 2),
    f("Die STAR-Methode für Kompetenzfragen üben; Wirkung mit Zahlen belegen.", "Practise the STAR method for competency questions; show impact with numbers.", 2),
    f("Vor den Online-Tests die Übungstests machen.", "Do the practice tests before the online tests.", 2),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welcher unserer Bereiche – Corporate Bank, Investment Bank, Private Bank oder Technology – passt zu Ihnen?", "Which of our divisions – Corporate Bank, Investment Bank, Private Bank or Technology – suits you?"),
    q("q2", "EXPERIENCE", "Beschreiben Sie mit Zahlen, welche Wirkung Sie in einem Projekt erzielt haben.", "Describe with numbers what impact you achieved in a project."),
    q("q3", "SITUATIONAL", "Sie entdecken eine Unregelmäßigkeit in einer Transaktion. Wie gehen Sie vor?", "You discover an irregularity in a transaction. How do you proceed?"),
  ],
  sources: [
    { title: "Deutsche Bank Careers", url: "https://careers.db.com/" },
    { title: "Deutsche Bank – Your application (professionals)", url: "https://careers.db.com/professionals/Your-Application/index?language_id=1" },
    { title: "Deutsche Bank – Early careers application", url: "https://careers.db.com/students-graduates/your-application" },
  ],
});

const munichRe = guide({
  slug: "munich-re",
  name: "Munich Re",
  mark: "MUV",
  industry: "finance",
  headquarters: "München",
  bei: "bei Munich Re",
  at: "at Munich Re",
  hook: { de: "Rückversicherung und Risikowissen auf der ganzen Welt", en: "reinsurance and risk expertise around the world" },
  about: [
    f("Über 45.000 Beschäftigte in der Gruppe, davon rund 17.000 in der Rückversicherung; über 50 Standorte auf sechs Kontinenten.", "Over 45,000 employees in the group, around 17,000 in reinsurance; over 50 sites on six continents.", 0),
    f("Geschäft: Reinsurance & Specialty, ERGO (Erstversicherung), MEAG (Vermögensverwaltung).", "Business: Reinsurance & Specialty, ERGO (primary insurance), MEAG (asset management).", 2),
  ],
  coreFields: ["business_finance", "data_ai"],
  areas: [
    area("Insurance & Client Management", "Aktuariat, Underwriting, Schaden, Kunden", "Actuarial, underwriting, claims, clients", ["business_finance"], 0),
    area("Engineering & Natural Sciences", "Technische Risiken, Naturgefahren", "Technical risks, natural hazards", ["mechanical", "electrical", "civil"], 0),
    area("Technology", "IT, Daten, BI & Analytics", "IT, data, BI & analytics", ["software_it", "data_ai"], 0),
    area("Corporate Functions", "Finanzen, Recht, HR, Kommunikation", "Finance, legal, HR, communications", ["business_finance", "marketing_sales"], 0),
  ],
  lookFor: [
    f("Strategie: strategischer Blick und neue Perspektiven", "Strategy: a strategic outlook and new perspectives", 1),
    f("Technik: Fachexpertise in deinem Gebiet", "Technique: technical expertise in your field", 1),
    f("Führung: mit Zuversicht und Empathie führen", "Leadership: leading with confidence and empathy", 1),
    f("Versicherungserfahrung ist nicht immer nötig.", "Insurance experience isn't always necessary.", 1),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Nur der Lebenslauf ist Pflicht", "Only the CV is mandatory", 1),
    st("Erstes Gespräch", "First interview", "Erfahrung, Motivation, Arbeitsweise", "Experience, motivation, working style", 1),
    st("Zweites Gespräch", "Second interview", "Eher fachlich, ggf. mit Fallstudie; meist lernst du das Team kennen", "More technical, possibly a case study; usually you meet the team", 1),
    st("Ggf. weitere Gespräche", "Further interviews if needed", "Mit Führungskraft und HR", "With a senior manager and HR", 1),
    st("Angebot", "Offer", undefined, undefined, 1),
  ],
  processNote: f("Munich Re bearbeitet Bewerbungen ohne KI; erste Rückmeldung innerhalb von zwei Wochen.", "Munich Re processes applications without AI; first response within two weeks.", 1),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Gut vorbereiten: Was motiviert dich für Munich Re? Kenne Unternehmen, Werte und Arbeitsweise.", "Prepare well: what motivates you to join Munich Re? Know the company, values and way of working.", 1),
    f("Bei mehreren Bewerbungen jede an die Rolle anpassen.", "When applying for several roles, tailor each one.", 1),
  ],
  specific: [
    q("q1", "MOTIVATION", "Was reizt Sie am Geschäft mit Risiken und Rückversicherung?", "What appeals to you about the business of risk and reinsurance?"),
    q("q2", "PROBLEM_SOLVING", "Wie würden Sie ein neues, schwer einschätzbares Risiko analysieren?", "How would you analyse a new risk that's hard to assess?"),
    q("q3", "LEADERSHIP", "Erzählen Sie von einer Situation, in der Sie andere mit Zuversicht und Empathie geführt haben.", "Tell us about a time you led others with confidence and empathy."),
  ],
  sources: [
    { title: "Munich Re Careers", url: "https://careers.munichre.com/en/munichre" },
    { title: "Munich Re – Application process", url: "https://careers.munichre.com/en/munichre-application-process" },
    { title: "Munich Re – Students & graduates", url: "https://careers.munichre.com/en/munichre-student-and-graduates" },
  ],
});

const deutscheBoerse = guide({
  slug: "deutsche-boerse",
  name: "Deutsche Börse",
  mark: "DB1",
  industry: "finance",
  headquarters: "Eschborn / Frankfurt am Main",
  bei: "bei der Deutschen Börse",
  at: "at Deutsche Börse",
  hook: { de: "einer der weltweit führenden Börsenorganisationen", en: "one of the world's leading exchange organisations" },
  about: [
    f("Eine der weltweit führenden Börsenorganisationen und ein innovativer Marktinfrastruktur-Anbieter.", "One of the world's leading exchange organisations and an innovative market infrastructure provider.", 0),
    f("Zur Gruppe gehören u. a. Eurex, Clearstream, EEX, 360T, ISS STOXX und SimCorp.", "The group includes Eurex, Clearstream, EEX, 360T, ISS STOXX and SimCorp.", 0),
  ],
  coreFields: ["business_finance", "software_it"],
  areas: [
    area("Trading & Clearing", "Handel, Clearing, Abwicklung", "Trading, clearing, settlement", ["business_finance"], 2),
    area("Information Technology", "IT ist der größte Jobbereich", "IT is the largest job category", ["software_it", "data_ai"], 1),
    area("Business Operations", "Betrieb der Marktinfrastruktur", "Running the market infrastructure", ["business_finance", "logistics"], 1),
    area("Sales & Product Development", "Produkte und Kunden", "Products and clients", ["marketing_sales", "business_finance"], 1),
  ],
  lookFor: [
    f("Graduate Trainees: gute Noten und Master, z. B. in BWL, VWL, Ingenieurwesen oder IT", "Graduate trainees: good grades and a master's degree, e.g. business, economics, engineering or IT", 2),
    f("Im Motivationsschreiben: wer du bist, warum du hier arbeiten willst und warum du passt", "In the motivation letter: who you are, why you want to work here and why you're right for the job", 3),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Nur über das Online-Tool", "Only via the online tool", 3),
    st("Prüfung", "Review", "Recruiting und Fachbereich", "Recruiting and department", 3),
    st("Erstes Gespräch", "First interview", "Virtuell oder vor Ort", "Virtual or on site", 3),
    st("Weitere Gespräche", "Further interviews", undefined, undefined, 3),
    st("Feedback / Angebot", "Feedback / offer", "Nach wenigen Tagen", "After a few days", 3),
  ],
  processNote: f("Derzeit gibt es keine Online-Tests oder Assessments zur Vorauswahl.", "There are currently no online tests or assessments for pre-selection.", 3),
  german: {
    badge: "englishOk",
    facts: [
      f("Englisch ist Unternehmenssprache und reicht für die meisten Stellen; manche Rollen brauchen die Landessprache.", "English is the corporate language and is sufficient for most roles; some roles need the local language.", 3),
      f("Unterlagen auf Deutsch oder Englisch – für das Traineeprogramm nur Englisch.", "Documents in German or English – for the trainee programme, English only.", 2),
    ],
  },
  applicationTips: [
    f("Gezielt und nur auf wenige passende Stellen bewerben.", "Apply purposefully and only to a few matching roles.", 3),
    f("Initiativbewerbungen werden derzeit nicht angenommen.", "Unsolicited applications aren't accepted at present.", 3),
    f("Nicht-EU-Trainees tragen Visa- und Umzugskosten selbst.", "Non-EU trainees bear visa and relocation costs themselves.", 3),
  ],
  specific: [
    q("q1", "MOTIVATION", "Warum interessieren Sie sich für Finanzmarktinfrastruktur?", "Why are you interested in financial market infrastructure?"),
    q("q2", "PROBLEM_SOLVING", "Ein System für den Handel fällt kurz aus. Wie gehen Sie strukturiert vor?", "A trading system briefly goes down. How do you proceed in a structured way?"),
    q("q3", "EXPERIENCE", "Welche Ihrer Erfahrungen passt am besten zu IT, Clearing oder Handel?", "Which of your experiences fits IT, clearing or trading best?"),
  ],
  sources: [
    { title: "Deutsche Börse – Group careers", url: "https://www.deutsche-boerse.com/dbg-en/group-careers" },
    { title: "Deutsche Börse Careers", url: "https://careers.deutsche-boerse.com/" },
    { title: "Deutsche Börse – Trainee", url: "https://careers.deutsche-boerse.com/trainee" },
    { title: "Deutsche Börse – FAQ", url: "https://careers.deutsche-boerse.com/faq" },
  ],
});

// ================================================================= Chemie, Pharma & Medizin

const bayer = guide({
  slug: "bayer",
  name: "Bayer",
  mark: "BAY",
  industry: "pharma",
  headquarters: "Leverkusen",
  bei: "bei Bayer",
  at: "at Bayer",
  hook: { de: "Gesundheit und Ernährung", en: "health and nutrition" },
  about: [f("Die Bayer-Karriereseiten richten sich an Einsteiger, Studierende und Berufserfahrene; Ausbildung und duales Studium in Deutschland.", "Bayer's career pages address entry-level, students and professionals; apprenticeships and dual study in Germany.", 0)],
  coreFields: ["healthcare", "business_finance"],
  areas: [
    area("Pharma & Consumer Health", "Arzneimittel und Gesundheitsprodukte", "Medicines and health products", ["healthcare", "marketing_sales"], 0),
    area("Crop Science", "Landwirtschaft und Pflanzenschutz", "Agriculture and crop protection", ["healthcare", "data_ai"], 0),
    area("Technik & Produktion", "z. B. Verfahrenstechnik, Industriemechanik", "e.g. process engineering, industrial mechanics", ["mechanical", "electrical"], 1),
  ],
  lookFor: [
    f("Bayer möchte verstehen, warum du dich für diese Stelle und das Unternehmen entschieden hast.", "Bayer wants to understand why you chose this role and the company.", 1),
    f("Passe die Bewerbung an die Stelle an; Ehrenamt und persönliche Interessen werden geschätzt.", "Tailor the application to the role; volunteering and personal interests are valued.", 0),
  ],
  process: [
    st("Bewerbung", "Application", undefined, undefined, 1),
    st("Eignungstest", "Aptitude test", "Online, je nach Berufsgruppe 90–120 Minuten", "Online, 90–120 minutes depending on the job group", 1),
    st("Vorstellungsgespräch", "Job interview", "Motivation und einige fachliche Fragen", "Motivation and some technical questions", 1),
    st("Vertrag", "Contract", undefined, undefined, 1),
  ],
  processNote: f("Dieser Ablauf gilt für Ausbildung und duales Studium; Rückmeldung meist nach wenigen Tagen, spätestens nach zwei Wochen.", "This is the process for apprenticeships and dual study; feedback usually within days, at the latest two weeks.", 1),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Für eine Ausbildung in Deutschland ohne deutschen Schulabschluss ist ein B2-Zertifikat nötig.", "For an apprenticeship in Germany without a German school certificate, a B2 certificate is required.", 1)] },
  applicationTips: [
    f("Lebenslauf höchstens drei Seiten, einheitliches Layout, neutrale E-Mail-Adresse.", "CV at most three pages, consistent layout, a neutral email address.", 2),
    f("Nur Fähigkeiten angeben, über die du im Gespräch sprechen kannst.", "Only list skills you can talk about in the interview.", 2),
  ],
  specific: [
    q("q1", "MOTIVATION", "Was motiviert Sie, in Gesundheit oder Landwirtschaft zu arbeiten?", "What motivates you to work in health or agriculture?"),
    q("q2", "EXPERIENCE", "Welche Ihrer Fähigkeiten können Sie mit einem konkreten Beispiel belegen?", "Which of your skills can you back up with a concrete example?"),
    q("q3", "SITUATIONAL", "Ein Versuch liefert unerwartete Ergebnisse. Wie gehen Sie vor?", "An experiment delivers unexpected results. How do you proceed?"),
  ],
  sources: [
    { title: "Bayer Deutschland – Bewerbungs-Tipps & FAQ", url: "https://www.bayer.com/de/de/karriere/bewerbungs-tipps-und-faq" },
    { title: "Bayer – Ausbildung: Bewerbungs-Tipps & FAQ", url: "https://www.bayer.com/de-de/deutschland/karriere/dein-einstieg/ausbildung-und-duales-studium/bewerbungs-tipps-und-faq" },
    { title: "Bayer Karriereblog – Die Bewerbung", url: "https://karriereblog.bayer.de/die-bewerbung/" },
  ],
});

const basf = guide({
  slug: "basf",
  name: "BASF",
  mark: "BAS",
  industry: "pharma",
  headquarters: "Ludwigshafen",
  bei: "bei BASF",
  at: "at BASF",
  hook: { de: "Chemie, die Industrie und Alltag prägt", en: "chemistry that shapes industries and everyday life" },
  about: [
    f("Globaler Chemie-Marktführer mit über 90.000 Kolleginnen und Kollegen.", "A global leader in chemistry with over 90,000 colleagues.", 0),
    f("Tätig in 93 Ländern mit 234 Produktionsstandorten, darunter sieben Verbundstandorte.", "Operating in 93 countries with 234 production sites, including seven Verbund sites.", 4),
  ],
  coreFields: ["healthcare", "mechanical"],
  areas: [
    area("Chemicals & Materials", "Chemikalien und Werkstoffe", "Chemicals and materials", ["mechanical", "healthcare"], 5),
    area("Industrial Solutions & Surface Technologies", "Industrielösungen, Oberflächen", "Industrial solutions, surfaces", ["mechanical", "electrical"], 5),
    area("Nutrition & Care, Agricultural Solutions", "Ernährung, Pflege, Landwirtschaft", "Nutrition, care, agriculture", ["healthcare", "marketing_sales"], 5),
    area("Digitalisierung & IT", "IT im ganzen Konzern", "IT across the group", ["software_it", "data_ai"], 0),
  ],
  lookFor: [
    f("Bei der Lebenslauf-Prüfung zählen u. a. Zielstrebigkeit, Engagement und interkulturelles Interesse.", "In CV screening, drive, engagement and intercultural interest count, among others.", 2),
    f("Traineeprogramme: Absolvent:innen mit max. 2 Jahren Berufserfahrung", "Trainee programmes: graduates with max. 2 years of work experience", 3),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Rückmeldung angestrebt innerhalb von zwei Wochen", "Feedback aimed for within two weeks", 1),
    st("CV-Screening", "CV screening", undefined, undefined, 1),
    st("Online-Assessment", "Online assessment", "Für ausgewählte Stellen, z. B. Trainees", "For selected roles, e.g. trainees", 1),
    st("Telefoninterview", "Telephone interview", "Ca. 30 Minuten mit dem Recruiting", "About 30 minutes with recruiting", 1),
    st("Interviewtag(e)", "Interview day(s)", "Panel-Interviews, virtuell oder vor Ort", "Panel interviews, virtual or in person", 1),
    st("Angebot", "Offer", undefined, undefined, 1),
  ],
  processNote: f("Von der Bewerbung bis zum Vertrag vergehen in der Regel etwa drei Monate.", "From application to contract usually takes about three months.", 2),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Anschreiben max. eine Seite: Motivation kurz begründen, Kompetenzen mit Beispielen zeigen.", "Cover letter max. one page: explain motivation briefly, show skills with examples.", 2),
    f("Lebenslauf rückwärts-chronologisch, inkl. Gehaltswunsch und frühestem Eintritt; Foto optional.", "Reverse-chronological CV, incl. salary expectation and earliest start; photo optional.", 2),
    f("Vor dem Interview die BASF-Werte und „Winning Behaviors“ lesen.", "Read BASF's values and \"Winning Behaviors\" before the interview.", 1),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welches Segment von BASF passt am besten zu Ihrem Profil?", "Which BASF segment fits your profile best?"),
    q("q2", "PROBLEM_SOLVING", "Beschreiben Sie, wie Sie einen Prozess sicherer oder effizienter gemacht haben.", "Describe how you made a process safer or more efficient."),
    q("q3", "EXPERIENCE", "Welche internationale oder interkulturelle Erfahrung bringen Sie mit?", "What international or intercultural experience do you bring?"),
  ],
  sources: [
    { title: "BASF Careers", url: "https://www.basf.com/global/en/careers.html" },
    { title: "BASF – How to apply", url: "https://www.basf.com/global/en/careers/how-to-apply" },
    { title: "BASF Karriere – Bewerbungsprozess", url: "https://karriere.basf.com/de/de/bewerbung/bewerbungsprozess" },
    { title: "BASF Karriere – Traineeprogramme", url: "https://karriere.basf.com/de/de/einstieg/traineeprogramme" },
    { title: "BASF – Locations", url: "https://www.basf.com/global/en/who-we-are/organization/locations" },
    { title: "BASF – Business segments", url: "https://www.basf.com/global/de/who-we-are/organization/business-segments" },
  ],
});

const merck = guide({
  slug: "merck",
  name: "Merck",
  mark: "MRK",
  industry: "pharma",
  headquarters: "Darmstadt",
  bei: "bei Merck",
  at: "at Merck",
  hook: { de: "Wissenschaft und Technologie in Healthcare, Life Science und Electronics", en: "science and technology in healthcare, life science and electronics" },
  about: [f("Merck KGaA, Darmstadt; Stellen u. a. in Darmstadt, z. B. CDMO und Inhouse Consulting.", "Merck KGaA, Darmstadt; roles include CDMO and Inhouse Consulting in Darmstadt.", 2)],
  coreFields: ["healthcare"],
  areas: [
    area("Healthcare & Life Science", "Gesundheit und Forschungsbedarf", "Health and research supplies", ["healthcare", "marketing_sales"], 2),
    area("Electronics", "Materialien für die Elektronik", "Materials for electronics", ["electrical", "healthcare"], 2),
    area("Inhouse Consulting", "Interne Beratung", "Internal consulting", ["business_finance"], 3),
  ],
  lookFor: [f("Alle Interviews sind verhaltensbasiert – bereite Beispiele aus deiner Praxis vor.", "All interviews are behaviour-based – prepare examples from your experience.", 1)],
  process: [
    st("Online-Bewerbung", "Online application", "Nur über die Jobsuche", "Only via the job search", 0),
    st("Prüfung der Bewerbung", "Application screening", undefined, undefined, 1),
    st("Gespräche", "Interviews", "Telefon, Video oder persönlich – verhaltensbasiert", "Phone, video or in person – behaviour-based", 1),
  ],
  processNote: f("Der Ablauf variiert je nach Rolle, Ebene und Land.", "The process varies by role, level and country.", 1),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Initiativbewerbungen werden nicht angenommen; ohne passende Stelle kannst du ein Profil anlegen.", "Unsolicited applications aren't accepted; without a matching role you can create a profile.", 0),
    f("Dateien max. 3 MB; Graduate Programs ca. 6–8 Monate vor Start bewerben.", "Files max. 3 MB; apply for graduate programmes about 6–8 months before the start.", 0),
    f("Merck verlangt nie Geld und macht kein Angebot ohne formelles Interview.", "Merck never asks for money and makes no offer without a formal interview.", 0),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welcher Bereich – Healthcare, Life Science oder Electronics – passt zu Ihnen, und warum?", "Which business – healthcare, life science or electronics – suits you, and why?"),
    q("q2", "EXPERIENCE", "Beschreiben Sie eine Situation, in der Sie wissenschaftliche oder technische Sorgfalt bewiesen haben.", "Describe a situation in which you showed scientific or technical rigour."),
    q("q3", "SITUATIONAL", "Sie müssen Kolleginnen in drei Ländern für eine Änderung gewinnen. Wie gehen Sie vor?", "You need to win over colleagues in three countries for a change. How do you go about it?"),
  ],
  sources: [
    { title: "Merck – FAQs", url: "https://www.merckgroup.com/en/careers/application-tips/faqs.html" },
    { title: "Merck – Our interview process", url: "https://www.merckgroup.com/en/careers/application-tips/our-interview-process.html" },
    { title: "Merck Careers – Work areas", url: "https://careers.merckgroup.com/global/en/work-areas" },
    { title: "Merck – Inhouse Consulting GOglobal", url: "https://careers.merckgroup.com/global/en/inhouse-consulting-goglobal-program" },
  ],
});

const healthineers = guide({
  slug: "siemens-healthineers",
  name: "Siemens Healthineers",
  mark: "SHL",
  industry: "pharma",
  headquarters: "München (Sitz) / Erlangen",
  bei: "bei Siemens Healthineers",
  at: "at Siemens Healthineers",
  hook: { de: "Medizintechnik von der Bildgebung bis zur Krebstherapie", en: "medical technology from imaging to cancer therapy" },
  about: [
    f("Medizintechnik-Unternehmen, 2016 von Siemens abgespalten, seit 2021 im DAX; rund 74.000 Beschäftigte in über 70 Ländern.", "A medtech company spun off from Siemens in 2016, in the DAX since 2021; around 74,000 employees in over 70 countries.", 0),
    f("Bereiche: Bildgebung, Labordiagnostik, Therapie (u. a. Varian für Krebstherapie), digitale Lösungen.", "Areas: imaging, laboratory diagnostics, therapy (incl. Varian for cancer care), digital solutions.", 0),
  ],
  coreFields: ["healthcare", "electrical"],
  areas: [
    area("Imaging & Therapy", "Bildgebung, Krebstherapie", "Imaging, cancer care", ["electrical", "mechanical", "healthcare"], 1),
    area("Diagnostics", "Labor- und Point-of-Care-Diagnostik", "Lab and point-of-care diagnostics", ["healthcare", "electrical"], 1),
    area("Software, IT & Healthcare AI", "Digitale Lösungen und KI", "Digital solutions and AI", ["software_it", "data_ai"], 1),
    area("Sales, Service & Corporate", "Vertrieb, Kundendienst, Finanzen", "Sales, customer service, finance", ["marketing_sales", "business_finance"], 2),
  ],
  lookFor: [
    f("Talentierte, ambitionierte Menschen – Berufseinsteiger wie Erfahrene", "Talented, ambitious people – early-career and experienced", 2),
    f("Werte: „listen first“, „win together“, „learn passionately“, „step boldly“, „own it“", "Values: \"listen first\", \"win together\", \"learn passionately\", \"step boldly\", \"own it\"", 2),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Ca. 15 Minuten, nur online", "About 15 minutes, online only", 3),
    st("Vorauswahl durch HR", "HR shortlist", "Shortlist an den Fachbereich", "Shortlist for the department", 3),
    st("Erstes Gespräch", "First conversation", "Telefon, Video oder vor Ort", "Phone, video or on site", 3),
    st("Persönliches Interview", "Personal interview", undefined, undefined, 3),
    st("Vertrag", "Contract", "Nach Zustimmung des Betriebsrats", "After works council approval", 3),
  ],
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Für Ferienjobs in Deutschland sind gute Deutschkenntnisse Voraussetzung.", "Good German is required for holiday jobs in Germany.", 4)] },
  applicationTips: [
    f("Jede Bewerbung an die Stelle anpassen; für das erste Gespräch reicht der aktuelle Lebenslauf.", "Tailor each application; for the first conversation your current CV is enough.", 2),
    f("Lebenslauf: eine Seite für Berufseinsteiger, max. 2–3 Seiten bei bis zu zehn Jahren Erfahrung.", "CV: one page for young professionals, max. 2–3 pages with up to ten years of experience.", 2),
    f("Alter, Familienstand, Religion usw. können weggelassen werden.", "Age, marital status, religion etc. can be left out.", 2),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welcher unserer Werte – zum Beispiel „listen first“ oder „own it“ – beschreibt Sie am besten?", "Which of our values – e.g. \"listen first\" or \"own it\" – describes you best?"),
    q("q2", "SITUATIONAL", "Ein Krankenhaus meldet ein Problem mit einem Gerät. Wie priorisieren Sie?", "A hospital reports a problem with a device. How do you prioritise?"),
    q("q3", "EXPERIENCE", "Wo haben Sie bisher mit Qualität und Sicherheit besonders sorgfältig arbeiten müssen?", "Where have you had to work especially carefully on quality and safety?"),
  ],
  sources: [
    { title: "Siemens Healthineers – Company", url: "https://www.siemens-healthineers.com/company" },
    { title: "Siemens Healthineers – Careers", url: "https://www.siemens-healthineers.com/careers" },
    { title: "Siemens Healthineers – Careers FAQ", url: "https://www.siemens-healthineers.com/careers/faq" },
    { title: "Siemens Healthineers – Bewerbung", url: "https://www.siemens-healthineers.com/de/careers/bewerbung" },
    { title: "Siemens Healthineers – Studierende", url: "https://www.siemens-healthineers.com/de/careers/students" },
  ],
});

const henkel = guide({
  slug: "henkel",
  name: "Henkel",
  mark: "HEN",
  industry: "pharma",
  headquarters: "Düsseldorf",
  bei: "bei Henkel",
  at: "at Henkel",
  hook: { de: "Marken wie Persil, Schwarzkopf und Loctite", en: "brands like Persil, Schwarzkopf and Loctite" },
  about: [
    f("Rund 50.000 Beschäftigte, 125 Nationalitäten, tätig in 75 Ländern.", "Around 50,000 employees, 125 nationalities, operating in 75 countries.", 0),
    f("Zwei Bereiche: Adhesive Technologies (z. B. Loctite, Pritt) und Consumer Brands (z. B. Persil, Schwarzkopf).", "Two units: Adhesive Technologies (e.g. Loctite, Pritt) and Consumer Brands (e.g. Persil, Schwarzkopf).", 0),
  ],
  coreFields: ["healthcare", "marketing_sales"],
  areas: [
    area("Adhesive Technologies", "Klebstoffe und Lösungen für die Industrie", "Adhesives and industrial solutions", ["mechanical", "healthcare", "marketing_sales"], 0),
    area("Consumer Brands", "Wasch-, Reinigungs- und Haarpflegemarken", "Laundry, home care and hair care brands", ["marketing_sales", "business_finance"], 0),
    area("Supply Chain, IT & Corporate", "Einkauf, Logistik, Finanzen, IT, Recht", "Purchasing, logistics, finance, IT, legal", ["logistics", "business_finance", "software_it"], 2),
  ],
  lookFor: [f("Menschen mit unternehmerischem Denken, die weltweit nach neuen Ideen suchen", "People with an entrepreneurial mindset who search the world for new ideas", 2)],
  process: [
    st("Online-Bewerbung", "Online application", "Lebenslauf hochladen oder LinkedIn importieren", "Upload your CV or import from LinkedIn", 1),
    st("Erstes Interview", "First interview", "Telefon oder Video", "Phone or video", 1),
    st("Persönliches Interview", "In-person interview", "Mit HR und künftiger Führungskraft", "With HR and your future manager", 1),
    st("Angebot", "Job offer", undefined, undefined, 1),
  ],
  processNote: f("Meist nur wenige Wochen zwischen Bewerbung und Einstellung.", "Typically only a few weeks between application and placement.", 2),
  german: {
    badge: "englishOk",
    facts: [
      f("Englisch ist die offizielle Unternehmenssprache.", "English is the official company language.", 2),
      f("Bewirb dich in der Sprache der Stellenanzeige.", "Apply in the language of the job ad.", 2),
    ],
  },
  applicationTips: [
    f("Lebenslauf an die Stelle anpassen, Erfolge mit Zahlen belegen, kluge Fragen stellen.", "Tailor your CV, quantify achievements, ask thoughtful questions.", 1),
    f("Vor dem Interview 3–5 persönliche und berufliche Prioritäten notieren; bei schwierigen Fragen laut denken.", "Before the interview, note 3–5 personal and professional priorities; think out loud on tough questions.", 1),
    f("Kontakt nur von @henkel.com-Adressen.", "Contact only from @henkel.com addresses.", 1),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welcher Bereich – Adhesive Technologies oder Consumer Brands – reizt Sie mehr, und warum?", "Which unit – Adhesive Technologies or Consumer Brands – appeals to you more, and why?"),
    q("q2", "PROBLEM_SOLVING", "Erzählen Sie von einer Idee, die Sie unternehmerisch umgesetzt haben.", "Tell us about an idea you put into practice entrepreneurially."),
    q("q3", "EXPERIENCE", "Welchen Erfolg können Sie mit einer Zahl belegen?", "Which success can you back up with a number?"),
  ],
  sources: [
    { title: "Henkel Careers", url: "https://www.henkel.com/careers" },
    { title: "Henkel – Application process", url: "https://www.henkel.com/careers/application-process" },
    { title: "Henkel – Careers FAQ", url: "https://www.henkel.com/careers/careers-faq" },
  ],
});

// ================================================================= Konsum & Handel

const adidas = guide({
  slug: "adidas",
  name: "adidas",
  mark: "ADS",
  industry: "consumer",
  headquarters: "Herzogenaurach",
  bei: "bei adidas",
  at: "at adidas",
  hook: { de: "Sport und der Leidenschaft dafür", en: "sport and the passion for it" },
  about: [f("Hauptsitz in Herzogenaurach; Praktika und Einstiege für Studierende über das Karriereportal.", "Headquartered in Herzogenaurach; internships and entry roles for students via the career portal.", 0)],
  coreFields: ["marketing_sales", "business_finance"],
  areas: [
    area("Brand, Marketing & Sales", "Marke, Marketing, Vertrieb", "Brand, marketing, sales", ["marketing_sales"], 0),
    area("Product Development", "Produktentwicklung", "Product development", ["mechanical", "marketing_sales"], 2),
    area("Digital, IT & Operations", "Digital, IT, Supply Chain", "Digital, IT, supply chain", ["software_it", "data_ai", "logistics"], 0),
  ],
  lookFor: [f("Bei Praktika zählen vor allem Motivation für adidas und die Lust zu lernen und zu wachsen.", "For internships, motivation for adidas and eagerness to learn and grow count most.", 1)],
  process: [
    st("Online-Bewerbung", "Online application", "Nur über das Karriereportal; Praktika: Lebenslauf + adidas 1-Pager", "Only via the career portal; internships: CV + adidas 1-pager", 0),
    st("Gespräche", "Interviews"),
    st("Angebot", "Offer"),
  ],
  processNote: f("adidas bietet ein eigenes Tutorial zur Interview-Vorbereitung an.", "adidas offers its own interview preparation tutorial.", 3),
  german: {
    badge: "englishOk",
    facts: [
      f("Unternehmenssprache ist Englisch; manche Abteilungen in Deutschland verlangen Deutsch – das steht in der Stellenanzeige.", "The corporate language is English; some departments in Germany require German – it's in the job ad.", 2),
      f("Bewirb dich in der Sprache der Stellenanzeige.", "Apply in the language of the job ad.", 2),
    ],
  },
  applicationTips: [
    f("Bewerbungen per E-Mail oder Post werden nicht berücksichtigt; unvollständige Unterlagen auch nicht.", "Applications by email or post aren't considered; neither are incomplete ones.", 0),
    f("KI nur als Hilfe nutzen – generische Antworten fallen auf.", "Use AI only as support – generic answers stand out.", 1),
    f("Praktika in Herzogenaurach haben feste Bewerbungsfenster – früh bewerben.", "Internships in Herzogenaurach have fixed application windows – apply early.", 0),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welche Rolle spielt Sport in Ihrem Leben, und wie bringen Sie das in Ihre Arbeit ein?", "What role does sport play in your life, and how do you bring it into your work?"),
    q("q2", "EXPERIENCE", "Was haben Sie zuletzt Neues gelernt, und wie haben Sie es angewendet?", "What new thing did you learn recently, and how did you apply it?"),
    q("q3", "SITUATIONAL", "Eine Kampagne kommt bei der Zielgruppe nicht an. Was schlagen Sie vor?", "A campaign doesn't resonate with the target group. What do you propose?"),
  ],
  sources: [
    { title: "adidas – Internships (students)", url: "https://careers.adidas-group.com/teams/students/internships-students" },
    { title: "adidas – How to land an internship", url: "https://www.adidas-group.com/en/magazine/careers/how-to-land-an-internship-at-adidas" },
    { title: "adidas – FAQ", url: "https://company.adidas.com/en/faq" },
    { title: "adidas – Interview Preparation Tutorial", url: "https://interviewtutorial.careers.adidas-group.com/" },
  ],
});

const puma = guide({
  slug: "puma",
  name: "PUMA",
  mark: "PUM",
  industry: "consumer",
  headquarters: "Herzogenaurach",
  bei: "bei PUMA",
  at: "at PUMA",
  hook: { de: "„FOREVER. FASTER.“ und Sport seit 1948", en: "\"FOREVER. FASTER.\" and sport since 1948" },
  about: [
    f("In Herzogenaurach gestartet 1948.", "Started in Herzogenaurach in 1948.", 2),
    f("Fünf Unternehmenszentralen als Hubs, u. a. Herzogenaurach, Boston und Hongkong; über 60 Nationalitäten in der Zentrale.", "Five corporate offices as hubs, incl. Herzogenaurach, Boston and Hong Kong; over 60 nationalities at headquarters.", 2),
  ],
  coreFields: ["marketing_sales", "business_finance"],
  areas: [
    area("Create", "Design, Innovation, Marketing, Produktentwicklung und -management", "Design, innovation, marketing, product development and management", ["marketing_sales", "mechanical"], 1),
    area("Drive", "Business Solutions, E-Commerce, Finance, IT, Logistik, Sales, Sourcing", "Business solutions, e-commerce, finance, IT, logistics, sales, sourcing", ["business_finance", "software_it", "logistics", "marketing_sales"], 1),
    area("Retail", "PUMA Stores", "PUMA stores", ["marketing_sales"], 1),
  ],
  lookFor: [
    f("Motivierte Menschen, die lernen, Dinge voranbringen und sich selbst herausfordern", "Motivated people who are eager to learn, push things forward and challenge themselves", 0),
    f("Werte: BE DRIVEN, BE VIBRANT, BE TOGETHER, BE YOU – und vor allem Teamplayer", "Values: BE DRIVEN, BE VIBRANT, BE TOGETHER, BE YOU – and above all team players", 0),
    f("Viele Stellen verlangen Erfahrung in der Sport- oder Modebranche.", "Many roles require experience in the sports or fashion industry.", 0),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Profil anlegen, Lebenslauf hochladen", "Complete your profile, upload your CV", 0),
    st("Shortlist durch die Hiring Manager", "Shortlist by hiring managers", undefined, undefined, 0),
    st("Erstes Gespräch", "First call", "Per MS Teams mit der Führungskraft", "Via MS Teams with the manager", 0),
    st("Zweites Gespräch", "Second interview", "Virtuell oder vor Ort, manchmal mit Case Study", "Virtual or on site, sometimes with a case study", 0),
    st("Entscheidung & Anruf", "Decision & call", undefined, undefined, 0),
  ],
  processNote: f("KI wird nur für organisatorische Schritte wie Terminplanung genutzt, nicht für Entscheidungen.", "AI is only used for organisational steps like scheduling, not for decisions.", 0),
  german: {
    badge: "englishOk",
    facts: [
      f("Offizielle Geschäftssprache ist Englisch; Deutsch braucht man nur für bestimmte Rollen.", "The official business language is English; German is only needed for some roles.", 0),
      f("Bewirb dich auf Englisch.", "Apply in English.", 0),
    ],
  },
  applicationTips: [
    f("Jede Bewerbung an die Stelle anpassen; Lebenslauf sauber, vollständig und ansprechend.", "Tailor each application; keep the CV clean, complete and appealing.", 0),
    f("PUMA bietet Visa-Sponsoring und Umzugsunterstützung.", "PUMA sponsors visas and offers relocation support.", 0),
    f("Auch im Interview ist der Dresscode locker.", "Even in interviews, the dress code is casual.", 0),
  ],
  specific: [
    q("q1", "MOTIVATION", "Why PUMA? Was macht uns für Sie zum besten Arbeitgeber?", "Why PUMA? What makes us the best employer for you?"),
    q("q2", "EXPERIENCE", "Welche Erfahrung aus Sport oder Mode bringen Sie mit?", "What experience from sports or fashion do you bring?"),
    q("q3", "SITUATIONAL", "Ein Produkt muss schneller auf den Markt. Wie bringen Sie das Team in Schwung?", "A product needs to reach the market faster. How do you get the team moving?"),
  ],
  sources: [
    { title: "PUMA – Application tips & FAQ", url: "https://about.puma.com/en/careers/job-openings/puma-application-tips" },
    { title: "PUMA Careers", url: "https://about.puma.com/en/careers" },
    { title: "PUMA – Locations", url: "https://about.puma.com/en/careers/locations" },
  ],
});

const schwarz = guide({
  slug: "schwarz-group",
  name: "Schwarz Gruppe",
  mark: "SG",
  industry: "consumer",
  headquarters: "Neckarsulm",
  bei: "bei der Schwarz Gruppe",
  at: "at Schwarz Group",
  hook: { de: "Lidl, Kaufland und dem gesamten Wertschöpfungskreislauf", en: "Lidl, Kaufland and the entire value cycle" },
  about: [
    f("Rund 604.000 Kolleginnen und Kollegen weltweit; Geschäftsfelder: Lidl, Kaufland, Schwarz Produktion, PreZero, Schwarz Digits, Schwarz Corporate Solutions.", "Around 604,000 colleagues worldwide; businesses: Lidl, Kaufland, Schwarz Produktion, PreZero, Schwarz Digits, Schwarz Corporate Solutions.", 0),
    f("Von Produktion über Handel bis Entsorgung, Recycling und Digitalisierung.", "From production and retail to waste management, recycling and digitalisation.", 0),
  ],
  coreFields: ["marketing_sales", "logistics", "business_finance"],
  areas: [
    area("Handel: Lidl & Kaufland", "Verkauf, Logistik, Verwaltung", "Sales, logistics, administration", ["marketing_sales", "logistics", "business_finance"], 1),
    area("Schwarz Digits", "IT und Digitalisierung", "IT and digitalisation", ["software_it", "data_ai"], 0),
    area("PreZero", "Entsorgung und Recycling", "Waste management and recycling", ["civil", "logistics", "mechanical"], 0),
    area("Schwarz Corporate Solutions", "Controlling, Immobilien, Einkauf, Personal, Finanzen", "Controlling, real estate, purchasing, HR, finance", ["business_finance", "civil"], 2),
  ],
  lookFor: [
    f("Werte: Leistung, Respekt, Vertrauen, Bodenständigkeit und Verbundenheit", "Values: performance, respect, trust, being down-to-earth and loyalty", 0),
    f("Ein gut strukturierter, vollständiger Lebenslauf inkl. Praxiserfahrung und Ehrenamt", "A well-structured, complete CV incl. practical experience and volunteering", 1),
  ],
  process: [
    st("Bewerbung", "Application", "Kurzbewerbung ohne Registrierung, nur online", "Short application without registration, online only", 2),
    st("Checkup", "Check-up", "Gemeinsam mit dem Fachbereich", "Together with the department", 2),
    st("Kennenlernen", "Getting to know each other", "Telefon, Video oder persönlich – dann ein zweites Gespräch", "Phone, video or in person – then a second conversation", 2),
    st("Vertragsangebot", "Contract offer", "Digital per E-Mail", "Digitally by email", 2),
  ],
  processNote: f("Dieser Ablauf gilt für Schwarz Corporate Solutions; Lidl, Kaufland usw. haben eigene Karriereportale.", "This process is for Schwarz Corporate Solutions; Lidl, Kaufland etc. have their own career portals.", 2),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Viele Stellen in Filialen und Verwaltung in Deutschland setzen gutes Deutsch voraus.", "Many store and admin roles in Germany assume good German.")] },
  applicationTips: [
    f("Studierende: Lebenslauf, Notenübersicht, Immatrikulationsbescheinigung; Anschreiben hilft.", "Students: CV, transcript, enrolment certificate; a cover letter helps.", 1),
    f("Mehrere Bewerbungen und Initiativbewerbungen mit Wunschbereich sind möglich.", "Several applications and speculative applications with a preferred area are possible.", 2),
  ],
  specific: [
    q("q1", "MOTIVATION", "Welches Unternehmen der Gruppe – Lidl, Kaufland, PreZero oder Schwarz Digits – passt zu Ihnen?", "Which group company – Lidl, Kaufland, PreZero or Schwarz Digits – suits you?"),
    q("q2", "PROBLEM_SOLVING", "Wie würden Sie Abläufe in einer Filiale oder einem Lager effizienter machen?", "How would you make processes in a store or warehouse more efficient?"),
    q("q3", "EXPERIENCE", "Was bedeutet für Sie Bodenständigkeit im Berufsalltag?", "What does being down-to-earth mean to you at work?"),
  ],
  sources: [
    { title: "Schwarz Gruppe – Karriere", url: "https://gruppe.schwarz/karriere" },
    { title: "Schwarz – Studenten & Absolventen", url: "https://jobs.schwarz/deine-moeglichkeiten/studenten-und-absolventen" },
    { title: "Schwarz – Deine Bewerbung", url: "https://jobs.schwarz/deine-bewerbung" },
  ],
});

// ================================================================= Logistik & Luftfahrt

const dhl = guide({
  slug: "dhl-group",
  name: "DHL Group",
  mark: "DHL",
  industry: "logistics",
  headquarters: "Bonn",
  bei: "bei der DHL Group",
  at: "at DHL Group",
  hook: { de: "Logistik und Post auf der ganzen Welt", en: "logistics and mail around the world" },
  about: [f("Deutsche Post und DHL – Logistik weltweit; Traineeprogramme GROW und LEAD.", "Deutsche Post and DHL – logistics worldwide; GROW and LEAD trainee programmes.", 1)],
  coreFields: ["logistics", "business_finance"],
  areas: [
    area("Operations & Logistik", "Transport, Lager, Zustellung", "Transport, warehousing, delivery", ["logistics", "mechanical"], 0),
    area("IT & Digital", "IT und digitale Lösungen", "IT and digital solutions", ["software_it", "data_ai"], 0),
    area("Vertrieb & Corporate", "Vertrieb, Finanzen, HR", "Sales, finance, HR", ["marketing_sales", "business_finance"], 0),
  ],
  lookFor: [
    f("Im Gespräch: Persönlichkeit (Stärken, Schwächen, Interessen), Werdegang und Motivation für die konkrete Stelle", "In the interview: personality (strengths, weaknesses, interests), background and motivation for the specific role", 1),
  ],
  process: [
    st("Online-Bewerbung", "Online application", "Lebenslauf und Zeugnisse als PDF, LinkedIn-Import möglich", "CV and certificates as PDF, LinkedIn import possible", 1),
    st("Telefoninterview mit HR", "Phone interview with HR", undefined, undefined, 1),
    st("Vorstellungsgespräch", "Job interview", "30–60 Min., Fachbereich + HR, möglichst vor Ort", "30–60 min, department + HR, preferably on site", 1),
    st("Assessment Center (je nach Stelle)", "Assessment centre (depending on role)", "Praktische Übungen, Rollenspiele", "Practical exercises, role plays", 1),
    st("Onboarding", "Onboarding", undefined, undefined, 1),
  ],
  processNote: f("Für GROW/LEAD: Online-Assessment, 90 Minuten einplanen.", "For GROW/LEAD: online assessment, plan 90 minutes.", 2),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN] },
  applicationTips: [
    f("Werte und aktuelle Nachrichten recherchieren, STAR-Methode üben, eigene Fragen vorbereiten.", "Research values and current news, practise the STAR method, prepare your own questions.", 3),
    f("Mehrere Bewerbungen sind erlaubt, wenn die Qualifikation passt.", "Several applications are allowed if your qualifications fit.", 1),
  ],
  specific: [
    q("q1", "MOTIVATION", "Was fasziniert Sie an Logistik?", "What fascinates you about logistics?"),
    q("q2", "PROBLEM_SOLVING", "Eine Lieferkette ist unterbrochen. Wie finden Sie schnell eine Lösung?", "A supply chain is interrupted. How do you quickly find a solution?"),
    q("q3", "SITUATIONAL", "Im Team herrscht Zeitdruck vor Weihnachten. Wie halten Sie Qualität und Stimmung hoch?", "The team is under time pressure before Christmas. How do you keep quality and morale up?"),
  ],
  sources: [
    { title: "DHL – Arbeiten bei DHL Group", url: "https://careers.dhl.com/eu/de/arbeiten-bei-dhl" },
    { title: "DHL – FAQs zum Einstellungsverfahren", url: "https://careers.dhl.com/eu/de/faqs" },
    { title: "DHL – GROW Traineeship", url: "https://careers.dhl.com/eu/de/grow" },
    { title: "DHL – Hiring process FAQs", url: "https://careers.dhl.com/global/en/faqs" },
  ],
});

const lufthansa = guide({
  slug: "lufthansa",
  name: "Lufthansa Group",
  mark: "LHA",
  industry: "logistics",
  headquarters: "Köln",
  bei: "bei der Lufthansa Group",
  at: "at Lufthansa Group",
  hook: { de: "Luftfahrt und Service auf höchstem Niveau", en: "aviation and service at the highest level" },
  about: [f("Luftfahrtkonzern mit Bereichen wie Lufthansa Airlines und Lufthansa Technik.", "An aviation group with businesses such as Lufthansa Airlines and Lufthansa Technik.", 0)],
  coreFields: ["logistics", "mechanical"],
  areas: [
    area("Airlines & Passenger Service", "Kabine, Passagierservice", "Cabin, passenger service", ["logistics", "marketing_sales"], 0),
    area("Lufthansa Technik", "Wartung und Technik", "Maintenance and engineering", ["mechanical", "electrical"], 1),
    area("IT & Corporate", "IT und Konzernfunktionen", "IT and corporate functions", ["software_it", "business_finance"], 0),
  ],
  lookFor: [f("Sei authentisch, statt einem vermuteten Profil zu entsprechen.", "Be authentic rather than trying to fit a profile you assume they want.", 2)],
  process: [
    st("Online-Bewerbung", "Online application", "Nur auf konkrete Stellen; Eingangsbestätigung folgt", "Only for specific roles; confirmation follows", 0),
    st("Telefoninterview oder Online-Tests", "Phone interview or online tests", "Je nach Rolle, z. B. 10–15 Min. inkl. Englisch", "Depending on the role, e.g. 10–15 min incl. English", 3),
    st("Auswahltag", "Selection day", "Für manche Rollen in Frankfurt: Gespräch, Test, zweites Interview", "For some roles in Frankfurt: interview, test, second interview", 0),
    st("Medizinische Untersuchung & Zuverlässigkeitsprüfung", "Medical & reliability check", undefined, undefined, 0),
  ],
  processNote: f("Der Ablauf hängt stark von der Stelle ab.", "The process depends strongly on the role.", 0),
  german: { badge: "notStated", facts: [NOT_STATED_GERMAN, f("Für Passagierservice gehört Englisch zum Telefoninterview.", "For passenger service, English is part of the phone interview.", 3)] },
  applicationTips: [
    f("Initiativbewerbungen sind nicht möglich – richte im Karriere Cockpit einen Job-Alert ein.", "Unsolicited applications aren't possible – set up a job alert in the Karriere Cockpit.", 0),
    f("Behalte deine schriftlichen Antworten im Kopf – dazu kann später gefragt werden.", "Keep track of your written answers – questions may come up later.", 2),
  ],
  specific: [
    q("q1", "MOTIVATION", "Was bedeutet für Sie Service auf höchstem Niveau?", "What does top-level service mean to you?"),
    q("q2", "SITUATIONAL", "Ein Flug fällt aus und Fahrgäste sind verärgert. Wie gehen Sie vor?", "A flight is cancelled and passengers are angry. What do you do?"),
    q("q3", "EXPERIENCE", "Erzählen Sie von einer Situation, in der Sicherheit Vorrang vor Geschwindigkeit hatte.", "Tell us about a situation where safety came before speed."),
  ],
  sources: [
    { title: "Lufthansa Group Careers – Bewerbung (FAQ)", url: "https://lufthansagroup.careers/de/faq/lufthansa/passenger-service-professional-mwdivers-deutsche-lufthansa-ag/bewerbung" },
    { title: "Lufthansa Technik – FAQ Studierende", url: "https://lufthansagroup.careers/de/faq/lufthansa-technik-/studierende-mwdivers" },
    { title: "Be Lufthansa Karriere-Blog – Bewerbungsprozess", url: "https://blog.be-lufthansa.com/de/alles-ueber-den-bewerbungsprozess/" },
    { title: "Lufthansa Group Careers – Telefoninterview", url: "https://lufthansagroup.careers/de/faq/lufthansa/bewerbung/telefoninterview" },
  ],
});

export const MORE_GUIDES: CompanyGuide[] = [
  porsche, volkswagen, audi, continental, daimlerTruck,
  infineon, zeiss, omterra, rheinmetall, thyssenkrupp,
  telekom,
  allianz, deutscheBank, munichRe, deutscheBoerse,
  bayer, basf, merck, healthineers, henkel,
  adidas, puma, schwarz,
  dhl, lufthansa,
];
