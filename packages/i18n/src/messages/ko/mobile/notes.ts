import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "노트",
  "mobile.notes.search": "노트 검색",
  "mobile.notes.empty.title": "아직 노트가 없어요",
  "mobile.notes.empty.text":
    "에이전트가 알게 된 내용을 여기에 적고 [[노트 이름]]으로 연결해요. 이 서버의 모든 에이전트가 노트를 읽고 바꿀 수 있어요.",
  "mobile.notes.noMatch": "검색과 일치하는 노트가 없어요.",
  "mobile.notes.backlinks": "연결된 노트",
  "mobile.notes.truncated": "최신 노트만 표시돼요.",
  "mobile.notes.cut": "이 노트는 너무 길어서 전체를 표시할 수 없어요.",
  "mobile.notes.error.list": "노트를 불러오지 못했어요.",
  "mobile.notes.error.read": "노트를 열지 못했어요.",
  "mobile.notes.new": "새 노트",
  "mobile.notes.name": "노트 이름",
  "mobile.notes.body": "노트 내용",
  "mobile.notes.linkHint": "[[노트 이름]]으로 다른 노트에 링크하세요.",
  "mobile.notes.graph": "그래프",
  "mobile.notes.graphLabel": "연결된 노트 그래프",
  "mobile.notes.fit": "모든 노트 보기",
  "mobile.notes.error.save": "노트를 저장하지 못했습니다.",
  "mobile.notes.offline": "노트를 보려면 이 서버에 연결하세요.",
  "mobile.notes.links": "연결된 노트",
} as const satisfies PartialTranslation<typeof source>;
