import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Maverick gagal dimulai",
  "startup.failedBody":
    "{message}\n\nData lokal Anda tidak direset atau ditimpa. Lihat langkah pemulihan di panduan pemecahan masalah.",
  "startup.damagedDataBody":
    "Data Maverick di komputer ini rusak dan Maverick tidak dapat membukanya. Data lokal Anda tidak direset atau ditimpa.\n\nJangan hapus folder data Maverick. Buat salinan folder sebelum mencoba lagi. Jika Maverick tidak terbuka setelah beberapa kali dicoba, jendela pemulihan akan muncul. Di sana Anda dapat mengekspor data diagnostik dan mengirim filenya bersama laporan Anda.",
  "startup.archiveChangedTitle": "File Maverick berubah",
  "startup.archiveChangedBody":
    "Program lain mengubah file app.asar milik Maverick. Maverick masih berjalan, tetapi tidak akan bisa dibuka lagi setelah Anda keluar.\n\nUntuk memperbaiki Maverick, pasang ulang aplikasinya. Data lokal Anda tetap tersimpan.",
  "startup.archiveChangedDownload": "Unduh Maverick",
  "startup.filesDamagedBody":
    "Beberapa file Maverick rusak atau hilang.\n\nUntuk memperbaiki Maverick, pasang ulang aplikasinya. Data lokal Anda tetap tersimpan.",
  "startup.newerDataUpdatingTitle": "Memperbarui Maverick",
  "startup.newerDataUpdatingBody":
    "Versi Maverick yang lebih baru menyimpan data Anda. Maverick akan memasang versi terbaru, lalu terbuka kembali.\n\nData lokal Anda tidak direset atau ditimpa.",
  "startup.newerDataTitle": "Pasang Maverick terbaru",
  "startup.newerDataBody":
    "Versi Maverick yang lebih baru menyimpan data Anda dan versi ini ({version}) tidak dapat membukanya. Pasang versi terbaru untuk membuka data Anda.\n\nData lokal Anda tidak direset atau ditimpa.",
  "startup.newerDataDownload": "Unduh Maverick",
  "startup.newerDataGuide": "Buka panduan",
  "startup.newerDataQuit": "Keluar",
  "startup.newerDataLoopTitle": "Maverick terbaru gagal dibuka",
  "startup.newerDataLoopBody":
    "Versi Maverick yang lebih baru menyimpan data Anda dan versi ini ({version}) tidak dapat membukanya. Maverick {loopVersion} berhenti sebelum terbuka beberapa kali berturut-turut sehingga tidak dipasang ulang.\n\nPasang versi yang lebih baru dari {loopVersion} saat tersedia. Untuk mendapatkan bantuan, buka panduan.\n\nData lokal Anda tidak direset atau ditimpa.",
  "startup.newerDataReleases": "Tampilkan rilis",
  "startup.windowBlockedTitle": "Maverick gagal membuka jendelanya",
  "startup.windowBlockedBody":
    "Perangkat lunak keamanan di komputer ini mungkin memblokir jendela Maverick. Pasang Maverick versi terbaru, lalu jalankan kembali. Jika Maverick masih tidak terbuka, tambahkan Maverick.exe sebagai aplikasi tepercaya di perangkat lunak keamanan Anda. Smart App Control di Windows Security tidak menyediakan pengaturan ini.\n\nData lokal Anda tidak direset atau ditimpa.",
  "startup.windowBlockedUpdatingBody":
    "Perangkat lunak keamanan di komputer ini mungkin memblokir jendela Maverick. Maverick akan memasang versi terbaru, lalu terbuka kembali.\n\nData lokal Anda tidak direset atau ditimpa.",
  "startup.recoveryWindowTitle": "Pemulihan Maverick",
  "startup.recoveryTitle": "Maverick gagal dibuka",
  "startup.recoveryBody": {
    other:
      "Maverick {version} berhenti sebelum terbuka sebanyak {count} kali berturut-turut. Data lokal Anda tidak direset atau ditimpa.",
  },
  "startup.recoveryHint":
    "Coba lagi atau pasang versi terakhir yang berhasil dibuka. Untuk mendapatkan bantuan, ekspor data diagnostik dan kirim filenya bersama laporan Anda.",
  "startup.recoveryHintLatest":
    "Maverick tidak menemukan versi lama yang dapat membuka data Anda. Coba lagi atau pasang versi terbaru. Untuk mendapatkan bantuan, ekspor data diagnostik dan kirim filenya bersama laporan Anda.",
  "startup.recoveryHintDamagedData":
    "Data Maverick di komputer ini rusak. Versi Maverick lain juga tidak dapat membukanya. Jangan hapus folder data. Buka folder itu dan buat salinan. Lalu ekspor data diagnostik dan kirim filenya bersama laporan Anda.",
  "startup.recoveryRetry": "Coba lagi",
  "startup.recoveryPreviousVersion": "Unduh versi sebelumnya",
  "startup.recoveryLatestVersion": "Unduh versi terbaru",
  "startup.recoveryExportDiagnostics": "Ekspor data diagnostik",
  "startup.recoveryOpenDataFolder": "Buka folder data",
  "startup.recoveryQuit": "Keluar",
  "startup.recoveryDiagnosticsSaved": "File diagnostik disimpan.",
  "startup.recoveryActionFailed": "Maverick gagal melakukan tindakan ini.",
  "startup.databaseCheckTitle": "Memeriksa basis data",
  "startup.databaseCheckBody":
    "Maverick memeriksa data Anda sebelum dibuka. Untuk basis data besar, proses ini dapat memakan waktu beberapa menit.",
} as const satisfies PartialTranslation<typeof source>;
