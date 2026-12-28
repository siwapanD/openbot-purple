import {
  type HubSkill,
  type HubSkillContent,
  SKILL_HUB_DESCRIPTION_LIMIT,
  SKILL_HUB_INSTRUCTIONS_LIMIT,
  SKILL_HUB_NAME_LIMIT,
  type SkillHubSnapshot,
} from "@openbot/contracts/ipc";
import { ArrowLeft, Button, IconButton, Input, Pencil, Plus, SwitchField, Textarea, WandSparkles } from "@openbot/ui";
import type { AgentProfile } from "@openbot/ui/data";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { useText } from "@openbot/ui/text";
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js";
import { LinkedMarkdown } from "./LinkedMarkdown";
import type { WorkLinks } from "./WorkDetailDialog";

const FACES_SHOWN = 8;

export interface HubSkillDraft {
  skillId: string | null;
  expectedRevision: number | null;
  name: string;
  description: string;
  instructions: string;
  saving: boolean;
  error: string | null;
}

export type HubSkillDraftChange = Partial<Pick<HubSkillDraft, "name" | "description" | "instructions">>;

export interface HubSkillEditing {
  draft: HubSkillDraft | null;
  onCreate: () => void;
  onEdit: () => void;
  onChange: (change: HubSkillDraftChange) => void;
  onCancel: () => void;
  onSave: () => void;
}

export interface SkillHubProps {
  snapshot: SkillHubSnapshot | null;
  error: string | null;
  selectedId: string | null;
  content: HubSkillContent | null;
  contentError: string | null;
  agents: AgentProfile[];
  links: Pick<WorkLinks, "notes" | "onOpenNote" | "onOpenLink">;
  editing: HubSkillEditing;
  onSelect: (skillId: string | null) => void;
  onAutomaticChange: (skill: HubSkill, automatic: boolean) => void;
}

export function SkillHub(props: SkillHubProps) {
  const { t } = useText();
  const [query, setQuery] = createSignal("");
  const skills = () => props.snapshot?.skills ?? [];
  const shown = createMemo(() => {
    const words = query().trim().normalize("NFC").toLowerCase().split(/\s+/u);
    return skills().filter((skill) => {
      const text = `${skill.name} ${skill.description}`.normalize("NFC").toLowerCase();
      return words.every((word) => text.includes(word));
    });
  });
  const reading = () => props.selectedId !== null || props.editing.draft !== null;
  return (
    <Show
      when={props.snapshot}
      fallback={
        <p class="shared-notes-status" role="status">
          {props.error ?? t("common.loading")}
        </p>
      }
    >
      <Show
        when={skills().length > 0 || props.editing.draft}
        fallback={
          <div class="shared-notes-empty">
            <WandSparkles aria-hidden="true" />
            <h3>{t("conversation.skillHub.empty.title")}</h3>
            <p>{t("conversation.skillHub.empty.text")}</p>
            <NewSkillButton onCreate={props.editing.onCreate} />
          </div>
        }
      >
        <div class="shared-notes-bar">
          <Input
            type="search"
            value={query()}
            placeholder={t("conversation.skillHub.search")}
            aria-label={t("conversation.skillHub.search")}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
          <NewSkillButton onCreate={props.editing.onCreate} />
        </div>
        <div class="shared-notes" data-reading={reading() ? "" : undefined}>
          <section class="shared-notes-list" aria-label={t("conversation.skillHub.title")}>
            <Show when={props.error}>
              <p class="shared-notes-status" role="alert">
                {props.error}
              </p>
            </Show>
            <Show
              when={shown().length > 0}
              fallback={
                <p class="shared-notes-status" role="status">
                  {t("conversation.skillHub.noMatch")}
                </p>
              }
            >
              <ul>
                <For each={shown()} keyed={(skill) => skill.id}>
                  {(skill) => (
                    <li>
                      <SkillRow
                        skill={skill()}
                        selected={props.selectedId === skill().id && props.editing.draft?.skillId !== null}
                        onOpen={() => props.onSelect(skill().id)}
                      />
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </section>
          <Show when={props.editing.draft} fallback={<SkillReader {...props} />}>
            {(draft) => <SkillEditor draft={draft()} editing={props.editing} />}
          </Show>
        </div>
      </Show>
    </Show>
  );
}

function NewSkillButton(props: { onCreate: () => void }) {
  const { t } = useText();
  return (
    <Button type="button" class="work-accent" onClick={() => props.onCreate()}>
      <Plus aria-hidden="true" />
      {t("conversation.skillHub.new")}
    </Button>
  );
}

function SkillRow(props: { skill: HubSkill; selected: boolean; onOpen: () => void }) {
  const { t } = useText();
  return (
    <Button
      type="button"
      variant="ghost"
      class="shared-notes-row"
      aria-current={props.selected ? "true" : undefined}
      onClick={() => props.onOpen()}
    >
      <span class="shared-notes-row-title" dir="auto">
        {props.skill.name}
      </span>
      <span class="skill-hub-row-description" dir="auto">
        {props.skill.description}
      </span>
      <span class="shared-notes-row-meta">
        <span>{t("conversation.skillHub.uses", { count: props.skill.uses })}</span>
        <Show when={!props.skill.automatic}>
          <span class="skill-hub-off">{t("conversation.skillHub.off")}</span>
        </Show>
      </span>
    </Button>
  );
}

function SkillReader(props: SkillHubProps) {
  const { t } = useText();
  const titleId = createUniqueId();
  const skill = () => props.snapshot?.skills.find((candidate) => candidate.id === props.selectedId);
  const content = () => (props.content?.id === props.selectedId ? props.content : null);
  return (
    <Show
      when={skill()}
      fallback={<p class="shared-notes-reader shared-notes-status">{t("conversation.skillHub.choose")}</p>}
    >
      {(shown) => (
        <article class="shared-notes-reader" aria-labelledby={titleId}>
          <header class="shared-notes-reader-header">
            <IconButton
              class="shared-notes-back"
              variant="ghost"
              label={t("common.back")}
              onClick={() => props.onSelect(null)}
            >
              <ArrowLeft />
            </IconButton>
            <h3 id={titleId} dir="auto">
              {shown().name}
            </h3>
            <Show when={content()?.truncated === false}>
              <Button type="button" variant="ghost" size="sm" onClick={() => props.editing.onEdit()}>
                <Pencil aria-hidden="true" />
                {t("common.edit")}
              </Button>
            </Show>
          </header>
          <p class="skill-hub-description" dir="auto">
            {shown().description}
          </p>
          <SwitchField
            class="skill-hub-switch"
            label={t("conversation.skillHub.automatic")}
            checked={shown().automatic}
            onChange={(automatic) => props.onAutomaticChange(shown(), automatic)}
          />
          <SkillHolders agentIds={shown().agentIds} agents={props.agents} />
          <Show
            when={content()}
            fallback={
              <p class="shared-notes-status" role="status">
                {props.contentError ?? t("common.loading")}
              </p>
            }
          >
            {(text) => (
              <>
                <LinkedMarkdown
                  body={text().instructions}
                  notes={props.links.notes}
                  agents={props.agents}
                  onOpenNote={props.links.onOpenNote}
                  onOpenLink={props.links.onOpenLink}
                />
                <Show when={text().truncated}>
                  <p class="shared-notes-status">{t("conversation.skillHub.cut")}</p>
                </Show>
                <Show when={text().files.length > 1}>
                  <section class="shared-notes-backlinks" aria-label={t("conversation.skillHub.files")}>
                    <h4>{t("conversation.skillHub.files")}</h4>
                    <ul class="skill-hub-files">
                      <For each={text().files}>{(file) => <li>{file}</li>}</For>
                    </ul>
                  </section>
                </Show>
              </>
            )}
          </Show>
        </article>
      )}
    </Show>
  );
}

function SkillHolders(props: { agentIds: readonly string[]; agents: readonly AgentProfile[] }) {
  const { t } = useText();
  const holders = () => props.agents.filter((agent) => props.agentIds.includes(agent.id));
  return (
    <Show when={holders().length > 0}>
      <p class="skill-hub-holders">
        <span>{t("conversation.skillHub.agents")}</span>
        <For each={holders().slice(0, FACES_SHOWN)} keyed={(agent) => agent.id}>
          {(agent) => (
            <span class="skill-hub-holder">
              <AgentAvatar agent={agent()} class="tasks-page-avatar" />
              {agent().name}
            </span>
          )}
        </For>
        <Show when={holders().length > FACES_SHOWN}>
          <span>+{holders().length - FACES_SHOWN}</span>
        </Show>
      </p>
    </Show>
  );
}

function SkillEditor(props: { draft: HubSkillDraft; editing: HubSkillEditing }) {
  const { t } = useText();
  const errorId = createUniqueId();
  const complete = () =>
    [props.draft.name, props.draft.description, props.draft.instructions].every((text) => text.trim() !== "");
  const save = () => {
    if (complete() && !props.draft.saving) props.editing.onSave();
  };
  return (
    <form
      class="shared-notes-reader shared-notes-editor"
      aria-label={props.draft.skillId === null ? t("conversation.skillHub.new") : props.draft.name}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      onKeyDown={(event) => {
        if (event.isComposing || !(event.metaKey || event.ctrlKey)) return;
        if (event.key !== "s" && event.key !== "Enter") return;
        event.preventDefault();
        save();
      }}
    >
      <Input
        autofocus={props.draft.skillId === null}
        value={props.draft.name}
        placeholder={t("conversation.skillHub.name")}
        aria-label={t("conversation.skillHub.name")}
        dir="auto"
        maxlength={SKILL_HUB_NAME_LIMIT}
        disabled={props.draft.saving}
        onValueChange={(name) => props.editing.onChange({ name })}
      />
      <Textarea
        rows={2}
        value={props.draft.description}
        placeholder={t("conversation.skillHub.description")}
        aria-label={t("conversation.skillHub.description")}
        dir="auto"
        maxlength={SKILL_HUB_DESCRIPTION_LIMIT}
        disabled={props.draft.saving}
        onValueChange={(description) => props.editing.onChange({ description })}
      />
      <Textarea
        class="shared-notes-editor-body"
        value={props.draft.instructions}
        placeholder={t("conversation.skillHub.instructions")}
        aria-label={t("conversation.skillHub.instructions")}
        aria-describedby={props.draft.error ? errorId : undefined}
        dir="auto"
        maxlength={SKILL_HUB_INSTRUCTIONS_LIMIT}
        disabled={props.draft.saving}
        onValueChange={(instructions) => props.editing.onChange({ instructions })}
      />
      <Show when={props.draft.error}>
        <p id={errorId} class="shared-notes-status shared-notes-error" role="alert">
          {props.draft.error}
        </p>
      </Show>
      <div class="shared-notes-editor-actions">
        <Button type="submit" class="work-accent" disabled={props.draft.saving || !complete()}>
          {props.draft.saving ? t("common.saving") : t("common.save")}
        </Button>
        <Button type="button" variant="ghost" disabled={props.draft.saving} onClick={() => props.editing.onCancel()}>
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
