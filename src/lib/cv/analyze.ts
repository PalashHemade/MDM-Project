import { z } from "zod";
import { generateJson } from "@/lib/llm/gemini";

const SYSTEM_INSTRUCTION = `You are helping an international candidate prepare a professional CV (Lebenslauf) for the German job market. You are given raw text extracted from their uploaded CV file.

Extract ONLY information that is actually present in the text. Never invent experience, projects, skills, or achievements. If something is unclear or missing, leave it out rather than guessing.

Respond with ONLY a JSON object, no markdown, matching exactly this shape:
{
  "degree": string | null,
  "university": string | null,
  "experiences": [{ "company": string, "role": string, "startDate": string, "endDate": string | null, "description": string, "isInternship": boolean }],
  "projects": [{ "title": string, "description": string, "technologies": string[], "role": string | null }],
  "skills": [{ "name": string, "category": string | null, "proficiency": string | null }],
  "hobbies": string[],
  "interests": string[],
  "suggestions": [{ "section": string, "issue": string, "suggestion": string }]
}

Rules:
- "startDate"/"endDate" are ISO date strings like "2021-09-01" (use day "01" when only month/year is known in the source). "endDate" is null only if the position is explicitly current/ongoing.
- "isInternship" is true only if the text itself describes the role as an internship/Praktikum/working student position.
- "skills": one individual skill per entry, not a comma-separated blob.
- "suggestions": concrete, specific coaching feedback for improving this CV for German job applications — tone, structure, keyword usage, professionalism. Ground every suggestion in something actually present in the text; never invent a flaw that isn't there. Base feedback on standard German Lebenslauf conventions: strict reverse-chronological order, no objective/summary statement, concise bullet points starting with strong action verbs, quantified achievements where possible, consistent formal tone. "section" names the part of the CV it refers to (e.g. "Berufserfahrung", "Ausbildung", "Allgemein").`;

// Lenient on optional bits (models sometimes omit an empty array or send null
// instead of ""), strict on what the review screen actually depends on.
const str = z.string().nullish().transform((v) => v ?? "");
const strOrNull = z.string().nullish().transform((v) => v ?? null);
const strArray = z.array(z.string()).nullish().transform((v) => v ?? []);

const cvAnalysisSchema = z.object({
  degree: strOrNull,
  university: strOrNull,
  experiences: z.array(
    z.object({
      company: str,
      role: str,
      startDate: str,
      endDate: strOrNull,
      description: str,
      isInternship: z.boolean().nullish().transform((v) => v ?? false),
    }),
  ),
  projects: z
    .array(z.object({ title: str, description: str, technologies: strArray, role: strOrNull }))
    .nullish()
    .transform((v) => v ?? []),
  skills: z
    .array(z.object({ name: str, category: strOrNull, proficiency: strOrNull }))
    .nullish()
    .transform((v) => v ?? []),
  hobbies: strArray,
  interests: strArray,
  suggestions: z.array(z.object({ section: str, issue: str, suggestion: str })),
});

export type CvAnalysisResult = z.infer<typeof cvAnalysisSchema>;

export async function analyzeCv(cvText: string): Promise<CvAnalysisResult | null> {
  return generateJson(SYSTEM_INSTRUCTION, cvText.slice(0, 20000), cvAnalysisSchema);
}
