import { Button, Check } from "@openbot/ui";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { useText } from "@openbot/ui/text";
import { createUniqueId, For, Show } from "solid-js";
import { TaskReview } from "./TaskReview";
import type { WorkItem, WorkPerson } from "./work-items";

const PEOPLE_SHOWN = 5;
const DONE_PEOPLE_SHOWN = 3;

export function WorkCard(props: {
  item: WorkItem;
  selected: boolean;
  onOpen: () => void;
  onPass: () => Promise<boolean>;
  onRevise: (feedback: string) => Promise<boolean>;
}) {
  const { t } = useText();
  const titleId = createUniqueId();
  const label = () =>
    t("conversation.tasks.page.row", { title: props.item.title, agent: props.item.owner, status: props.item.status });
  const title = () => (
    <span id={titleId} class="work-card-title" title={props.item.title} dir="auto">
      {props.item.title}
    </span>
  );
  return (
    <article
      class="work-card"
      data-stage={props.item.stage}
      data-selected={props.selected ? "" : undefined}
      aria-labelledby={titleId}
    >
      <Button type="button" variant="ghost" class="work-card-open" aria-label={label()} onClick={() => props.onOpen()}>
        <Show
          when={props.item.stage !== "closed"}
          fallback={
            <>
              {title()}
              <span class="work-card-faces">
                <For each={props.item.people.slice(0, DONE_PEOPLE_SHOWN)} keyed={(person) => person.agentId}>
                  {(person) => <AgentAvatar agent={person().agent} class="work-card-face" />}
                </For>
              </span>
              <Check class="work-card-check" aria-hidden="true" />
            </>
          }
        >
          <span class="work-card-copy">
            {title()}
            <span class="work-card-status" data-tone={props.item.tone}>
              {props.item.status}
            </span>
          </span>
          <LeadPicture item={props.item} />
          <PeopleProgress people={props.item.people} />
          <WorkTime at={props.item.at} />
        </Show>
      </Button>
      <Show when={props.item.reviewable}>
        <TaskReview titleId={titleId} onPass={props.onPass} onRevise={props.onRevise} />
      </Show>
    </article>
  );
}

function LeadPicture(props: { item: WorkItem }) {
  const lead = () => props.item.people.find((person) => person.agentId === props.item.leadId);
  const mood = () => {
    if (props.item.wait) return "waiting";
    const phase = lead()?.phase;
    if (phase === "working" || phase === "failed") return phase;
    return props.item.stage === "needsYou" ? "responded" : "idle";
  };
  return <AgentAvatar agent={lead()?.agent} mood={mood()} class="work-card-lead" />;
}

export function PeopleProgress(props: { people: readonly WorkPerson[] }) {
  return (
    <span class="work-people">
      <For each={props.people.slice(0, PEOPLE_SHOWN)} keyed={(person) => person.agentId}>
        {(person) => (
          <span class="work-person" data-phase={person().phase} title={person().name}>
            <AgentAvatar agent={person().agent} class="work-person-face" />
            <span class="work-person-bar" />
          </span>
        )}
      </For>
      <Show when={props.people.length > PEOPLE_SHOWN}>
        <span class="work-people-more">+{props.people.length - PEOPLE_SHOWN}</span>
      </Show>
    </span>
  );
}

function WorkTime(props: { at: string }) {
  const { format } = useText();
  const at = () => new Date(props.at);
  const shown = () =>
    at().toDateString() === new Date().toDateString()
      ? format.date(at(), { hour: "numeric", minute: "2-digit" })
      : format.date(at(), { day: "numeric", month: "short" });
  return (
    <time class="work-card-time" datetime={at().toISOString()}>
      {shown()}
    </time>
  );
}
