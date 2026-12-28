import type { HubSkill, SharedNote, WorkReport, WorkReportStep } from "@openbot/contracts/ipc";
import { sharedNoteTitle } from "@openbot/contracts/shared-note-links";
import {
  ArchiveRestore,
  Button,
  Check,
  Dialog,
  FileText,
  IconButton,
  MessageSquare,
  WandSparkles,
  X,
} from "@openbot/ui";
import type { AgentProfile } from "@openbot/ui/data";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { agentOf } from "@openbot/ui/features/agents/AgentSearchSelect";
import { useText } from "@openbot/ui/text";
import type { JSX } from "@solidjs/web";
import { createUniqueId, For, Show } from "solid-js";
import { LinkedMarkdown } from "./LinkedMarkdown";
import { TaskReview } from "./TaskReview";
import { STAGE_TITLE, WORK_STAGES, type WorkItem, workPhase } from "./work-items";

export interface WorkLinks {
  notes: readonly SharedNote[];
  onOpenNote: (path: string) => void;
  skills: readonly HubSkill[];
  onOpenSkill: (skillId: string) => void;
  onOpenLink: (url: string) => void;
}

export interface WorkReportView {
  available: boolean;
  report: WorkReport | null;
  error: string | null;
}

interface WorkDetailProps {
  agents: AgentProfile[];
  report: WorkReportView;
  links: WorkLinks;
  onClose: () => void;
  onPass: (item: WorkItem) => Promise<boolean>;
  onRevise: (item: WorkItem, feedback: string) => Promise<boolean>;
  onReopen: (item: WorkItem) => Promise<boolean>;
  onOpenConversation: (item: WorkItem) => void;
}

export function WorkDetailDialog(props: WorkDetailProps & { item: WorkItem | null }) {
  return (
    <Dialog.Root
      open={props.item !== null}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay class="work-detail-overlay">
          <Dialog.Content as="section" class="work-detail">
            <Show when={props.item}>{(item) => <WorkDetail {...props} item={item()} />}</Show>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function WorkDetail(props: WorkDetailProps & { item: WorkItem }) {
  const { t } = useText();
  const titleId = createUniqueId();
  const report = () => props.report.report;
  const steps = () => report()?.steps ?? plannedSteps(props.item);
  const openConversation = () => props.onOpenConversation(props.item);
  return (
    <>
      <header class="work-detail-header">
        <Dialog.Title as="h2" id={titleId} class="work-detail-title" dir="auto">
          {props.item.title}
        </Dialog.Title>
        <IconButton label={t("common.close")} variant="secondary" class="work-detail-close" onClick={props.onClose}>
          <X />
        </IconButton>
      </header>
      <div class="work-detail-body">
        <p class="work-detail-status work-card-status" data-tone={props.item.tone}>
          {props.item.status}
        </p>
        <Show when={props.report.available}>
          <Show
            when={report()}
            fallback={
              <p class="work-detail-empty" role="status">
                {props.report.error ?? t("common.loading")}
              </p>
            }
          >
            {(shown) => (
              <section class="work-detail-result" aria-label={t("conversation.tasks.detail.result")}>
                <Show
                  when={shown().result}
                  fallback={<p class="work-detail-empty">{t("conversation.tasks.detail.noResult")}</p>}
                >
                  {(result) => (
                    <>
                      <LinkedMarkdown
                        body={result().text}
                        notes={props.links.notes}
                        agents={props.agents}
                        onOpenNote={props.links.onOpenNote}
                        onOpenLink={props.links.onOpenLink}
                        onOpenFile={openConversation}
                      />
                      <Show when={result().truncated}>
                        <p class="work-detail-empty">{t("conversation.tasks.detail.cut")}</p>
                      </Show>
                    </>
                  )}
                </Show>
              </section>
            )}
          </Show>
        </Show>
        <Show when={steps().length > 0}>
          <DetailSection title={t("conversation.tasks.detail.steps")}>
            <ol class="work-steps">
              <For each={steps()} keyed={(step) => step.id}>
                {(step) => <WorkStep step={step()} agent={agentOf(props.agents, step().agentId ?? "")} />}
              </For>
            </ol>
          </DetailSection>
        </Show>
        <UsedSkills used={report()?.skills ?? []} agents={props.agents} links={props.links} />
        <Show when={report()?.notes.length ? report() : undefined}>
          {(shown) => (
            <DetailSection title={t("conversation.tasks.detail.notes")}>
              <ul class="work-chips">
                <For each={shown().notes} keyed={(path) => path}>
                  {(path) => (
                    <li>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        class="work-chip"
                        onClick={() => props.links.onOpenNote(path())}
                      >
                        <FileText aria-hidden="true" />
                        <span dir="auto">{sharedNoteTitle(path())}</span>
                      </Button>
                    </li>
                  )}
                </For>
              </ul>
            </DetailSection>
          )}
        </Show>
      </div>
      <footer class="work-detail-footer">
        <Show when={props.item.reviewable}>
          <TaskReview
            titleId={titleId}
            onPass={() => props.onPass(props.item)}
            onRevise={(feedback) => props.onRevise(props.item, feedback)}
          />
        </Show>
        <div class="work-detail-actions">
          <Show when={props.item.stage === "closed"}>
            <Button type="button" variant="secondary" onClick={() => void props.onReopen(props.item)}>
              <ArchiveRestore aria-hidden="true" />
              {t("conversation.tasks.review.reopen")}
            </Button>
          </Show>
          <Button
            type="button"
            variant={props.item.wait ? "default" : "ghost"}
            class={props.item.wait ? "work-accent" : undefined}
            onClick={openConversation}
          >
            <MessageSquare aria-hidden="true" />
            {t("conversation.tasks.detail.conversation")}
          </Button>
        </div>
        <ol class="work-stages" aria-label={t("conversation.tasks.detail.stage")}>
          <For each={WORK_STAGES}>
            {(stage) => <li aria-current={props.item.stage === stage ? "step" : undefined}>{t(STAGE_TITLE[stage])}</li>}
          </For>
        </ol>
      </footer>
    </>
  );
}

function DetailSection(props: { title: string; children: JSX.Element }) {
  const id = createUniqueId();
  return (
    <section class="work-detail-section" aria-labelledby={id}>
      <h3 id={id}>{props.title}</h3>
      {props.children}
    </section>
  );
}

function plannedSteps(item: WorkItem): WorkReportStep[] {
  return (item.team?.parts ?? []).map((part) => ({ ...part, text: "" }));
}

function WorkStep(props: { step: WorkReportStep; agent: AgentProfile | undefined }) {
  const phase = () => workPhase(props.step.state);
  return (
    <li class="work-step" data-phase={phase()}>
      <span class="work-step-face">
        <AgentAvatar agent={props.agent} class="work-step-avatar" />
      </span>
      <div class="work-step-copy">
        <p class="work-step-who">
          <strong>{props.agent?.name ?? props.step.agentId}</strong>
          <span>{props.agent?.title}</span>
          <Show when={phase() === "done"}>
            <Check class="work-card-check" aria-hidden="true" />
          </Show>
        </p>
        <p class="work-step-title" dir="auto">
          {props.step.title}
        </p>
        <Show when={props.step.text}>
          <p class="work-step-text" dir="auto">
            {props.step.text}
          </p>
        </Show>
      </div>
    </li>
  );
}

function UsedSkills(props: { used: WorkReport["skills"]; agents: readonly AgentProfile[]; links: WorkLinks }) {
  const { t } = useText();
  const users = (agentIds: readonly string[]) => agentIds.map((id) => agentOf(props.agents, id)?.name ?? id).join(", ");
  return (
    <Show when={props.used.length > 0}>
      <DetailSection title={t("conversation.tasks.detail.skills")}>
        <ul class="work-chips">
          <For each={props.used} keyed={(skill) => skill.name}>
            {(used) => {
              const skill = () => props.links.skills.find((candidate) => candidate.slug === used().name);
              return (
                <li>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    class="work-chip"
                    title={users(used().agentIds)}
                    disabled={!skill()}
                    onClick={() => {
                      const target = skill();
                      if (target) props.links.onOpenSkill(target.id);
                    }}
                  >
                    <WandSparkles aria-hidden="true" />
                    {skill()?.name ?? used().name}
                  </Button>
                </li>
              );
            }}
          </For>
        </ul>
      </DetailSection>
    </Show>
  );
}
