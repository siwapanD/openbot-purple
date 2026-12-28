import { type AgentApproval, canAdministerServer, LOCAL_SERVER_ID } from "@openbot/contracts/ipc";
import { SHARED_NOTES_CAPABILITY } from "@openbot/contracts/team-protocol/shared-notes-v1";
import { SHARED_NOTES_WRITE_CAPABILITY } from "@openbot/contracts/team-protocol/shared-notes-write-v1";
import { SKILL_HUB_CAPABILITY } from "@openbot/contracts/team-protocol/skill-hub-v1";
import { WORK_REPORT_CAPABILITY } from "@openbot/contracts/team-protocol/work-report-v1";
import { currentText } from "@openbot/ui/text";
import { appendVoiceTranscript } from "@openbot/ui/voice-recording";
import { createEffect, createSignal, onCleanup } from "solid-js";
import { actionToast } from "../../action-toast";
import { appPort } from "../../app-port";
import { useNavigation } from "../../navigation";
import { usePlatform } from "../../platform";
import { deviceSendShortcut } from "../../send-shortcut-preference";
import { useTurns } from "../../turns";
import { useAgentTasks } from "../agent-tasks/agent-tasks-context";
import { useAgentThreads } from "../agent-threads/agent-threads-context";
import { remoteAgentError } from "../agents/agent-error-text";
import { attentionKey } from "../agents/agent-runtime-snapshot";
import { useAgents } from "../agents/agents-context";
import { createAttachmentDownloads } from "../conversation/attachment-downloads";
import { EMPTY_DRAFT } from "../conversation/composer-draft";
import { composerDraftKey } from "../conversation/conversation-keys";
import type { ComposerDraft } from "../conversation/conversation-types";
import { useDesktopMediaApproval } from "../conversation/desktop-media-approval";
import { nearWalletApi, useNearPaymentApproval } from "../conversation/near-payment-approval";
import { createVoiceStore, VOICE_LEVEL_COUNT, type VoiceStoreDeps } from "../conversation/stores/voice-store";
import { voiceStopNoticeText } from "../conversation/voice-status";
import { createServerResponseStyle } from "../servers/server-personality";
import { useServers } from "../servers/servers-context";
import { useDesktopTeamTasks } from "./desktop-team-tasks";
import type { SharedNotesSource } from "./shared-notes-state";
import type { SkillHubSource } from "./skill-hub-state";
import { TasksView, type TasksVoiceAdapter, type TasksVoiceControls } from "./TasksView";
import { desktopTasksSource } from "./tasks-port";
import type { WorkReportSource } from "./work-report-state";

const NOTES_FOLDER_PATH = "~/OpenBot/Shared/Notes";

function openNotesFolder(): void {
  window.openbot.agent
    .openSharedFile({ path: NOTES_FOLDER_PATH, action: "reveal" }, LOCAL_SERVER_ID)
    .catch((error: unknown) => {
      const { t, errorMessage } = currentText();
      actionToast.error(errorMessage(error, t("conversation.notes.error.list")));
    });
}

const VOICE_TARGET_AGENT_ID = "tasks";

interface TasksPanelProps {
  serverId: string;
  hostName: string;
  onBack?: (() => void) | undefined;
}

export function TasksPanel(props: TasksPanelProps) {
  const { agentList } = useAgents();
  const { approvals, pendingPrompts, respondToApprovalRequest } = useTurns();
  const threads = useAgentTasks();
  const mediaApproval = useDesktopMediaApproval();
  const { servers, activeServerSupportsCapability } = useServers();
  const { card: nearPaymentCard } = useNearPaymentApproval(() =>
    nearWalletApi(
      servers().find((server) => server.id === props.serverId),
      undefined,
    ),
  );
  const tabs = useAgentThreads();
  const { selectAgent } = useNavigation();
  const platform = usePlatform();
  const responseStyle = createServerResponseStyle(
    () => servers().find((server) => server.id === props.serverId),
    window.openbot.hostAdmin,
  );

  const attachmentFiles = createAttachmentDownloads({
    serverId: () => props.serverId,
    calls: () => ({
      open: (input) => window.openbot.agent.openAttachment(input, props.serverId),
      stop: (attachmentId) => window.openbot.agent.stopAttachmentDownload(attachmentId, props.serverId),
      subscribe: window.openbot.agent.onAttachmentDownload,
    }),
    target: () => undefined,
    onError: (error) => {
      const { t, errorMessage } = currentText();
      actionToast.error(errorMessage(error, t("attachment.error.open")));
    },
  });

  const teams = useDesktopTeamTasks();
  const administers = () => canAdministerServer(servers().find((server) => server.id === props.serverId)?.role);
  const reports: WorkReportSource = {
    available: () => props.serverId === LOCAL_SERVER_ID || activeServerSupportsCapability(WORK_REPORT_CAPABILITY),
    read: (input, serverId) => window.openbot.agent.readWorkReport(input, serverId),
  };
  const skills: SkillHubSource = {
    available: () =>
      props.serverId === LOCAL_SERVER_ID || (activeServerSupportsCapability(SKILL_HUB_CAPABILITY) && administers()),
    list: (serverId) => window.openbot.agent.listSkillHub(serverId),
    read: (skillId, serverId) => window.openbot.agent.readHubSkill({ skillId }, serverId),
    setAutomatic: (input, serverId) => window.openbot.agent.setHubSkillAutomatic(input, serverId),
    save: (input, serverId) => window.openbot.agent.saveHubSkill(input, serverId),
  };
  const notes: SharedNotesSource = {
    available: () => props.serverId === LOCAL_SERVER_ID || activeServerSupportsCapability(SHARED_NOTES_CAPABILITY),
    list: (serverId) => window.openbot.agent.listSharedNotes(serverId),
    read: (path, serverId) => window.openbot.agent.readSharedNote({ path }, serverId),
    writable: () =>
      props.serverId === LOCAL_SERVER_ID ||
      (activeServerSupportsCapability(SHARED_NOTES_WRITE_CAPABILITY) && administers()),
    save: (note, serverId) => window.openbot.agent.saveSharedNote(note, serverId),
    get openFolder() {
      return props.serverId === LOCAL_SERVER_ID ? openNotesFolder : undefined;
    },
  };

  const respondApproval = (approval: AgentApproval, decision: "accept" | "decline") =>
    respondToApprovalRequest(approval.agentId, approval.requestId, decision, {
      onError: (error) => {
        const { t, errorMessage } = currentText();
        actionToast.error(errorMessage(error, t("app.errorStatus.approval")));
      },
    });

  return (
    <TasksView
      {...props}
      source={desktopTasksSource()}
      notes={notes}
      teams={teams}
      skills={skills}
      reports={reports}
      failureText={props.serverId === LOCAL_SERVER_ID ? undefined : remoteAgentError}
      agents={agentList()}
      mediaApproval={mediaApproval}
      voice={createTasksVoice}
      onOpenLink={(url) => void appPort().openUrl(url)}
      onAttachmentAction={attachmentFiles.open}
      downloads={attachmentFiles.downloads}
      files={{
        accepted: threads.filesAccepted,
        import: (data, serverId) => window.openbot.agent.importAttachmentData(data, serverId),
        discard: (id, serverId) => window.openbot.agent.discardDraftAttachment(id, serverId),
      }}
      approvals={approvals()}
      waitsForAnswer={(task) => pendingPrompts()[attentionKey(task.agentId, task.threadId)] !== undefined}
      onOpenInChat={(task) => {
        tabs.open(task.agentId, task.id);
        selectAgent(task.agentId);
      }}
      sendShortcut={deviceSendShortcut(platform.appInfo()?.platform)}
      responseStyle={responseStyle()}
      taskReadHandler={threads.taskReadHandler}
      onRespondApproval={respondApproval}
      approvalCard={(approval) =>
        nearPaymentCard(
          approval,
          () => respondApproval(approval, "accept"),
          () => respondApproval(approval, "decline"),
        )
      }
    />
  );
}

function createTasksVoice(controls: TasksVoiceControls): TasksVoiceAdapter {
  const [phase, setPhase] = createSignal<ReturnType<VoiceStoreDeps["voicePhase"]>>("idle");
  const [taskId, setTaskId] = createSignal<string | undefined>();
  const [levels, setLevels] = createSignal<number[]>(Array.from({ length: VOICE_LEVEL_COUNT }, () => 0));
  const [elapsedSeconds, setElapsedSeconds] = createSignal(0);
  const [liveText, setLiveText] = createSignal("");
  const [modelProgress, setModelProgress] = createSignal<number | null>(null);
  let mounted = true;
  const target = () => ({ agentId: VOICE_TARGET_AGENT_ID, serverId: controls.serverId() });
  const key = () => composerDraftKey(target());
  const draft = (): ComposerDraft => ({ ...EMPTY_DRAFT, text: controls.draft() });
  const resources: VoiceStoreDeps["resources"] = {
    voiceSubmitRequest: undefined,
    voiceDisposed: false,
    voiceRequestGeneration: 0,
    voiceRecorder: undefined,
    voiceStream: undefined,
    voiceRecordingTimer: undefined,
    voiceElapsedTimer: undefined,
    voiceChunks: [],
    voiceLiveRequest: undefined,
    voiceCloudStream: undefined,
    voiceMeterStop: undefined,
    voiceAgentId: undefined,
    voiceServerId: undefined,
    voiceThreadSend: false,
  };
  const showError = (message: string | null) => {
    if (message) controls.showError(message);
  };
  const store = createVoiceStore({
    props: {
      agent: { id: VOICE_TARGET_AGENT_ID },
      get server() {
        return { id: controls.serverId() };
      },
    },
    resources,
    voicePhase: phase,
    setVoicePhase: setPhase,
    setVoiceModelProgress: setModelProgress,
    voiceElapsedSeconds: elapsedSeconds,
    setVoiceElapsedSeconds: setElapsedSeconds,
    setVoiceLiveTranscript: (transcript) => setLiveText(transcript?.text ?? ""),
    voiceThreadKey: taskId,
    setVoiceThreadKey: setTaskId,
    setVoiceLevels: setLevels,
    drafts: () => ({ [key()]: draft() }),
    setDrafts: (update) => controls.setDraft(update({ [key()]: draft() })[key()]?.text ?? ""),
    setConversationErrors: (update) => showError(update({})[key()] ?? null),
    setComposerError: showError,
    setComposerFocusRequest: () => controls.focus(),
    clearConversationError: () => controls.clearError(),
    replaceConversationError: (_target, shown, next) => controls.replaceError(shown, next),
    setConversationError: (_target, message) => showError(message),
    viewIsMounted: () => mounted,
    hooks: {
      saveEdit: async () => false,
      submit: async (override) => controls.start(override?.text ?? controls.draft()),
      restoreTranscript: (_target, transcript) =>
        controls.setDraft(appendVoiceTranscript(controls.draft(), transcript)),
    },
    thread: {
      openDraftKey: () => (taskId() === undefined ? undefined : (controls.openTaskId() ?? undefined)),
      appendTranscript: controls.appendTaskTranscript,
      send: controls.sendTask,
      reportError: (message) => actionToast.error(message),
      reportStop: (notice) => actionToast.warning(voiceStopNoticeText(notice)),
    },
  });
  createEffect(
    () => ({ open: controls.openTaskId(), owner: taskId(), recording: phase() === "recording" }),
    ({ open, owner, recording }) => {
      if (recording && owner !== undefined && owner !== open) store.stopVoiceRecording();
    },
  );

  onCleanup(() => {
    mounted = false;
    resources.voiceDisposed = true;
    if (resources.voiceRecordingTimer) clearTimeout(resources.voiceRecordingTimer);
    if (resources.voiceElapsedTimer) clearInterval(resources.voiceElapsedTimer);
    if (resources.voiceRecorder?.state === "recording") resources.voiceRecorder.stop();
    for (const track of resources.voiceStream?.getTracks() ?? []) track.stop();
    resources.voiceMeterStop?.();
    store.cancelCloudStream();
  });

  return {
    get phase() {
      return phase();
    },
    get levels() {
      return levels();
    },
    get elapsedSeconds() {
      return elapsedSeconds();
    },
    get liveText() {
      return liveText();
    },
    get modelProgress() {
      return modelProgress();
    },
    get taskId() {
      return taskId();
    },
    onStart: () => void store.startVoiceRecording(),
    startTask: (id) => void store.startVoiceRecording(id),
    sendTask: store.stopVoiceRecordingAndSend,
    onCancel: store.cancelVoiceRecording,
    onFinish: store.stopVoiceRecording,
    submit() {
      if (phase() !== "recording") return;
      resources.voiceSubmitRequest = { ...target(), draft: draft(), queuedEdit: undefined };
      store.stopVoiceRecording();
    },
  };
}
