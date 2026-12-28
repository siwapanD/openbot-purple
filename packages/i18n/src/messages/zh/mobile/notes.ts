import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "笔记",
  "mobile.notes.search": "搜索笔记",
  "mobile.notes.empty.title": "还没有笔记",
  "mobile.notes.empty.text":
    "助手会把了解到的内容写在这里，并用 [[笔记名称]] 互相链接。此服务器上的每个助手都可以阅读和修改这些笔记。",
  "mobile.notes.noMatch": "没有匹配的笔记。",
  "mobile.notes.backlinks": "链接到此处的笔记",
  "mobile.notes.truncated": "这里只显示最新的笔记。",
  "mobile.notes.cut": "这条笔记太长，无法完整显示。",
  "mobile.notes.error.list": "无法加载笔记。",
  "mobile.notes.error.read": "无法打开笔记。",
  "mobile.notes.new": "新建笔记",
  "mobile.notes.name": "笔记名称",
  "mobile.notes.body": "笔记内容",
  "mobile.notes.linkHint": "用 [[笔记名称]] 链接到另一篇笔记。",
  "mobile.notes.graph": "关系图",
  "mobile.notes.graphLabel": "笔记链接关系图",
  "mobile.notes.fit": "显示所有笔记",
  "mobile.notes.error.save": "无法保存笔记。",
  "mobile.notes.offline": "连接到此服务器以查看其笔记。",
  "mobile.notes.links": "链接到",
} as const satisfies PartialTranslation<typeof source>;
