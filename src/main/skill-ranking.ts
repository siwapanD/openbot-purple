import type { MarketplaceSkillDetail } from "@openbot/contracts/ipc";

type RankedSkill = Pick<MarketplaceSkillDetail, "name" | "slug" | "description" | "instructions">;

const NAME_WEIGHT = 4;
const DESCRIPTION_WEIGHT = 3;
const INSTRUCTIONS_WEIGHT = 1;
const INSTRUCTIONS_READ = 8_000;
const SUGGESTED_SHARE = 0.4;
const COMMON_WORDS = new Set(
  "the and for with this that when use used using user you your are was were will can all any not from into its it to of in on at by an as is be or if do does please make need want write create file files skill skills task work new my me we our one should"
    .concat(
      " การ ความ ใช้ แล้ว และ หรือ ให้ ที่ ของ เป็น มี ได้ ไม่ ไม่ได้ จะ ว่า ใน จาก กับ โดย ด้วย เมื่อ เพื่อ ต้อง ยัง ก็ แต่ ถ้า นี้ นั้น อยู่ ไป มา ทำ ช่วย หน่อย ครับ ค่ะ คะ นะ บอก เรื่อง พร้อม แบบ ตาม ทั้ง ทุก ตัว อีก เลย ก่อน หลัง ถึง ต่อ ผู้ใช้ เข้า ออก ขึ้น ลง ตั้ง ค่า เอา ขอ อยาก เปิด แจ้ง ผม ฉัน คุณ เรา มัน สั้น งาน ไฟล์ ใหม่ เลข",
    )
    .split(" "),
);
const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });

function words(text: string): Set<string> {
  const found = new Set<string>();
  for (const { segment, isWordLike } of segmenter.segment(text.normalize("NFKC").toLowerCase()))
    if (isWordLike && segment.length > 1 && !COMMON_WORDS.has(segment)) found.add(segment);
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
  return scoreSkills(skills, task).map(({ skill }) => skill);
}

export function matchingSkills<Skill extends RankedSkill>(skills: readonly Skill[], task: string): Skill[] {
  const scored = scoreSkills(skills, task);
  const best = scored[0]?.score ?? 0;
  return scored.filter(({ score }) => score > 0 && score >= best * SUGGESTED_SHARE).map(({ skill }) => skill);
}

function scoreSkills<Skill extends RankedSkill>(
  skills: readonly Skill[],
  task: string,
): { skill: Skill; score: number }[] {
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
  return skills
    .map((skill) => ({ skill, score: scores.get(skill) ?? 0 }))
    .sort((left, right) => right.score - left.score);
}
