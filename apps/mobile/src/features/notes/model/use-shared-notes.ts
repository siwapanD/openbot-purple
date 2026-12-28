import { canAdministerServer } from "@openbot/contracts/ipc";
import { useQuery } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";
import { useQueryScope } from "@/features/auth/context/mobile-session-context";
import {
  useMobileWorkspaceActions,
  useMobileWorkspaceSelector,
} from "@/features/workspace/context/mobile-workspace-context";
import { queryKeys } from "@/features/workspace/model/query-keys";
import { showsOnline } from "@/features/workspace/model/server-status";

function useNotesAccess(serverId: string) {
  const online = useMobileWorkspaceSelector((current) =>
    current.servers.some((server) => server.id === serverId && showsOnline(server)),
  );
  const supported = useMobileWorkspaceSelector((current) => current.canReadSharedNotes(serverId));
  const writable = useMobileWorkspaceSelector(
    (current) =>
      current.canWriteSharedNotes(serverId) &&
      canAdministerServer(current.servers.find((server) => server.id === serverId)?.role),
  );
  return { online, supported, writable: online && writable };
}

export function useSharedNotes(serverId: string) {
  const access = useNotesAccess(serverId);
  const queryScope = useQueryScope();
  const focused = useIsFocused();
  const { loadSharedNotes } = useMobileWorkspaceActions();
  const list = useQuery({
    queryKey: queryKeys.sharedNotes(queryScope, serverId),
    enabled: focused && access.online && access.supported,
    staleTime: 0,
    retry: false,
    queryFn: () => loadSharedNotes(serverId),
  });
  return { ...access, list, notes: list.data?.notes ?? [] };
}

export function useSharedNote(serverId: string, path: string) {
  const { online, supported } = useNotesAccess(serverId);
  const queryScope = useQueryScope();
  const focused = useIsFocused();
  const { loadSharedNote } = useMobileWorkspaceActions();
  return useQuery({
    queryKey: queryKeys.sharedNote(queryScope, serverId, path),
    enabled: focused && path !== "" && online && supported,
    staleTime: 0,
    retry: false,
    queryFn: () => loadSharedNote(path, serverId),
  });
}
