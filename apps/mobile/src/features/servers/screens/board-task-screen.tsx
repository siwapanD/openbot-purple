import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import { randomUUID } from "expo-crypto";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Typography } from "heroui-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChannelAvatar } from "@/features/channels/components/channel-avatar";
import { ThreadAgentAvatar } from "@/features/servers/components/thread-agent-avatar";
import { useChannelBoard } from "@/features/servers/model/use-channel-board";
import { useServerTasks } from "@/features/servers/model/use-server-tasks";
import { SettingsRow, SettingsSection } from "@/features/settings/components/settings-content";
import { useMobileWorkspaceActions } from "@/features/workspace/context/mobile-workspace-context";
import { SaveError } from "@/shared/components/save-error";
import { SheetCloseAction } from "@/shared/components/sheet-close-action";
import { SheetFormField } from "@/shared/components/sheet-form-field";
import { SheetSaveAction } from "@/shared/components/sheet-save-action";
import { SheetScrollView } from "@/shared/components/sheet-scroll-view";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import { useDiscardGuard } from "@/shared/lib/use-discard-guard";

const AVATAR = 30;
const SEARCHABLE = 8;

type Assignee = { kind: "agent" | "team"; id: string };

export function BoardTaskScreen() {
  const { t, errorMessage } = useText();
  const { serverId, taskId, agentId, channelId } = useLocalSearchParams<{
    serverId: string;
    taskId?: string;
    agentId?: string;
    channelId?: string;
  }>();
  const { agents, online, supported } = useServerTasks(serverId, { enabled: false });
  const agentById = useMemo(() => new Map(agents.map((agent) => [agent.id, agent])), [agents]);
  const board = useChannelBoard(serverId);
  const { startAgentTask, sendAgentTaskMessage } = useMobileWorkspaceActions();
  const [assignee, setAssignee] = useState<Assignee | null>(
    agentId ? { kind: "agent", id: agentId } : channelId ? { kind: "team", id: channelId } : null,
  );
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCause, setErrorCause] = useState<unknown>();
  const [operationId] = useState(() => randomUUID());
  const pending = useRef(false);
  const trimmed = text.trim();
  const canSave = online && trimmed !== "" && assignee !== null && !finished;
  useDiscardGuard(!finished && (trimmed !== "" || saving), { busy: () => pending.current });
  useEffect(() => {
    if (finished) router.back();
  }, [finished]);
  const wanted = search.trim().toLocaleLowerCase();
  const matches = (name: string) => name.toLocaleLowerCase().includes(wanted);
  const shownAgents = supported ? agents.filter((agent) => matches(`${agent.name} ${agent.title}`)) : [];
  const shownTeams = board.teams.filter((team) => matches(team.name));

  async function send(target: Assignee): Promise<void> {
    if (target.kind === "team") {
      await board.command(
        taskId
          ? { type: "revise", operationId, channelId: target.id, taskId, text: trimmed }
          : { type: "start", operationId, channelId: target.id, text: trimmed, attachmentDraftIds: [] },
      );
      return;
    }
    const message = { agentId: target.id, text: trimmed, clientMessageId: operationId };
    if (taskId) await sendAgentTaskMessage({ ...message, taskId }, serverId);
    else await startAgentTask(message, serverId);
  }

  async function save() {
    if (!canSave || !assignee || pending.current) return;
    pending.current = true;
    setSaving(true);
    setError(null);
    try {
      await send(assignee);
      void haptics.notification("success");
      setFinished(true);
    } catch (cause) {
      void haptics.notification("error");
      setError(errorMessage(cause, t(taskId ? "mobile.board.error.send" : "mobile.board.error.start")));
      setErrorCause(cause);
      pending.current = false;
      setSaving(false);
    }
  }

  const choose = (next: Assignee) => {
    void haptics.selection();
    setAssignee(next);
  };
  const chosen = (kind: Assignee["kind"], id: string) => assignee?.kind === kind && assignee.id === id;

  return (
    <SheetScrollView
      className="bg-sheet"
      contentContainerClassName="gap-5 px-5 pb-safe-offset-5 pt-5"
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: t(taskId ? "mobile.board.review.revise" : "mobile.board.page.start") }} />
      <SheetCloseAction
        disabled={saving}
        onPress={() => {
          void haptics.impact("soft");
          router.back();
        }}
      />
      <SheetSaveAction
        dirty={trimmed !== ""}
        canSave={canSave}
        pending={saving}
        label={t(taskId ? "mobile.board.review.send" : "mobile.board.page.start")}
        onSave={() => void save()}
      />
      <SheetFormField
        label={t(taskId ? "mobile.board.review.feedback" : "mobile.board.page.ask")}
        value={text}
        onChangeText={setText}
        editable={!saving}
        maxLength={INPUT_LIMITS.messageText}
        multiline
        autoFocus
      />
      <SaveError error={error} cause={errorCause} />
      {taskId ? null : (
        <>
          {agents.length + board.teams.length > SEARCHABLE ? (
            <SheetFormField
              label={t("common.search")}
              hideLabel
              appearance="soft"
              placeholder={t("common.search")}
              autoCapitalize="none"
              autoCorrect={false}
              value={search}
              onChangeText={setSearch}
            />
          ) : null}
          {shownAgents.length + shownTeams.length > 0 ? (
            <SettingsSection title={t("mobile.board.team.assign")}>
              {shownTeams.map((team) => (
                <SettingsRow
                  key={team.id}
                  checked={chosen("team", team.id)}
                  leading={<ChannelAvatar channel={team} agents={agentById} serverId={serverId} size={AVATAR} />}
                  onPress={() => choose({ kind: "team", id: team.id })}
                >
                  <Typography.Paragraph numberOfLines={1}>{team.name}</Typography.Paragraph>
                </SettingsRow>
              ))}
              {shownAgents.map((agent) => (
                <SettingsRow
                  key={agent.id}
                  checked={chosen("agent", agent.id)}
                  leading={<ThreadAgentAvatar agent={agent} size={AVATAR} />}
                  onPress={() => choose({ kind: "agent", id: agent.id })}
                >
                  <Typography.Paragraph numberOfLines={1}>{agent.name}</Typography.Paragraph>
                </SettingsRow>
              ))}
            </SettingsSection>
          ) : null}
        </>
      )}
    </SheetScrollView>
  );
}
