import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/messaging";

export const messages = {
  "messaging.help.invalid_token":
    "Slack tidak lagi menerima Maverick di ruang kerja ini. Instalasi Maverick mungkin sudah dihapus. Hubungkan kembali ruang kerja.",
  "messaging.help.secret_storage_unavailable":
    "Maverick tidak dapat membaca token yang tersimpan di komputer ini. Putuskan koneksi ruang kerja, lalu hubungkan kembali.",
  "messaging.help.relay_unavailable":
    "Maverick tidak dapat menerima peristiwa Slack di komputer ini. Masuk, beri nama komputer ini di Pengaturan server, dan biarkan Maverick tetap terbuka.",
  "messaging.help.not_linked":
    "Ruang kerja ini belum ditautkan ke server ini. Pilih Hubungkan kembali untuk menautkannya.",
  "messaging.discordHelp.invalid_token":
    "Discord tidak lagi menerima Maverick di server Discord ini. Maverick mungkin sudah dihapus. Hubungkan kembali server Discord.",
  "messaging.discordHelp.secret_storage_unavailable":
    "Maverick tidak dapat membaca token yang tersimpan di komputer ini. Putuskan koneksi server Discord, lalu hubungkan kembali.",
  "messaging.discordHelp.relay_unavailable":
    "Maverick tidak dapat menerima peristiwa Discord di komputer ini. Masuk, beri nama komputer ini di Pengaturan server, dan biarkan Maverick tetap terbuka.",
  "messaging.discordHelp.not_linked":
    "Server Discord ini belum ditautkan ke server Maverick ini. Pilih Hubungkan kembali untuk menautkannya.",
} as const satisfies PartialTranslation<typeof source>;
