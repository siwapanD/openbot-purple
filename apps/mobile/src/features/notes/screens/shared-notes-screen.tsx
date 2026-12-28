import type { SharedNote } from "@openbot/contracts/ipc";
import { sharedNoteTitle } from "@openbot/contracts/shared-note-links";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Typography } from "heroui-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import { useCSSVariable } from "uniwind";
import { useSharedNotes } from "@/features/notes/model/use-shared-notes";
import { ServerUnavailableView } from "@/features/servers/components/server-unavailable-view";
import { AndroidHeaderButton } from "@/shared/components/android-header-button";
import { LargeTitleScrollView } from "@/shared/components/large-title";
import { SheetFormField } from "@/shared/components/sheet-form-field";
import { RetryLine } from "@/shared/components/states/state-views";
import { formatUpdatedAt } from "@/shared/lib/format-updated-at";
import { haptics } from "@/shared/lib/haptics";
import { isAndroid } from "@/shared/lib/platform";
import { useText } from "@/shared/lib/text";
import { typeScale } from "@/shared/lib/type-scale";
import { Plus, Waypoints } from "@/shared/ui/icons";

const noteKey = (note: SharedNote) => note.path;

export function SharedNotesScreen() {
  const { t, format } = useText();
  const { serverId } = useLocalSearchParams<{ serverId: string }>();
  const { online, supported, writable, list, notes } = useSharedNotes(serverId);
  const [search, setSearch] = useState("");
  const wanted = search.trim().normalize("NFC").toLowerCase();
  const shown = useMemo(
    () =>
      [...notes]
        .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
        .filter((note) => note.path.normalize("NFC").toLowerCase().includes(wanted)),
    [notes, wanted],
  );
  const cause = !supported && online ? "update" : !online && !list.data ? "offline" : null;
  const addNote = () => {
    void haptics.impact("soft");
    router.push({ pathname: "/note-edit", params: { serverId } });
  };
  const showGraph = () => {
    void haptics.impact("soft");
    router.push({ pathname: "/server-notes/graph", params: { serverId } });
  };

  return (
    <>
      {isAndroid ? (
        <AndroidHeaderButton
          placement="right"
          glass
          icon={Plus}
          accessibilityLabel={t("mobile.notes.new")}
          hidden={!writable}
          onPress={addNote}
        />
      ) : (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="plus"
            accessibilityLabel={t("mobile.notes.new")}
            hidden={!writable}
            onPress={addNote}
          />
        </Stack.Toolbar>
      )}
      <LargeTitleScrollView
        title={t("mobile.notes.title")}
        renderScroll={(scrollProps, largeTitle) => (
          <Animated.FlatList
            {...scrollProps}
            data={shown}
            keyExtractor={noteKey}
            initialNumToRender={16}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                className="min-h-14 flex-row items-center gap-3 px-5 py-2.5"
                style={({ pressed }) => ({ opacity: pressed ? 0.58 : 1 })}
                onPress={() => {
                  void haptics.selection();
                  router.push({ pathname: "/server-notes/note", params: { serverId, path: item.path } });
                }}
              >
                <Typography.Paragraph className="min-w-0 flex-1" numberOfLines={2} style={typeScale.rowTitle}>
                  {sharedNoteTitle(item.path)}
                </Typography.Paragraph>
                <Typography.Paragraph className="tabular-nums text-muted" style={typeScale.caption}>
                  {formatUpdatedAt(item.updatedAt, format)}
                </Typography.Paragraph>
              </Pressable>
            )}
            ListHeaderComponent={
              <>
                {largeTitle}
                {cause ? (
                  <ServerUnavailableView
                    serverId={serverId}
                    cause={cause}
                    message={t(
                      cause === "update" ? "error.backend.sharedNotesRemoteUnsupported" : "mobile.notes.offline",
                    )}
                  />
                ) : null}
                {list.isError ? (
                  <View className="px-5 py-2">
                    <RetryLine message={t("mobile.notes.error.list")} onRetry={() => void list.refetch()} />
                  </View>
                ) : null}
                {notes.length > 0 ? (
                  <View className="gap-1 px-4 pt-1 pb-2">
                    <SheetFormField
                      label={t("mobile.notes.search")}
                      hideLabel
                      appearance="soft"
                      placeholder={t("mobile.notes.search")}
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="search"
                      value={search}
                      onChangeText={setSearch}
                    />
                    <GraphRow label={t("mobile.notes.graph")} onPress={showGraph} />
                  </View>
                ) : null}
                {list.data && notes.length === 0 ? (
                  <View className="gap-1 px-5 py-4">
                    <Typography.Paragraph className="font-semibold" style={typeScale.rowTitle}>
                      {t("mobile.notes.empty.title")}
                    </Typography.Paragraph>
                    <Typography.Paragraph className="text-muted" style={typeScale.preview}>
                      {t("mobile.notes.empty.text")}
                    </Typography.Paragraph>
                  </View>
                ) : null}
                {notes.length > 0 && shown.length === 0 ? (
                  <Typography.Paragraph className="px-5 py-4 text-muted" style={typeScale.preview}>
                    {t("mobile.notes.noMatch")}
                  </Typography.Paragraph>
                ) : null}
              </>
            }
            ListFooterComponent={
              list.data?.truncated ? (
                <Typography.Paragraph className="px-5 py-4 text-muted" style={typeScale.caption}>
                  {t("mobile.notes.truncated")}
                </Typography.Paragraph>
              ) : undefined
            }
          />
        )}
      />
    </>
  );
}

function GraphRow({ label, onPress }: { label: string; onPress: () => void }) {
  const accent = String(useCSSVariable("--openbot-accent-text"));
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-11 flex-row items-center gap-2 self-start px-1"
      style={({ pressed }) => ({ opacity: pressed ? 0.58 : 1 })}
      onPress={onPress}
    >
      <Waypoints size={18} color={accent} />
      <Typography.Paragraph className="font-medium text-accent-text" style={typeScale.preview}>
        {label}
      </Typography.Paragraph>
    </Pressable>
  );
}
