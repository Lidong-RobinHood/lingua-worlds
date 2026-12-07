// ADR-0058 (Proposed) Library corner: the pack capability `corner` (LANGUAGE_PACK_SPEC §3.17e) and the learner's own
// AI-written articles (DATA_MODEL §3.2 `cornerArticles`). Types only; no language knowledge. Everything here is
// reading and watching practice: nothing feeds FSRS, ratings or mastery (ALGORITHMS §8, golden rule 6).

/** Same shapes as the pack port's `StoryText` / `StoryLine` (kept structural: the port imports this module). */
type StoryText = { text: string; gloss: Record<string, string>; audio?: { clipHash: string; durMs: number } };
type StoryLine = StoryText & { id: string; speaker?: string };

export const CORNER_MEDIA_KINDS = ['youtube', 'film', 'series', 'anime'] as const;
export type CornerMediaKind = (typeof CORNER_MEDIA_KINDS)[number];
/** What a media card's link opens (ADR-0058 decision 1, owner 7 Dec 2026): the official trailer on the official
 * YouTube channel, the work's official page, the target-language Wikipedia page as a fallback, or a YouTube channel. */
export const CORNER_LINK_KINDS = ['trailer', 'official', 'wikipedia', 'channel'] as const;
export type CornerLinkKind = (typeof CORNER_LINK_KINDS)[number];
/** Corner tabs in display order; a tab the pack (and the learner's own articles) do not fill is hidden. Films and
 * series share one tab. */
export const CORNER_TABS = ['news', 'youtube', 'film', 'anime'] as const;
export type CornerTab = (typeof CORNER_TABS)[number];

/** A key word or expression of an article with a short note per support language. */
export interface CornerNote {
  /** target-language form as it appears in the text. */
  tl: string;
  note: Record<string, string>;
}

/** An open comprehension question: read, think or say an answer, then compare with a possible answer. Never graded,
 * never stored (no multiple choice: honest-mastery rule). */
export interface CornerQuestion {
  id: string;
  prompt: StoryText;
  answer: StoryText;
}

/** One timeless easy-news-style article written by us (no publisher text), shipped with the pack. */
export interface CornerArticle {
  /** `<lang>.corner.a.<slug>`; sentence ids `<id>.pN.sNN`. */
  id: string;
  /** Level label of the pack's framework (e.g. "A2", "N4–N3"). */
  level: string;
  /** Evergreen topic key (culture, places, everyday, seasons, food, transport, technology …). */
  topic: string;
  title: StoryText;
  /** Paragraphs of sentences; each sentence carries its own gloss and, when rendered, its clip. */
  paragraphs: StoryLine[][];
  notes: CornerNote[];
  questions: CornerQuestion[];
  provenance: 'ai-drafted';
  factCheck: 'not-rechecked' | 'checked';
  review: 'unreviewed' | 'approved';
}

export interface CornerPhrase {
  /** our own sentence on the card's theme (never a quote from the work). */
  text: string;
  gloss: Record<string, string>;
}

/** A curated pointer to a learner channel, film, series or anime: named and described in our own words, with one link
 * that opens in the browser only on a tap. No images, no embeds, no prefetch. */
export interface CornerMediaCard {
  /** `<lang>.corner.m.<slug>` */
  id: string;
  kind: CornerMediaKind;
  /** Original title; `romanised` / `translated` where useful. */
  title: { original: string; romanised?: string; translated?: Record<string, string> };
  /** channel, studio or director as commonly credited (names only — no words in any language; absent when no
   * producer could be confirmed). `creatorEtAl`: more people than named ("… and others" in the app language). */
  creator?: string;
  creatorEtAl?: true;
  /** Level range label of the pack's framework (e.g. "A2–B1"). */
  level: string;
  description: Record<string, string>;
  why: Record<string, string>;
  phrases: CornerPhrase[];
  /** https only; official trailer, official page, official channel or (fallback) the work's Wikipedia page; no
   * tracking or affiliate parameters. */
  url: string;
  /** what `url` opens; the button says "Watch the trailer" / "Official site" / "Read more" (plain "Open" without). */
  linkKind?: CornerLinkKind;
  /** YYYY-MM-DD the link was last verified. */
  checked: string;
  /** ADR-0053 media-corner tip (pack `themes.media`) this card extends with a link and phrases. */
  tipId?: string;
  factCheck: 'not-rechecked' | 'checked';
  review: 'unreviewed' | 'approved';
}

export interface PackCorner {
  articles: CornerArticle[];
  media: CornerMediaCard[];
}

/** DATA_MODEL §3.2 `cornerArticles` (lang DB v4): an article the learner's own AI wrote on a tap. Device only (and in
 * the learner's backup file); the learner can delete it. */
export interface CornerArticleRow {
  id: string;
  profileId: string;
  ts: number;
  dayKey: string;
  /** level label sent in the request. */
  level: string;
  /** the topic the learner typed, if any (it was sent to the provider). */
  topic?: string;
  title: { text: string; gloss: Record<string, string> };
  /** sentences per paragraph, each with a gloss in the support language of the request. */
  paragraphs: { text: string; gloss: Record<string, string> }[][];
  notes: CornerNote[];
  questions: { prompt: string; answer: string }[];
  supportLang: string;
  providerId: string;
  promptId: string;
}
