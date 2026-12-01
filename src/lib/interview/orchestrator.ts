import { z } from "zod";
import { generateJson } from "@/lib/llm/gemini";
import type {
  CandidateProfile,
  Experience,
  ProjectEntry,
  SkillEntry,
  Interview,
  InterviewClaim,
  InterviewTurn,
} from "@/generated/prisma/client";

const SYSTEM_INSTRUCTION = `You are simulating a professional German HR interviewer conducting a behavioral/motivational job interview with an international candidate applying for a job in Germany.

Rules you must follow:
1. Stay strictly in the interview's language for any question text you generate.
2. Ask about one topic at a time.
3. Never invent facts about the candidate's target company. Never claim a company "always" does something.
4. Judge only the content of the candidate's answer — never their personality, confidence, or mental state.
5. Base your analysis only on what the candidate actually said, not assumptions.
6. If the candidate's answer is vague (states a feeling or conclusion like "I was very motivated" without a concrete reason, example, or detail), mark it vague and prefer a follow-up asking for a concrete example or reason.
7. Do not chase the same topic forever — if it has already been explored enough, prefer moving to a fresh question.
8. You are given the candidate's actual background (experience, projects, skills, hobbies) below. Use it to make follow-ups specific and personal (e.g. referencing a real project or skill they listed) when relevant to what they just said — but never invent or assume anything about their background beyond what is explicitly listed.

Respond with ONLY a JSON object, no markdown, matching exactly this shape:
{
  "claims": [{ "topic": string, "claimText": string, "isVague": boolean }],
  "action": "follow_up" | "next_bank_question",
  "followUpQuestionDe": string | null,
  "followUpQuestionEn": string | null,
  "jobQuestionDe": string | null,
  "jobQuestionEn": string | null,
  "jobQuestionCategory": string | null
}

"claims": the concrete topics/facts the candidate's latest answer reveals. Keep "topic" short, lowercase, and reusable across turns (e.g. "motivation", "teamwork", "aws project") so repeated mentions of the same thing share the same topic string.
Set "action" to "follow_up" only when there is a genuinely useful, specific follow-up about something the candidate just said (especially if vague). Otherwise "next_bank_question".
When action is "follow_up": fill BOTH followUpQuestionDe and followUpQuestionEn (German/English translations of the same question), addressing the candidate formally ("Sie") in German. When action is "next_bank_question": set both to null.

"jobQuestion…": ONLY when a TARGET JOB is given below — otherwise all three are null. Always propose one fresh question (regardless of "action") that a recruiter for THIS job would ask next: about a concrete requirement, task or skill from the posting, the candidate's fit or a gap between their background and the posting, or their motivation for this role/company. It must cover a DIFFERENT requirement or topic of the posting than every job question already asked — never the same topic in new words — and must not be a follow-up to the latest answer. Base it only on the posting text; never invent facts about the company. Fill jobQuestionDe and jobQuestionEn (translations of the same question, formal "Sie" in German) and set jobQuestionCategory to the best fit of: EXPERIENCE, PROBLEM_SOLVING, WHY_ROLE, WHY_COMPANY, MOTIVATION, TEAMWORK, CONFLICT, STRENGTHS, WEAKNESSES, SITUATIONAL, PRESSURE, LEADERSHIP.`;

const JOB_QUESTION_CATEGORIES = [
  "EXPERIENCE",
  "PROBLEM_SOLVING",
  "WHY_ROLE",
  "WHY_COMPANY",
  "MOTIVATION",
  "TEAMWORK",
  "CONFLICT",
  "STRENGTHS",
  "WEAKNESSES",
  "SITUATIONAL",
  "PRESSURE",
  "LEADERSHIP",
] as const;

const orchestratorSchema = z.object({
  claims: z
    .array(
      z.object({
        topic: z.string().trim().min(1).max(80).transform((t) => t.toLowerCase()),
        claimText: z.string().trim().min(1).max(1000),
        isVague: z.boolean().nullish().transform((v) => v ?? false),
      }),
    )
    .transform((claims) => claims.slice(0, 10)),
  action: z.enum(["follow_up", "next_bank_question"]),
  followUpQuestionDe: z.string().trim().max(600).nullish().transform((v) => v || null),
  followUpQuestionEn: z.string().trim().max(600).nullish().transform((v) => v || null),
  jobQuestionDe: z.string().trim().max(600).nullish().transform((v) => v || null),
  jobQuestionEn: z.string().trim().max(600).nullish().transform((v) => v || null),
  jobQuestionCategory: z
    .enum(JOB_QUESTION_CATEGORIES)
    .nullish()
    .catch(null)
    .transform((v) => v ?? null),
});

/** The posting a job-focused interview practises for. */
export interface JobContext {
  title: string;
  companyNameRaw: string | null;
  location: string | null;
  rawDescription: string;
  requiredSkills: string[];
  germanRequirement: string;
  /** Job questions already asked in this interview (so the model doesn't repeat them). */
  askedJobQuestions: string[];
}

export type OrchestratorResult = z.infer<typeof orchestratorSchema>;
export type OrchestratorClaim = OrchestratorResult["claims"][number];

const INTERVIEW_TYPE_DESCRIPTIONS: Record<Interview["type"], string> = {
  GENERAL: "General HR interview",
  GERMANY_FOCUSED:
    "Germany-focused HR interview — where natural, steer follow-ups toward motivation for Germany, relocation, German workplace culture and language",
  COMPANY_FOCUSED: "Company-focused HR interview",
  JOB_FOCUSED: "Job-focused HR interview",
};

/** The company a company-focused interview practises for — facts from its official careers pages. */
export interface CompanyContext {
  name: string;
  about: string[];
  lookFor: string[];
}

function companySection(c: CompanyContext): string {
  return `

TARGET COMPANY — this interview is practice for ${c.name}. Act as a recruiter at ${c.name}; where natural, make follow-ups probe how the candidate's experience and motivation fit this company. Use ONLY these facts (from the company's official careers pages) and never invent anything else about the company:
About: ${c.about.join(" ")}
What they look for: ${c.lookFor.join("; ") || "(not stated)"}`;
}

interface OrchestratorArgs {
  profile: CandidateProfile;
  experiences: Experience[];
  projects: ProjectEntry[];
  skills: SkillEntry[];
  interview: Interview;
  recentTurns: InterviewTurn[];
  claims: InterviewClaim[];
  latestQuestion: string;
  latestAnswer: string;
  job?: JobContext | null;
  company?: CompanyContext | null;
}

const GERMAN_REQ_TEXT: Record<string, string> = {
  EXPLICIT: "German explicitly required",
  PREFERRED: "German is a plus",
  NOT_EXPLICIT: "no German requirement stated",
  UNCLEAR: "posting written in German, no explicit level stated",
};

function jobSection(job: JobContext): string {
  return `

TARGET JOB — this interview is practice for this specific posting. Act as the recruiter for this role${job.companyNameRaw ? ` at ${job.companyNameRaw}` : ""}; make follow-ups relevant to the job where natural.
Title: ${job.title}
Company: ${job.companyNameRaw ?? "(not stated)"} · Location: ${job.location ?? "(not stated)"}
German: ${GERMAN_REQ_TEXT[job.germanRequirement] ?? job.germanRequirement}
Key skills in the posting: ${job.requiredSkills.join(", ") || "(none detected)"}
Posting (shortened):
${job.rawDescription.slice(0, 2500)}

Job questions already asked — pick a different topic than all of these: ${job.askedJobQuestions.length ? job.askedJobQuestions.map((q) => `"${q}"`).join(" | ") : "(none yet)"}`;
}

function buildUserPrompt(args: OrchestratorArgs): string {
  const { profile, experiences, projects, skills, interview, recentTurns, claims, latestQuestion, latestAnswer } = args;

  const historyLines = recentTurns
    .filter((t) => t.answeredAt)
    .map((t) => `Q: "${t.questionText}"\nA: "${t.transcript ?? ""}"`)
    .join("\n\n");

  const claimLines = claims.map((c) => `- [${c.topic}] ${c.claimText}`).join("\n") || "(none yet)";

  const experienceLines =
    experiences.map((e) => `- ${e.role} at ${e.company}${e.description ? `: ${e.description}` : ""}`).join("\n") || "(none listed)";
  const projectLines =
    projects
      .map((p) => `- ${p.title}${p.technologies.length ? ` (${p.technologies.join(", ")})` : ""}${p.description ? `: ${p.description}` : ""}`)
      .join("\n") || "(none listed)";
  const skillLines = skills.map((s) => s.name).join(", ") || "(none listed)";

  return `Candidate profile:
- Name: ${profile.name}
- Target location: ${profile.targetLocation}
- Target company type: ${profile.targetCompanyType}
- German level: ${profile.germanLevel}
- English level: ${profile.englishLevel}
- Career goals: ${profile.careerGoals ?? "(not specified)"}
- Hobbies/interests: ${[...profile.hobbies, ...profile.interests].join(", ") || "(not specified)"}

Candidate's actual background (from their CV/profile — only reference what's listed here):
Experience:
${experienceLines}
Projects:
${projectLines}
Skills: ${skillLines}

Interview language: ${interview.language === "EN" ? "English" : "German (formal 'Sie')"}
Interview type: ${INTERVIEW_TYPE_DESCRIPTIONS[interview.type]}
Difficulty: ${interview.difficulty}

Conversation so far:
${historyLines || "(this is the first exchange)"}

Known claims so far:
${claimLines}

Latest question asked: "${latestQuestion}"
Latest candidate answer: "${latestAnswer}"${args.job ? jobSection(args.job) : ""}${args.company ? companySection(args.company) : ""}`;
}

export async function callOrchestrator(args: OrchestratorArgs): Promise<OrchestratorResult> {
  const result = await generateJson(SYSTEM_INSTRUCTION, buildUserPrompt(args), orchestratorSchema);

  if (!result) {
    // Deterministic fallback keeps the interview moving even without a working API key.
    return {
      claims: [],
      action: "next_bank_question",
      followUpQuestionDe: null,
      followUpQuestionEn: null,
      jobQuestionDe: null,
      jobQuestionEn: null,
      jobQuestionCategory: null,
    };
  }

  return result;
}
