import { Schema } from "effect";
import { causeHelpers } from "../backend/effect-boundary";

export class SkillMarketplaceFailure extends Schema.TaggedError<SkillMarketplaceFailure>()("SkillMarketplaceFailure", {
  cause: Schema.Defect(),
}) {}

export const {
  io: skillIO,
  sync: skillSync,
  rewrap: toSkillMarketplaceFailure,
} = causeHelpers(SkillMarketplaceFailure);
