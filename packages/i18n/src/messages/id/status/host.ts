import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "Maverick ini telah didaftarkan untuk akses WebRTC.",
  "status.host.keyRotated": "Kunci server berubah. Perangkat tidak perlu dipasangkan ulang.",
  "status.host.identityUpdated": "Identitas server diperbarui.",
  "status.host.starting": "Memulai host WebRTC…",
  "status.host.ready": "Maverick ini siap menerima koneksi WebRTC.",
  "status.host.readyEmailSubject": "Server Maverick Anda siap",
  "status.host.readyEmailTitle": "Server Anda siap",
  "status.host.readyEmailInstructions":
    "Masuk ke Maverick dengan alamat email ini. Lalu pilih {name} dari daftar server Anda.",
  "status.host.readyEmailOpen": "Buka Maverick",
  "status.host.readyEmailHelp": "Perlu bantuan? Balas email ini.",
  "status.host.readyEmailFooter": "Anda menerima email ini karena memesan server khusus.",
  "status.host.signalLost":
    "Perangkat lain belum dapat menjangkau Maverick ini. Maverick sedang menghubungkan kembali.",
  "status.host.stopping": "Menjadikan Maverick ini pribadi…",
  "status.host.private": "Maverick ini bersifat pribadi.",
  "status.host.removed": "Maverick ini telah dihapus dari akun Anda. Publikasikan lagi untuk membagikannya.",
} as const satisfies PartialTranslation<typeof source>;
