import type { MarketplaceSkillDetail } from "@openbot/contracts/ipc";

type RankedSkill = Pick<MarketplaceSkillDetail, "name" | "slug" | "description" | "instructions">;

const NAME_WEIGHT = 4;
const DESCRIPTION_WEIGHT = 3;
const INSTRUCTIONS_WEIGHT = 1;
const INSTRUCTIONS_READ = 8_000;
const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });

function words(text: string): Set<string> {
  const found = new Set<string>();
  for (const { segment, isWordLike } of segmenter.segment(text.normalize("NFKC").toLowerCase()))
    if (isWordLike && segment.length > 1) found.add(segment);
  return found;
}

function matches(known: ReadonlySet<string>, word: string): boolean {
  if (known.has(word)) return true;
  if (word.length < 4) return false;
  for (const candidate of known)
    if (candidate.length >= 4 && (candidate.startsWith(word) || word.startsWith(candidate))) return true;
  return false;
}

export function rankSkills<Skill extends RankedSkill>(skills: readonly Skill[], task: string): Skill[] {
  const asked = [...words(task)];
  const indexed = skills.map((skill) => ({
    skill,
    name: words(`${skill.name} ${skill.slug.replaceAll("-", " ")}`),
    description: words(skill.description),
    instructions: words(skill.instructions.slice(0, INSTRUCTIONS_READ)),
  }));
  const scores = new Map(skills.map((skill) => [skill, 0]));
  for (const word of asked) {
    const hits = indexed.flatMap(({ skill, name, description, instructions }) => {
      const weight =
        (matches(name, word) ? NAME_WEIGHT : 0) +
        (matches(description, word) ? DESCRIPTION_WEIGHT : 0) +
        (matches(instructions, word) ? INSTRUCTIONS_WEIGHT : 0);
      return weight > 0 ? [{ skill, weight }] : [];
    });
    const rarity = Math.log(1 + skills.length / Math.max(1, hits.length));
    for (const { skill, weight } of hits) scores.set(skill, (scores.get(skill) ?? 0) + weight * rarity);
  }
  return [...skills].sort((left, right) => (scores.get(right) ?? 0) - (scores.get(left) ?? 0));
}
