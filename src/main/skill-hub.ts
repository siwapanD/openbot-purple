import { join } from "node:path";
import {
  type HubSkill,
  type HubSkillContent,
  type MarketplaceSkillDetail,
  type SaveHubSkillInput,
  type SetHubSkillAutomaticInput,
  SKILL_HUB_INSTRUCTIONS_LIMIT,
  SKILL_HUB_LIMIT,
  type SkillHubSnapshot,
} from "@openbot/contracts/ipc";
import { isString } from "@openbot/contracts/runtime-values";
import { sourceText } from "@openbot/i18n/source";
import { Effect, Semaphore } from "effect";
import type { FoundSkill, FoundSkills, UsedSkill } from "../backend/agent/skill-tools";
import { writeJsonFileAtomically } from "../backend/atomic-json-file";
import { readVersionedJsonFile, type VersionedJsonFormat } from "../backend/versioned-json-store";
import { newSkillBundle, revisedSkillBundle } from "./local-skill-learner";
import type { LocalSkillLibrary } from "./local-skill-library";
import { type SkillMarketplaceFailure, skillSync, toSkillMarketplaceFailure } from "./skill-marketplace-effects";
import type { SkillMarketplaceService } from "./skill-marketplace-service";
import { matchingSkills, rankSkills } from "./skill-ranking";

const HUB_FILE = "openbot-skill-hub-v1.json";
const FOUND_LIMIT = 12;
const SUGGESTED_LIMIT = 4;

interface StoredHub {
  offSkillIds: string[];
}

const HUB_FORMAT: VersionedJsonFormat<StoredHub> = {
  current: 1,
  releases: {
    1: (file) => {
      if (!Array.isArray(file.offSkillIds) || !file.offSkillIds.every(isString))
        throw new Error("Invalid skill hub file.");
      return { offSkillIds: file.offSkillIds };
    },
  },
};

type HubSkills = Pick<
  SkillMarketplaceService,
  "requireLocalLibrary" | "listLibrary" | "listInstalled" | "installLocal"
>;

export class SkillHub {
  readonly #skills: HubSkills;
  readonly #writes = Semaphore.makeUnsafe(1);

  constructor(skills: HubSkills) {
    this.#skills = skills;
  }

  readonly list = Effect.fn("SkillHub.list")(function* (
    this: SkillHub,
    loads: ReadonlyMap<string, number>,
  ): Effect.fn.Return<SkillHubSnapshot, SkillMarketplaceFailure> {
    const library = yield* this.#library();
    const details = yield* library.list().pipe(toSkillMarketplaceFailure);
    const holders = new Map((yield* this.#skills.listLibrary()).map((skill) => [skill.id, skill.agentIds]));
    const { off } = yield* this.#stored(library);
    return {
      skills: details
        .slice(0, SKILL_HUB_LIMIT)
        .map((detail) => hubSkill(detail, !off.has(detail.id), holders.get(detail.id) ?? [], loads)),
    };
  }).bind(this);

  readonly read = Effect.fn("SkillHub.read")(function* (
    this: SkillHub,
    skillId: string,
  ): Effect.fn.Return<HubSkillContent, SkillMarketplaceFailure> {
    const library = yield* this.#library();
    const detail = yield* library.get(skillId).pipe(toSkillMarketplaceFailure);
    return {
      id: detail.id,
      revision: detail.version,
      instructions: detail.instructions.slice(0, SKILL_HUB_INSTRUCTIONS_LIMIT),
      truncated: detail.instructions.length > SKILL_HUB_INSTRUCTIONS_LIMIT,
      files: detail.files,
    };
  }).bind(this);

  readonly save = Effect.fn("SkillHub.save")(function* (
    this: SkillHub,
    input: SaveHubSkillInput,
    loads: ReadonlyMap<string, number>,
  ): Effect.fn.Return<HubSkill, SkillMarketplaceFailure> {
    const library = yield* this.#library();
    const { skillId, expectedRevision, instructions } = input;
    const name = input.name.trim();
    const description = input.description.trim();
    const saved = yield* (
      skillId === null || expectedRevision === null
        ? newSkillBundle({ name, description, instructions }).pipe(
            Effect.flatMap((bundle) => library.createFromBundle(bundle)),
          )
        : revisedSkillBundle(library, { skillId, expectedRevision, name, description, instructions }).pipe(
            Effect.flatMap((bundle) => library.reviseFromBundle(skillId, expectedRevision, bundle)),
          )
    ).pipe(toSkillMarketplaceFailure);
    const holders = (yield* this.#skills.listLibrary()).find((skill) => skill.id === saved.id);
    const { off } = yield* this.#stored(library);
    return hubSkill(saved, !off.has(saved.id), holders?.agentIds ?? [], loads);
  }).bind(this);

  setAutomatic(input: SetHubSkillAutomaticInput): Effect.Effect<void, SkillMarketplaceFailure> {
    return this.#writes.withPermit(
      Effect.uninterruptible(
        Effect.gen({ self: this }, function* () {
          const library = yield* this.#library();
          const known = new Set((yield* library.list().pipe(toSkillMarketplaceFailure)).map((skill) => skill.id));
          if (!known.has(input.skillId))
            return yield* skillSync(() => {
              throw new Error(sourceText("error.skill.localNotFound"));
            });
          const { off, writePath } = yield* this.#stored(library);
          if (input.automatic) off.delete(input.skillId);
          else off.add(input.skillId);
          yield* writeJsonFileAtomically(
            writePath,
            { version: HUB_FORMAT.current, offSkillIds: [...off].filter((id) => known.has(id)) },
            { createDirectory: true },
          ).pipe(toSkillMarketplaceFailure);
        }),
      ),
    );
  }

  readonly find = Effect.fn("SkillHub.find")(function* (
    this: SkillHub,
    task: string,
  ): Effect.fn.Return<FoundSkills, SkillMarketplaceFailure> {
    const library = yield* this.#library();
    const { off } = yield* this.#stored(library);
    const offered = (yield* library.list().pipe(toSkillMarketplaceFailure)).filter((skill) => !off.has(skill.id));
    return {
      total: offered.length,
      skills: rankSkills(offered, task).slice(0, FOUND_LIMIT).map(foundSkill),
    };
  }).bind(this);

  readonly suggest = Effect.fn("SkillHub.suggest")(function* (
    this: SkillHub,
    agentId: string,
    task: string,
  ): Effect.fn.Return<FoundSkill[], SkillMarketplaceFailure> {
    const library = yield* this.#library();
    const { off } = yield* this.#stored(library);
    for (const skill of yield* this.#skills.listInstalled(agentId)) if (!skill.enabled) off.add(skill.skillId);
    const offered = (yield* library.list().pipe(toSkillMarketplaceFailure)).filter((skill) => !off.has(skill.id));
    return matchingSkills(offered, task).slice(0, SUGGESTED_LIMIT).map(foundSkill);
  }).bind(this);

  readonly use = Effect.fn("SkillHub.use")(function* (
    this: SkillHub,
    agentId: string,
    skillId: string,
  ): Effect.fn.Return<UsedSkill, SkillMarketplaceFailure> {
    const library = yield* this.#library();
    const { off } = yield* this.#stored(library);
    const detail = yield* library.get(skillId).pipe(toSkillMarketplaceFailure);
    if (off.has(skillId)) return yield* refused(`The user turned off ${detail.name} for agents. Do not use it.`);
    const installed = (yield* this.#skills.listInstalled(agentId)).find((skill) => skill.skillId === skillId);
    if (installed?.enabled === false)
      return yield* refused(`The user turned off ${detail.name} for you. Do not use it.`);
    const current = installed?.installedVersion === detail.version;
    if (!current) yield* this.#skills.installLocal({ agentId, skillId, revision: detail.version }, "automatic");
    return {
      skillId,
      slug: detail.slug,
      name: detail.name,
      revision: detail.version,
      added: !installed,
      folder: `.agents/skills/${detail.slug}`,
      files: detail.files,
      instructions: detail.instructions,
    };
  }).bind(this);

  #library(): Effect.Effect<LocalSkillLibrary, SkillMarketplaceFailure> {
    return skillSync(() => this.#skills.requireLocalLibrary());
  }

  #stored(library: LocalSkillLibrary): Effect.Effect<{ off: Set<string>; writePath: string }> {
    return readVersionedJsonFile(join(library.root, HUB_FILE), HUB_FORMAT).pipe(
      Effect.map(({ value, writePath }) => ({ off: new Set(value?.offSkillIds ?? []), writePath })),
    );
  }
}

const refused = (message: string) =>
  skillSync<never>(() => {
    throw new Error(message);
  });

const foundSkill = ({ id, name, description, version }: MarketplaceSkillDetail): FoundSkill => ({
  skillId: id,
  name,
  description,
  revision: version,
});

function hubSkill(
  detail: MarketplaceSkillDetail,
  automatic: boolean,
  agentIds: string[],
  loads: ReadonlyMap<string, number>,
): HubSkill {
  return {
    id: detail.id,
    slug: detail.slug,
    name: detail.name,
    description: detail.description,
    revision: detail.version,
    updatedAt: detail.updatedAt,
    automatic,
    agentIds,
    uses: loads.get(detail.slug) ?? 0,
  };
}
