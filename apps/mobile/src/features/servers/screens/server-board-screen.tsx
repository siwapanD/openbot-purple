import type { AgentTask } from "@openbot/contracts/ipc";
import type { MobileTextKey } from "@openbot/i18n/mobile";
import { randomUUID } from "expo-crypto";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Typography } from "heroui-native";
import { useMemo, useRef, useState } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import { useAttentionQueue } from "@/features/agents/model/use-attention-queue";
import { showFailureAlert } from "@/features/analytics/failure-reports";
import { type BoardAction, BoardCard } from "@/features/servers/components/board-card";
import { ServerUnavailableView } from "@/features/servers/components/server-unavailable-view";
import { type BoardItem, type BoardStage, type BoardWork, boardItems } from "@/features/servers/model/board-items";
import { useChannelBoard } from "@/features/servers/model/use-channel-board";
import { useServerTasks } from "@/features/servers/model/use-server-tasks";
import { useMobileWorkspaceActions } from "@/features/workspace/context/mobile-workspace-context";
import { AndroidHeaderButton } from "@/shared/components/android-header-button";
import { LargeTitleScrollView } from "@/shared/components/large-title";
import { RetryLine } from "@/shared/components/states/state-views";
import { haptics } from "@/shared/lib/haptics";
import { isAndroid } from "@/shared/lib/platform";
import { currentText, useText } from "@/shared/lib/text";
import { typeScale } from "@/shared/lib/type-scale";
import { Plus } from "@/shared/ui/icons";

const STAGE_TITLE = {
  needsYou: "mobile.board.section.needsYou",
  working: "mobile.board.section.working",
  waiting: "mobile.board.section.waiting",
  done: "mobile.board.section.done",
} as const satisfies Record<BoardStage, MobileTextKey>;

const itemKey = (item: BoardItem) => item.key;

export function ServerBoardScreen() {
  const { t, format } = useText();
  const { serverId } = useLocalSearchParams<{ serverId: string }>();
  const { agents, tasks, online, supported, ready, retry } = useServerTasks(serverId);
  const board = useChannelBoard(serverId);
  const { controlAgentTask } = useMobileWorkspaceActions();
  const attention = useAttentionQueue(serverId).data;
  const [acting, setActing] = useState<ReadonlySet<string>>(() => new Set());
  const pending = useRef(new Set<string>());
  const agentById = useMemo(() => new Map(agents.map((agent) => [agent.id, agent])), [agents]);
  const teamById = new Map(board.teams.map((team) => [team.id, team]));
  const waiting = new Set((attention?.items ?? []).flatMap((item) => item.taskId ?? []));
  const items = boardItems(tasks, board.tasks, (task: AgentTask) => waiting.has(task.id));
  const canStart = online && ((supported && agents.length > 0) || board.teams.length > 0);
  const failed = retry || board.retry;
  const cause = online ? (supported ? null : "update") : items.length === 0 ? "offline" : null;

  async function act(work: BoardWork, action: BoardAction) {
    const { task } = work;
    if (action === "revise") {
      router.push({
        pathname: "/board-task",
        params: {
          serverId,
          taskId: task.id,
          ...(work.kind === "agent" ? { agentId: work.task.agentId } : { channelId: work.task.channelId }),
        },
      });
      return;
    }
    if (pending.current.has(task.id)) return;
    pending.current.add(task.id);
    setActing(new Set(pending.current));
    try {
      if (work.kind === "agent")
        await controlAgentTask(
          action === "pass" ? "close" : "reopen",
          { agentId: work.task.agentId, taskId: task.id },
          serverId,
        );
      else
        await board.command({
          type: action,
          operationId: randomUUID(),
          channelId: work.task.channelId,
          taskId: task.id,
        });
      void haptics.notification("success");
    } catch (error) {
      const text = currentText();
      const title = text.t(action === "pass" ? "mobile.board.error.pass" : "mobile.server.threads.error.reopen");
      showFailureAlert(error, "team", title, text.errorMessage(error, title));
    } finally {
      pending.current.delete(task.id);
      setActing(new Set(pending.current));
    }
  }

  const open = (work: BoardWork) =>
    work.kind === "agent"
      ? router.push({
          pathname: "/task/[taskId]",
          params: { serverId, agentId: work.task.agentId, taskId: work.task.id },
        })
      : router.push({ pathname: "/channel/[channelId]", params: { serverId, channelId: work.task.channelId } });
  const start = () => {
    void haptics.impact("soft");
    router.push({ pathname: "/board-task", params: { serverId } });
  };

  return (
    <>
      {isAndroid ? (
        <AndroidHeaderButton
          placement="right"
          glass
          icon={Plus}
          accessibilityLabel={t("mobile.board.page.start")}
          hidden={!canStart}
          onPress={start}
        />
      ) : (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="plus"
            accessibilityLabel={t("mobile.board.page.start")}
            hidden={!canStart}
            onPress={start}
          />
        </Stack.Toolbar>
      )}
      <LargeTitleScrollView
        title={t("mobile.board.title")}
        renderScroll={(scrollProps, largeTitle) => (
          <Animated.FlatList
            {...scrollProps}
            data={items}
            keyExtractor={itemKey}
            initialNumToRender={10}
            renderItem={({ item }) =>
              item.kind === "stage" ? (
                <View className="flex-row items-center gap-1.5 px-5 pt-5 pb-2.5">
                  <Typography.Paragraph
                    accessibilityRole="header"
                    className="font-semibold text-text-secondary"
                    style={typeScale.rowTitle}
                  >
                    {t(STAGE_TITLE[item.stage])}
                  </Typography.Paragraph>
                  <Typography.Paragraph className="text-muted" style={typeScale.caption}>
                    {format.number(item.count)}
                  </Typography.Paragraph>
                </View>
              ) : (
                <BoardCard
                  work={item.work}
                  stage={item.stage}
                  agentById={agentById}
                  team={item.work.kind === "team" ? teamById.get(item.work.task.channelId) : undefined}
                  busy={!online || acting.has(item.work.task.id)}
                  onOpen={() => open(item.work)}
                  onAction={(action) => void act(item.work, action)}
                />
              )
            }
            ListHeaderComponent={
              <>
                {largeTitle}
                {cause ? (
                  <ServerUnavailableView
                    serverId={serverId}
                    cause={cause}
                    message={t(cause === "update" ? "mobile.server.threads.unsupported" : "mobile.board.offline")}
                  />
                ) : null}
                {failed ? (
                  <View className="px-5 py-2">
                    <RetryLine
                      message={t("mobile.board.error.load")}
                      onRetry={() => {
                        retry?.();
                        board.retry?.();
                      }}
                    />
                  </View>
                ) : null}
                {!cause && !failed && ready && board.ready && items.length === 0 ? (
                  <Typography.Paragraph className="px-5 py-4 text-muted" style={typeScale.preview}>
                    {t("mobile.board.section.empty")}
                  </Typography.Paragraph>
                ) : null}
              </>
            }
          />
        )}
      />
    </>
  );
}
