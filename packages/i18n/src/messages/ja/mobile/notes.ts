import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "ノート",
  "mobile.notes.search": "ノートを検索",
  "mobile.notes.empty.title": "ノートはまだありません",
  "mobile.notes.empty.text":
    "エージェントは学んだことをここに書き、[[ノート名]] でリンクします。このサーバーのすべてのエージェントがノートを読んで変更できます。",
  "mobile.notes.noMatch": "検索に一致するノートはありません。",
  "mobile.notes.backlinks": "リンク元",
  "mobile.notes.truncated": "最新のノートだけを表示しています。",
  "mobile.notes.cut": "このノートは長すぎるため、全体を表示できません。",
  "mobile.notes.error.list": "ノートを読み込めませんでした。",
  "mobile.notes.error.read": "ノートを開けませんでした。",
  "mobile.notes.new": "新しいノート",
  "mobile.notes.name": "ノートの名前",
  "mobile.notes.body": "ノートの本文",
  "mobile.notes.linkHint": "[[ノート名]] で別のノートにリンクできます。",
  "mobile.notes.graph": "グラフ",
  "mobile.notes.graphLabel": "リンクされたノートのグラフ",
  "mobile.notes.fit": "すべてのノートを表示",
  "mobile.notes.error.save": "ノートを保存できませんでした。",
  "mobile.notes.offline": "ノートを見るには、このサーバーに接続してください。",
  "mobile.notes.links": "リンク先",
} as const satisfies PartialTranslation<typeof source>;
