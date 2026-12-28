import type {
  HubSkill,
  HubSkillContent,
  SaveHubSkillInput,
  SetHubSkillAutomaticInput,
  SkillHubSnapshot,
} from "@openbot/contracts/ipc";
import type { AppTextKey } from "@openbot/i18n";
import type { HubSkillDraft, HubSkillDraftChange } from "@openbot/ui/features/tasks/SkillHub";
import { currentText } from "@openbot/ui/text";
import { createEffect, createSignal, onCleanup } from "solid-js";
import { actionToast } from "../../action-toast";

export interface SkillHubSource {
  available: () => boolean;
  list: (serverId: string) => Promise<SkillHubSnapshot>;
  read: (skillId: string, serverId: string) => Promise<HubSkillContent>;
  setAutomatic: (input: SetHubSkillAutomaticInput, serverId: string) => Promise<void>;
  save: (input: SaveHubSkillInput, serverId: string) => Promise<HubSkill>;
}

const failureText = (failure: unknown, fallback: AppTextKey) => {
  const { t, errorMessage } = currentText();
  return errorMessage(failure, t(fallback));
};

export function createSkillHub(deps: {
  source: () => SkillHubSource | undefined;
  serverId: () => string;
  needed: () => boolean;
}) {
  const [snapshot, setSnapshot] = createSignal<SkillHubSnapshot | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [selectedId, setSelectedId] = createSignal<string | null>(null);
  const [content, setContent] = createSignal<HubSkillContent | null>(null);
  const [contentError, setContentError] = createSignal<string | null>(null);
  const [draft, setDraft] = createSignal<HubSkillDraft | null>(null);
  let listRequest = 0;
  let readRequest = 0;

  const available = () => deps.source()?.available() === true;
  const active = () => (available() && deps.needed() ? deps.source() : undefined);

  async function load(source: SkillHubSource, serverId: string): Promise<void> {
    const request = ++listRequest;
    try {
      const next = await source.list(serverId);
      if (request !== listRequest) return;
      setSnapshot(next);
      setError(null);
    } catch (failure) {
      if (request === listRequest) setError(failureText(failure, "conversation.skillHub.error.list"));
    }
  }

  async function read(source: SkillHubSource, skillId: string, serverId: string): Promise<void> {
    const request = ++readRequest;
    try {
      const next = await source.read(skillId, serverId);
      if (request !== readRequest) return;
      setContent(next);
      setContentError(null);
    } catch (failure) {
      if (request !== readRequest) return;
      setContent(null);
      setContentError(failureText(failure, "conversation.skillHub.error.read"));
    }
  }

  function stop(): void {
    listRequest++;
    readRequest++;
  }

  createEffect(deps.serverId, () => {
    stop();
    setSnapshot(null);
    setError(null);
    setSelectedId(null);
    setContent(null);
    setContentError(null);
    setDraft(null);
  });

  createEffect(
    () => ({ source: active(), serverId: deps.serverId() }),
    ({ source, serverId }) => {
      if (source) void load(source, serverId);
    },
  );

  createEffect(
    () => ({ source: active(), skillId: selectedId(), serverId: deps.serverId(), listed: snapshot() }),
    ({ source, skillId, serverId }) => {
      if (source && skillId) void read(source, skillId, serverId);
    },
  );

  onCleanup(stop);

  function edit(): void {
    const text = content();
    const skill = snapshot()?.skills.find((candidate) => candidate.id === selectedId());
    if (!skill || !text || text.truncated || text.id !== skill.id) return;
    setDraft({
      skillId: skill.id,
      expectedRevision: text.revision,
      name: skill.name,
      description: skill.description,
      instructions: text.instructions,
      saving: false,
      error: null,
    });
  }

  async function save(): Promise<void> {
    const source = deps.source();
    const serverId = deps.serverId();
    const current = draft();
    if (!source || !current || current.saving) return;
    const { skillId, expectedRevision, name, description, instructions } = current;
    setDraft({ ...current, saving: true, error: null });
    const here = () => deps.serverId() === serverId && draft()?.saving === true;
    try {
      const saved = await source.save({ skillId, expectedRevision, name, description, instructions }, serverId);
      if (!here()) return;
      setDraft(null);
      setSelectedId(saved.id);
      await load(source, serverId);
    } catch (failure) {
      if (here())
        setDraft({ ...current, saving: false, error: failureText(failure, "conversation.skillHub.error.save") });
    }
  }

  function showAutomatic(skillId: string, automatic: boolean): void {
    setSnapshot((current) =>
      current
        ? { skills: current.skills.map((skill) => (skill.id === skillId ? { ...skill, automatic } : skill)) }
        : current,
    );
  }

  async function setAutomatic(skill: HubSkill, automatic: boolean): Promise<void> {
    const source = deps.source();
    const serverId = deps.serverId();
    if (!source) return;
    listRequest++;
    showAutomatic(skill.id, automatic);
    try {
      await source.setAutomatic({ skillId: skill.id, automatic }, serverId);
    } catch (failure) {
      if (deps.serverId() !== serverId) return;
      showAutomatic(skill.id, !automatic);
      actionToast.error(failureText(failure, "conversation.skillHub.error.save"));
    }
  }

  return {
    available,
    snapshot,
    error,
    selectedId,
    content,
    contentError,
    select: (skillId: string | null) => {
      setDraft(null);
      setContentError(null);
      setSelectedId(skillId);
    },
    setAutomatic: (skill: HubSkill, automatic: boolean) => void setAutomatic(skill, automatic),
    editing: () => ({
      draft: draft(),
      onCreate: () =>
        setDraft({
          skillId: null,
          expectedRevision: null,
          name: "",
          description: "",
          instructions: "",
          saving: false,
          error: null,
        }),
      onEdit: edit,
      onChange: (change: HubSkillDraftChange) =>
        setDraft((current) => (current ? { ...current, ...change, error: null } : current)),
      onCancel: () => setDraft(null),
      onSave: () => void save(),
    }),
  };
}
