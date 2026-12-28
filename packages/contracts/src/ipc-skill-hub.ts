import { INPUT_LIMITS } from "./input-limits";
import { integerInRange, isBoundedString, isIdentifier } from "./ipc-bounded-values";
import { isDynamicRecord } from "./runtime-values";

export const SKILL_HUB_LIMIT = 1_000;
export const SKILL_HUB_NAME_LIMIT = 80;
export const SKILL_HUB_DESCRIPTION_LIMIT = 1_024;
export const SKILL_HUB_INSTRUCTIONS_LIMIT = 100_000;

export interface HubSkill {
  id: string;
  slug: string;
  name: string;
  description: string;
  revision: number;
  updatedAt: string;
  automatic: boolean;
  agentIds: string[];
  uses: number;
}

export interface SkillHubSnapshot {
  skills: HubSkill[];
}

export interface HubSkillContent {
  id: string;
  revision: number;
  instructions: string;
  truncated: boolean;
  files: string[];
}

export interface SetHubSkillAutomaticInput {
  skillId: string;
  automatic: boolean;
}

export interface SaveHubSkillInput {
  skillId: string | null;
  expectedRevision: number | null;
  name: string;
  description: string;
  instructions: string;
}

const REVISION_MAXIMUM = Number.MAX_SAFE_INTEGER;
const isRevision = (value: unknown): value is number => integerInRange(value, 1, REVISION_MAXIMUM);

export function isHubSkill(value: unknown): value is HubSkill {
  return (
    isDynamicRecord(value) &&
    isIdentifier(value.id) &&
    isBoundedString(value.slug, SKILL_HUB_NAME_LIMIT) &&
    isBoundedString(value.name, SKILL_HUB_NAME_LIMIT) &&
    isBoundedString(value.description, SKILL_HUB_DESCRIPTION_LIMIT) &&
    isRevision(value.revision) &&
    isBoundedString(value.updatedAt, 80) &&
    typeof value.automatic === "boolean" &&
    Array.isArray(value.agentIds) &&
    value.agentIds.length <= INPUT_LIMITS.hostAgents &&
    value.agentIds.every(isIdentifier) &&
    integerInRange(value.uses, 0, REVISION_MAXIMUM)
  );
}

export function isSkillHubSnapshot(value: unknown): value is SkillHubSnapshot {
  return (
    isDynamicRecord(value) &&
    Array.isArray(value.skills) &&
    value.skills.length <= SKILL_HUB_LIMIT &&
    value.skills.every(isHubSkill)
  );
}

export function isHubSkillContent(value: unknown): value is HubSkillContent {
  return (
    isDynamicRecord(value) &&
    isIdentifier(value.id) &&
    isRevision(value.revision) &&
    isBoundedString(value.instructions, SKILL_HUB_INSTRUCTIONS_LIMIT) &&
    typeof value.truncated === "boolean" &&
    Array.isArray(value.files) &&
    value.files.length <= SKILL_HUB_LIMIT &&
    value.files.every((file) => isBoundedString(file, INPUT_LIMITS.path))
  );
}

export function parseReadHubSkill(value: unknown): { skillId: string } {
  if (isDynamicRecord(value) && isIdentifier(value.skillId)) return { skillId: value.skillId };
  throw new Error("Provide a valid skill.");
}

export function parseSetHubSkillAutomatic(value: unknown): SetHubSkillAutomaticInput {
  if (isDynamicRecord(value) && isIdentifier(value.skillId) && typeof value.automatic === "boolean")
    return { skillId: value.skillId, automatic: value.automatic };
  throw new Error("Provide a valid skill change.");
}

export function parseSaveHubSkill(value: unknown): SaveHubSkillInput {
  if (isDynamicRecord(value)) {
    const { skillId, expectedRevision, name, description, instructions } = value;
    if (
      isBoundedString(name, SKILL_HUB_NAME_LIMIT) &&
      name.trim().length > 0 &&
      isBoundedString(description, SKILL_HUB_DESCRIPTION_LIMIT) &&
      description.trim().length > 0 &&
      isBoundedString(instructions, SKILL_HUB_INSTRUCTIONS_LIMIT) &&
      instructions.trim().length > 0
    ) {
      if (skillId === null && expectedRevision === null)
        return { skillId, expectedRevision, name, description, instructions };
      if (isIdentifier(skillId) && isRevision(expectedRevision))
        return { skillId, expectedRevision, name, description, instructions };
    }
  }
  throw new Error("Provide a valid skill.");
}
