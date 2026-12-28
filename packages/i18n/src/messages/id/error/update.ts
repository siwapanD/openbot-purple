import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/update";

export const messages = {
  "error.update.unsupported": "Pembaruan tersedia di versi desktop yang terinstal.",
  "error.update.notReady": "Belum ada pembaruan yang siap diinstal.",
  "error.update.restartFailed": "Maverick gagal dimulai ulang untuk menginstal pembaruan.",
  "error.update.downloadStalled": "Unduhan pembaruan berhenti merespons. Coba lagi.",
  "error.update.downloadStopped": "Unduhan pembaruan terhenti. Periksa koneksi internet, lalu coba lagi.",
  "error.update.installFailed": "Gagal menginstal pembaruan. Tutup dan buka kembali Maverick, lalu coba lagi.",
  "error.update.notInstalled":
    "Pembaruan tidak terinstal saat terakhir kali dimulai ulang. Mulai ulang untuk mencoba lagi.",
  "error.update.notInstalledAgain":
    "Pembaruan kembali gagal diinstal. Mulai ulang untuk membuka halaman unduhan dan instal Maverick dari sana.",
  "error.update.needsAdministrator":
    "Maverick gagal menginstal pembaruan secara otomatis karena macOS meminta kata sandi administrator untuk mengganti Maverick. Klik Mulai ulang di komputer ini, lalu masukkan kata sandi.",
  "error.update.downloadFailed": "Gagal mengunduh pembaruan. Coba lagi.",
  "error.update.signatureNotConfirmed":
    "Maverick gagal memverifikasi pembaruan. Coba lagi. Jika kesalahan berlanjut, unduh Maverick dari openbot.run/download.",
  "error.update.macSignatureRejected":
    "macOS gagal memverifikasi tanda tangan pembaruan. Unduh Maverick dari openbot.run/download dan instal secara manual.",
  "error.update.checkFailed": "Gagal memeriksa pembaruan. Coba lagi.",
  "error.update.checkStalled": "Pemeriksaan pembaruan berhenti merespons. Coba lagi.",
  "error.update.checkOffline": "Gagal menghubungi layanan pembaruan. Periksa koneksi internet Anda, lalu coba lagi.",
  "error.update.checkUnavailable":
    "Layanan pembaruan tidak merespons. Maverick akan mencoba lagi secara otomatis dalam beberapa menit.",
  "error.update.checkNoRelease":
    "Tidak ditemukan pembaruan yang dipublikasikan untuk platform ini. Maverick akan mencoba lagi secara otomatis dalam beberapa menit.",
  "error.update.managedByNix": "Nix menginstal pembaruan untuk salinan Maverick ini. Perbarui dengan Nix.",
  "error.update.managedByHost":
    "Host menginstal pembaruan di Mac ini. Pembaruan tetap siap hingga host menjalankan pemeliharaan.",
  "error.update.siblingSession":
    "Sesi Maverick lain masih berjalan dari aplikasi ini. Hentikan Maverick di semua akun pengguna macOS lain terlebih dahulu, lalu instal pembaruan lagi.",
  "error.update.siblingSessionSameAccount":
    "Proses Maverick lain masih berjalan di akun pengguna ini. Tutup proses itu, lalu instal pembaruan lagi.",
  "error.update.siblingCheckFailed": "Gagal memverifikasi sesi Maverick lain. Coba lagi sebelum menginstal.",
  "error.update.readOnlyLocation":
    "Maverick tidak dapat menginstal pembaruan dari lokasi ini. Tutup Maverick. Di Finder, seret Maverick ke folder Aplikasi. Jika sudah ada di sana, seret keluar lalu masukkan kembali. Buka Maverick dan instal pembaruan lagi.",
  "error.update.appImageMissing":
    "Maverick tidak dapat menginstal pembaruan karena file AppImage-nya dipindahkan, diganti namanya, atau diganti dengan file lain. Tutup Maverick, lalu buka kembali file AppImage.",
  "error.update.appImageReadOnly":
    "Maverick tidak dapat menginstal pembaruan di folder tempat file AppImage-nya berada. Tutup Maverick, pindahkan file AppImage ke salah satu folder di dalam folder utama Anda, lalu buka file itu dan instal pembaruan lagi.",
  "error.update.remoteDisabled": "Pembaruan dari admin server dinonaktifkan di komputer ini.",
  "error.update.restartStarted": "Maverick sedang dimulai ulang untuk menginstal pembaruan.",
  "error.update.alreadyRestarting": "Maverick sedang dimulai ulang.",
} as const satisfies PartialTranslation<typeof source>;
