import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Catatan",
  "mobile.notes.search": "Cari catatan",
  "mobile.notes.empty.title": "Belum ada catatan",
  "mobile.notes.empty.text":
    "Agen menulis hal yang mereka pelajari di sini dan menautkannya dengan [[nama catatan]]. Setiap agen di server ini dapat membaca dan mengubah catatan ini.",
  "mobile.notes.noMatch": "Tidak ada catatan yang cocok.",
  "mobile.notes.backlinks": "Ditautkan dari",
  "mobile.notes.truncated": "Hanya catatan terbaru yang tampil di sini.",
  "mobile.notes.cut": "Catatan ini terlalu panjang untuk ditampilkan seluruhnya.",
  "mobile.notes.error.list": "Tidak dapat memuat catatan.",
  "mobile.notes.error.read": "Tidak dapat membuka catatan.",
  "mobile.notes.new": "Catatan baru",
  "mobile.notes.name": "Nama catatan",
  "mobile.notes.body": "Isi catatan",
  "mobile.notes.linkHint": "Tautkan ke catatan lain dengan [[nama catatan]].",
  "mobile.notes.graph": "Grafik",
  "mobile.notes.graphLabel": "Grafik catatan yang tertaut",
  "mobile.notes.fit": "Tampilkan semua catatan",
  "mobile.notes.error.save": "Tidak dapat menyimpan catatan.",
  "mobile.notes.offline": "Hubungkan ke server ini untuk melihat catatannya.",
  "mobile.notes.links": "Bertaut ke",
} as const satisfies PartialTranslation<typeof source>;
