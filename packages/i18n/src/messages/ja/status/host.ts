import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "この Friday を WebRTC アクセス用に登録しました。",
  "status.host.keyRotated": "サーバーキーを変更しました。ペアリング済みのデバイスはそのままです。",
  "status.host.identityUpdated": "サーバーの ID を更新しました。",
  "status.host.starting": "WebRTC ホストを起動しています…",
  "status.host.ready": "この Friday は WebRTC 接続の準備ができています。",
  "status.host.readyEmailSubject": "Friday サーバーの準備ができました",
  "status.host.readyEmailTitle": "サーバーの準備ができました",
  "status.host.readyEmailInstructions":
    "このメールアドレスで Friday にサインインしてください。次に、サーバー一覧から「{name}」を選択してください。",
  "status.host.readyEmailOpen": "Friday を開く",
  "status.host.readyEmailHelp": "お困りの場合は、このメールにご返信ください。",
  "status.host.readyEmailFooter": "このメールは、カスタムサーバーをご注文いただいた方にお送りしています。",
  "status.host.signalLost": "現在、ほかのデバイスからこの Friday に接続できません。再接続しています。",
  "status.host.stopping": "この Friday を非公開にしています…",
  "status.host.private": "この Friday は非公開です。",
  "status.host.removed": "この Friday はアカウントから削除されました。共有するには、もう一度公開してください。",
} as const satisfies PartialTranslation<typeof source>;
