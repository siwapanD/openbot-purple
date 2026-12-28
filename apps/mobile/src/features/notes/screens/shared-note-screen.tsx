import { replaceSharedNoteLinks, sharedNoteFinder, sharedNoteTitle } from "@openbot/contracts/shared-note-links";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Spinner, Typography } from "heroui-native";
import { useMemo } from "react";
import { View } from "react-native";
import { ChatMarkdown } from "@/features/chat/components/chat-markdown";
import { useSharedNote, useSharedNotes } from "@/features/notes/model/use-shared-notes";
import { SettingsRow, SettingsSection } from "@/features/settings/components/settings-content";
import { AndroidHeaderButton } from "@/shared/components/android-header-button";
import { LargeTitleScrollView } from "@/shared/components/large-title";
import { RetryLine } from "@/shared/components/states/state-views";
import { haptics } from "@/shared/lib/haptics";
import { isAndroid } from "@/shared/lib/platform";
import { useText } from "@/shared/lib/text";
import { typeScale } from "@/shared/lib/type-scale";
import { Pencil } from "@/shared/ui/icons";

export function SharedNoteScreen() {
  const { t } = useText();
  const { serverId, path } = useLocalSearchParams<{ serverId: string; path: string }>();
  const { notes, writable } = useSharedNotes(serverId);
  const note = useSharedNote(serverId, path);
  const body = useMemo(
    () =>
      replaceSharedNoteLinks(
        note.data?.body ?? "",
        (_target, label) => `**${label.replace(/[\\`*_[\]<>]/gu, "\\$&")}**`,
      ),
    [note.data?.body],
  );
  const related = useMemo(() => {
    const find = sharedNoteFinder(notes);
    const targets = (links: readonly string[]) => links.map((link) => find(link)?.path);
    const own = notes.find((entry) => entry.path === path);
    const outgoing = new Set(targets(own?.links ?? []).filter((target) => target !== undefined && target !== path));
    return {
      links: notes.filter((entry) => outgoing.has(entry.path)),
      backlinks: notes.filter((entry) => entry.path !== path && targets(entry.links).includes(path)),
    };
  }, [notes, path]);
  const editable = writable && note.data?.truncated === false && notes.some((entry) => entry.path === path);
  const edit = () => {
    void haptics.impact("soft");
    router.push({ pathname: "/note-edit", params: { serverId, path } });
  };

  return (
    <>
      {isAndroid ? (
        <AndroidHeaderButton
          placement="right"
          glass
          icon={Pencil}
          accessibilityLabel={t("common.edit")}
          hidden={!editable}
          onPress={edit}
        />
      ) : (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button icon="pencil" accessibilityLabel={t("common.edit")} hidden={!editable} onPress={edit} />
        </Stack.Toolbar>
      )}
      <LargeTitleScrollView title={sharedNoteTitle(path)} contentContainerClassName="gap-7 px-5 pt-3">
        {note.isError ? (
          <RetryLine message={t("mobile.notes.error.read")} onRetry={() => void note.refetch()} />
        ) : note.data ? (
          <View className="gap-3">
            <ChatMarkdown body={body} color={undefined} finished selectable />
            {note.data.truncated ? (
              <Typography.Paragraph className="text-muted" style={typeScale.caption}>
                {t("mobile.notes.cut")}
              </Typography.Paragraph>
            ) : null}
          </View>
        ) : note.isFetching ? (
          <Spinner className="self-center" />
        ) : (
          <Typography.Paragraph className="text-muted" style={typeScale.preview}>
            {t("mobile.notes.offline")}
          </Typography.Paragraph>
        )}
        <NoteRows
          title={t("mobile.notes.links")}
          serverId={serverId}
          paths={related.links.map((entry) => entry.path)}
        />
        <NoteRows
          title={t("mobile.notes.backlinks")}
          serverId={serverId}
          paths={related.backlinks.map((entry) => entry.path)}
        />
      </LargeTitleScrollView>
    </>
  );
}

function NoteRows({ title, serverId, paths }: { title: string; serverId: string; paths: readonly string[] }) {
  if (paths.length === 0) return null;
  return (
    <SettingsSection title={title}>
      {paths.map((path) => (
        <SettingsRow
          key={path}
          onPress={() => {
            void haptics.selection();
            router.push({ pathname: "/server-notes/note", params: { serverId, path } });
          }}
        >
          <Typography.Paragraph numberOfLines={2}>{sharedNoteTitle(path)}</Typography.Paragraph>
        </SettingsRow>
      ))}
    </SettingsSection>
  );
}
