/** The shapes of everything the growth engine reads and writes. A file that does not fit is refused, never repaired by guessing. */
import {readFileSync, writeFileSync} from 'node:fs';
import {z} from 'zod';

export const BRANDS = ['infinity', 'orbit'] as const;
export type Brand = (typeof BRANDS)[number];
/** The name each brand has in the rest of this repository. */
export const PROJECT = {infinity: 'website', orbit: 'orbit'} as const;
export const brandOf = (project: string): Brand => (project === 'orbit' ? 'orbit' : 'infinity');

export const CATEGORIES = ['educational', 'problem', 'demo', 'case_study', 'testimonial', 'comparison', 'founder', 'insight', 'promotional', 'conversion'] as const;
export const HOOKS = ['problem', 'curiosity', 'contrarian', 'educational', 'demonstration', 'emotional', 'direct'] as const;
export const FUNNEL = ['awareness', 'consideration', 'decision'] as const;
export const COMPONENTS = ['relevance', 'intent', 'originality', 'value', 'share', 'brand', 'conversion'] as const;
export const HOOK_MARKS = ['clarity', 'relevance', 'curiosity', 'specificity', 'audience', 'natural', 'honest'] as const;
export const DIMENSIONS = ['category', 'audience', 'hook'] as const;
export const STAGES = ['message', 'enquiry', 'qualified', 'demo', 'customer'] as const;

const day = z.string().regex(/^\d{4}-\d\d-\d\d$/), text = z.string().trim().min(1), brand = z.enum(BRANDS);

/** opened: the page itself was read. search: only a search result was seen, so it may suggest a topic but never back a claim. */
export const findingSchema = z.object({
  id: text, topic: text, brands: z.array(brand).min(1), audience: text, kind: z.enum(['development', 'technology', 'owner_problem', 'competitor', 'social', 'question', 'buying_signal', 'local', 'discussion', 'gap']),
  says: text, source: text, url: z.url({protocol: /^https$/}), date: day, seen: z.enum(['opened', 'search']), vendor: z.boolean(),
  /** Our own thinking, kept apart from what the source says. */ hypothesis: text, angle: text, relevance: z.number().int().min(0).max(100), goodUntil: day,
});
export type Finding = z.infer<typeof findingSchema>;
export const researchSchema = z.object({watch: z.array(z.object({id: text, query: text, every: z.number().int().min(1), last: day.nullable()})), findings: z.array(findingSchema)}).refine((r) => new Set(r.findings.map((f) => f.id)).size === r.findings.length, 'two findings share an id');
export type Research = z.infer<typeof researchSchema>;

export const audienceSchema = z.object({
  id: text, name: text, brands: z.array(brand).min(1), problems: z.array(text).min(1), workflows: z.array(text).min(1), motives: z.array(text).min(1), objections: z.array(text).min(1), barriers: z.array(text).min(1), signals: z.array(text).min(1),
  solutions: z.object({infinity: z.array(text).optional(), orbit: z.array(text).optional()}), /** Findings behind it. None means it is our working guess. */ basis: z.array(text),
});
export type Audience = z.infer<typeof audienceSchema>;
export const competitorSchema = z.object({id: text, name: text, brand, offers: z.array(text), positioning: text, topics: z.array(text), formats: z.array(text), engagement: text.nullable(), url: z.url(), date: day, seen: z.enum(['opened', 'search']), gap: text});
export type Competitor = z.infer<typeof competitorSchema>;
export const competitorsSchema = z.object({competitors: z.array(competitorSchema), report: z.record(brand, z.object({discussing: z.array(text), interest: z.array(text), underserved: z.array(text), different: z.array(text)}))});

const marks = <K extends readonly [string, ...string[]]>(k: K, max: number) => z.record(z.enum(k), z.number().min(0).max(max));
export const hookSchema = z.object({type: z.enum(HOOKS), text: z.string().trim().min(6).max(70), marks: marks(HOOK_MARKS, 10).optional()});
export type Hook = z.infer<typeof hookSchema>;
export const ideaSchema = z.object({
  id: text.regex(/^[a-z][A-Za-z0-9]+$/), brand, audience: text, objective: text, topic: text, category: z.enum(CATEGORIES), service: text, format: z.enum(['reel', 'carousel']),
  hooks: z.array(hookSchema).min(5).max(8), /** Index of the one in use. */ hook: z.number().int().min(0).default(0), message: text,
  script: z.array(text).min(5).max(10), visual: text, caption: z.string().trim().min(80).max(1100), cta: text, word: z.string().regex(/^[A-Z]{3,10}$/), keywords: z.array(text).min(1).max(4), hashtags: z.array(z.string().regex(/^#[A-Za-z0-9_]{2,30}$/)).min(1).max(3),
  funnel: z.enum(FUNNEL), expected: text, research: z.array(text), /** Where real proof is kept. Only for a case study, testimonial or founder reel. */ proof: text.optional(),
  marks: marks(COMPONENTS, 100).optional(), score: z.number().optional(), campaign: text.optional(), why: text.optional(), test: text.optional(),
});
export type Idea = z.infer<typeof ideaSchema>;

const prefs = z.record(z.string(), z.number());
export const strategySchema = z.object({
  weights: z.record(z.enum(COMPONENTS), z.number().min(0).max(1)).refine((w) => Math.abs(Object.values(w).reduce((a, b) => a + b, 0) - 1) < 1e-6, 'the weights must add up to 1'),
  outcome: z.object({shares: z.number(), saves: z.number(), comments: z.number(), watched: z.number(), reach: z.number()}),
  limits: z.object({perBrand: z.number().int(), perAudience: z.number().int(), perCategory: z.number().int(), perObjective: z.number().int(), minScore: z.number(), minOriginality: z.number(), tooAlike: z.number(), minPosts: z.number().int(), minAgeDays: z.number(), /** Below this many people on the middle post, the reaction says nothing about the story. */ minReach: z.number(), step: z.number(), low: z.number(), high: z.number(), restDays: z.number(), leadsToSteer: z.number().int()}),
  locked: z.record(z.string(), text), objectives: z.record(brand, z.record(z.string(), z.object({say: text, funnel: z.enum(FUNNEL)}))),
  prefs: z.record(brand, z.object({category: prefs, audience: prefs, hook: prefs})),
});
export type Strategy = z.infer<typeof strategySchema>;
export const changeSchema = z.object({id: text, date: day, brand, dimension: z.enum(DIMENSIONS), key: text, before: z.number(), after: z.number(), by: z.enum(['engine', 'owner']), reason: text, expected: text, outcome: z.enum(['better', 'worse', 'unclear']).nullable(), learning: text.nullable(), next: text});
export type Change = z.infer<typeof changeSchema>;
export const logSchema = z.object({changes: z.array(changeSchema), proposals: z.array(z.object({date: day, brand, what: text, why: text, answer: z.enum(['waiting', 'yes', 'no'])})), decisions: z.array(z.object({date: day, brand, what: text, why: text}))});
export type Log = z.infer<typeof logSchema>;
export const keywordSchema = z.object({brand, keyword: text, intent: z.enum(['buy', 'compare', 'learn']), audience: text, local: z.boolean(), basis: text, /** Nobody here can read search volumes, so this stays empty until a real source gives one. */ volume: z.number().nullable()});
export type Keyword = z.infer<typeof keywordSchema>;

/** What each reel was about. Made before its numbers are read, so the numbers cannot bend it. */
export const tagSchema = z.object({category: text, audience: text, hook: text, text, word: text.optional()});
export type Tag = z.infer<typeof tagSchema>;
/** Kept only in the private analysis, never in this public repository. No names or numbers of people who wrote. */
export const leadSchema = z.object({date: day, brand, word: z.string().nullable(), stage: z.enum(STAGES), count: z.number().int().min(1), value: z.number().min(0).nullable()});
export type Lead = z.infer<typeof leadSchema>;
export const visitSchema = z.object({date: day, brand, profile: z.number().int().min(0).nullable(), website: z.number().int().min(0).nullable(), whatsapp: z.number().int().min(0).nullable(), nonFollowerReach: z.number().int().min(0).nullable().default(null)});
export type Visit = z.infer<typeof visitSchema>;

const at = (f: string) => new URL(f, import.meta.url).pathname;
export const load = <T>(file: string, schema: z.ZodType<T>): T => { const r = schema.safeParse(JSON.parse(readFileSync(at(file), 'utf8'))); if (!r.success) throw new Error(`${file}: ${z.prettifyError(r.error)}`); return r.data; };
export const save = (file: string, data: unknown) => writeFileSync(at(file), `${JSON.stringify(data, null, 1)}\n`);
export const files = {research: () => load('research.json', researchSchema), audiences: () => load('audiences.json', z.array(audienceSchema)), competitors: () => load('competitors.json', competitorsSchema), strategy: () => load('strategy.json', strategySchema), log: () => load('log.json', logSchema), keywords: () => load('keywords.json', z.array(keywordSchema)), tags: () => load('tags.json', z.record(z.string(), tagSchema))};
