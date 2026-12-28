import type { ChannelSummary } from "@openbot/contracts/ipc";
import { Button, Typography } from "heroui-native";
import { Pressable, View } from "react-native";
import { ThreadAgentAvatar } from "@/features/servers/components/thread-agent-avatar";
import { agentTaskStatus } from "@/features/servers/model/agent-task-text";
import { type BoardStage, type BoardWork, TEAM_STATE } from "@/features/servers/model/board-items";
import type { MobileAgent } from "@/features/workspace/model/workspace-types";
import { formatUpdatedAt } from "@/shared/lib/format-updated-at";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import { typeScale } from "@/shared/lib/type-scale";

const AVATAR = 26;
const AVATARS_SHOWN = 5;

export type BoardAction = "pass" | "revise" | "reopen";

export function BoardCard({
  work,
  stage,
  agentById,
  team,
  busy,
  onOpen,
  onAction,
}: {
  work: BoardWork;
  stage: BoardStage;
  agentById: ReadonlyMap<string, MobileAgent>;
  team: ChannelSummary | undefined;
  busy: boolean;
  onOpen: () => void;
  onAction: (action: BoardAction) => void;
}) {
  const { t, format } = useText();
  const status = useBoardStatus(work);
  const agentIds = work.kind === "agent" ? [work.task.agentId] : work.task.agentIds;
  const people = agentIds.flatMap((id) => agentById.get(id) ?? []);
  const owner = work.kind === "team" ? team?.name : people[0]?.name;
  const at = work.kind === "agent" ? (work.task.closedAt ?? work.task.updatedAt) : work.task.updatedAt;
  const failed = work.kind === "agent" ? work.task.outcome === "failed" : work.task.state === "failed";
  const reviewable =
    stage === "needsYou" && !(work.kind === "agent" && (work.task.state === "running" || work.task.liveMeeting));
  const act = (action: BoardAction) => {
    void haptics.selection();
    onAction(action);
  };
  return (
    <View className="mx-4 mb-2.5 gap-3 rounded-2xl bg-grouped p-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[work.task.title, owner, status].filter(Boolean).join(", ")}
        className="gap-2"
        style={({ pressed }) => ({ opacity: pressed ? 0.58 : 1 })}
        onPress={() => {
          void haptics.selection();
          onOpen();
        }}
      >
        <Typography.Paragraph className="font-semibold" numberOfLines={3} style={typeScale.rowTitle}>
          {work.task.title}
        </Typography.Paragraph>
        <Typography.Paragraph
          className={failed ? "text-danger-text" : "text-grouped-secondary"}
          numberOfLines={2}
          style={typeScale.preview}
        >
          {status}
        </Typography.Paragraph>
        <View className="flex-row items-center gap-1.5">
          {people.slice(0, AVATARS_SHOWN).map((agent) => (
            <ThreadAgentAvatar key={agent.id} agent={agent} size={AVATAR} />
          ))}
          <Typography.Paragraph
            className="min-w-0 flex-1 text-grouped-secondary"
            numberOfLines={1}
            style={typeScale.caption}
          >
            {owner}
          </Typography.Paragraph>
          <Typography.Paragraph className="tabular-nums text-grouped-secondary" style={typeScale.caption}>
            {formatUpdatedAt(at, format)}
          </Typography.Paragraph>
        </View>
      </Pressable>
      {reviewable ? (
        <View className="flex-row gap-2">
          <Button size="sm" className="flex-1" isDisabled={busy} onPress={() => act("pass")}>
            <Button.Label>{t("mobile.board.review.pass")}</Button.Label>
          </Button>
          <Button size="sm" variant="secondary" className="flex-1" isDisabled={busy} onPress={() => act("revise")}>
            <Button.Label>{t("mobile.board.review.revise")}</Button.Label>
          </Button>
        </View>
      ) : stage === "done" ? (
        <Button size="sm" variant="ghost" className="self-start" isDisabled={busy} onPress={() => act("reopen")}>
          <Button.Label>{t("mobile.board.review.reopen")}</Button.Label>
        </Button>
      ) : null}
    </View>
  );
}

function useBoardStatus(work: BoardWork): string {
  const { t } = useText();
  if (work.kind === "agent")
    return (work.task.state === "running" && work.task.progress) || agentTaskStatus(work.task, t);
  const { parts, state } = work.task;
  const text = t(TEAM_STATE[state].text);
  if (parts.length === 0 || state === "passed") return text;
  const done = parts.filter((part) => part.state === "completed").length;
  return `${text} · ${t("mobile.board.team.parts", { done, total: parts.length })}`;
}
