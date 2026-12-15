// Generated from rag_sunil_extracted.txt — Sunil Khatri RAG Knowledge Base
export const SUNIL_RAG_DOSSIER = "__DOSSIER_PLACEHOLDER__";

interface KnowledgeSection {
  title: string;
  body: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "what", "which", "how",
  "about", "tell", "explain", "does", "did", "sunil", "khatri", "his", "are",
  "was", "were", "has", "have", "into", "over", "your", "can", "you",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9_+.-]+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function splitSections(dossier: string): KnowledgeSection[] {
  const rawBlocks = dossier.split(
    /\n(?==== Page \d+ ===|SECTION \d+:|\d+\.\d+\s+[A-Z]|VanadiumVortex —|MotorCyclePro —|STP-AI —|STP Receipt System —|PROFESSIONAL EXPERIENCE|TECHNICAL SKILLS MATRIX|EDUCATION|ENGINEERING MINDSET)/
  );
  return rawBlocks
    .map((block) => block.trim())
    .filter((block) => block.length > 40)
    .map((block) => {
      const firstLine = block.split("\n")[0] || "Portfolio Section";
      return { title: firstLine.slice(0, 90), body: block };
    });
}

const SECTIONS = splitSections(SUNIL_RAG_DOSSIER);

/**
 * Retrieves the highest-relevance portfolio and technical sections for a query
 * using lexical term weighting and exact identifier matching.
 */
export function retrieveTopSections(query: string, limit = 4): string {
  const terms = tokenize(query);
  if (terms.length === 0) {
    return SECTIONS.slice(0, 2)
      .map((section) => section.body)
      .join("\n\n---\n\n");
  }

  const scored = SECTIONS.map((section) => {
    const haystack = section.body.toLowerCase();
    const titleLower = section.title.toLowerCase();
    let score = 0;

    for (const term of terms) {
      if (titleLower.includes(term)) score += 4;
      let idx = haystack.indexOf(term);
      let hits = 0;
      while (idx !== -1 && hits < 8) {
        hits += 1;
        idx = haystack.indexOf(term, idx + term.length);
      }
      score += hits * (term.length >= 5 ? 2 : 1);
    }

    return { section, score };
  });

  const matched = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .filter((item) => item.score > 0)
    .map((item) => item.section.body);

  return (matched.length > 0 ? matched : SECTIONS.slice(0, 2).map((s) => s.body)).join("\n\n---\n\n");
}
