import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/messaging";

export const messages = {
  "status.messaging.working": "Sedang dikerjakan…",
  "status.messaging.queued": "Menunggu permintaan sebelumnya selesai. Jawaban akan muncul di sini.",
  "status.messaging.busy": "Terlalu banyak permintaan yang menunggu. Coba lagi nanti.",
  "status.messaging.requestRefused":
    "Pesan dari {name} tidak sampai ke agen karena terlalu banyak permintaan yang menunggu. Kirim ulang saat agen sudah senggang.",
  "status.messaging.failed": "Friday gagal menyelesaikan permintaan ini. Detailnya tersedia di host Friday.",
  "status.messaging.stalled":
    "Agen tidak menunjukkan kemajuan dalam waktu lama sehingga Friday mengakhiri permintaan ini. Kirim ulang pesan.",
  "status.messaging.noAnswer": "Friday selesai tanpa jawaban tertulis.",
  "status.messaging.noAgent": "Belum ada agen yang dapat menjawab di sini. Tambahkan Slack Orchestrator di Friday.",
  "status.messaging.delegated": "Rekan tim sedang mengerjakannya. Jawaban akan muncul di sini.",
  "status.messaging.delegatedBehindOtherWork":
    "Rekan tim akan mulai setelah menyelesaikan pekerjaan saat ini. Jawaban akan muncul di sini.",
  "status.messaging.delegatedTo": "Rekan tim {agent} sedang mengerjakannya. Jawaban akan muncul di sini.",
  "status.messaging.delegatedToBusy":
    "Rekan tim {agent} akan mulai setelah menyelesaikan pekerjaan saat ini. Jawaban akan muncul di sini.",
  "status.messaging.stopped": "Dihentikan.",
  "status.messaging.stop": "Hentikan",
  "status.messaging.approvalTitle": "Friday meminta persetujuan untuk melanjutkan.",
  "status.messaging.approvalTitleTeammate": "Rekan tim {agent} meminta persetujuan untuk melanjutkan.",
  "status.messaging.approvalCommand": "Jalankan perintah",
  "status.messaging.approvalFileChange": "Ubah file",
  "status.messaging.approvalPermissions": "Dapatkan izin tambahan",
  "status.messaging.approve": "Setujui",
  "status.messaging.deny": "Tolak",
  "status.messaging.approvedBy": "Disetujui oleh {user}.",
  "status.messaging.deniedBy": "Ditolak oleh {user}.",
  "status.messaging.answeredOnHost": "Dijawab di host Friday.",
  "status.messaging.requestInactive": "Permintaan ini sudah tidak aktif.",
  "status.messaging.onlyRequester": "Hanya {user} yang dapat melakukannya. Host Friday juga dapat menjawab.",
  "status.messaging.hostOnly": "Hanya host Friday yang dapat menjawab permintaan ini.",
  "status.messaging.filesSkipped": "Beberapa file tidak terkirim: {names}.",
  "status.messaging.orchestratorName": "Slack Orchestrator",
  "status.messaging.orchestratorTitle": "Membalas di Slack dan bertanya kepada tim",
  "status.messaging.discordNoAgent":
    "Belum ada agen yang dapat menjawab di sini. Tambahkan Discord Orchestrator di Friday.",
  "status.messaging.discordOrchestratorName": "Discord Orchestrator",
  "status.messaging.discordOrchestratorTitle": "Membalas di Discord dan bertanya kepada tim",
  "status.messaging.integrationsSection": "Integrasi",
  "status.messaging.signInReceived": "Friday menerima instalasi Slack. Anda dapat menutup tab ini.",
  "status.messaging.signInUnknown": "Friday tidak memulai instalasi Slack ini. Mulai lagi di Friday.",
  "status.messaging.telegramNoAgent":
    "Belum ada agen yang dapat menjawab di sini. Di Friday, buka Marketplace > Aplikasi > Telegram dan klik Tambahkan agen.",
  "status.messaging.telegramLinked":
    "Friday terhubung ke obrolan ini. Sebut {bot} atau balas pesan Friday untuk bertanya kepada agen.",
  "status.messaging.telegramNotLinked":
    "Friday belum terhubung ke obrolan ini. Untuk menghubungkannya, buka aplikasi Friday, buka Marketplace → Aplikasi → Telegram, lalu pilih Tambahkan ke grup atau Buka obrolan langsung.",
  "status.messaging.telegramLinkTaken":
    "Akun Friday lain terhubung ke obrolan ini. Untuk menghubungkannya ke Friday Anda, putuskan dahulu koneksi di akun lain melalui Marketplace → Aplikasi → Telegram → Putuskan koneksi.",
  "status.messaging.telegramLinkLimit":
    "Jumlah obrolan Telegram di server Friday ini sudah mencapai batas. Untuk menghubungkan obrolan ini, putuskan koneksi obrolan lain di Friday melalui Marketplace → Aplikasi → Telegram.",
  "status.messaging.telegramLinkExpired":
    "Tautan ini kedaluwarsa atau sudah digunakan. Di Friday, buka Marketplace → Aplikasi → Telegram dan pilih lagi Buka obrolan langsung atau Tambahkan ke grup.",
  "status.messaging.telegramLinkFailed":
    "Friday gagal menghubungkan obrolan ini. Tunggu beberapa menit. Lalu di Friday, buka Marketplace → Aplikasi → Telegram dan pilih lagi Tambahkan ke grup atau Buka obrolan langsung.",
  "status.messaging.telegramLinkRefusedGroup":
    "Friday gagal menghubungkan grup ini. Tautan mungkin kedaluwarsa, jumlah obrolan di server Friday sudah mencapai batas, atau akun Friday lain terhubung ke grup ini. Di Friday, buka Marketplace → Aplikasi → Telegram dan pilih Tambahkan ke grup lagi.",
  "status.messaging.telegramOrchestratorName": "Telegram Orchestrator",
  "status.messaging.telegramOrchestratorTitle": "Membalas di Telegram dan bertanya kepada tim",
  "status.messaging.whatsappGroupFailed": "Saya gagal menyelesaikan permintaan Anda.",
  "status.messaging.whatsappNoAgent":
    "Belum ada agen yang dapat menjawab di sini. Tambahkan WhatsApp Orchestrator di Friday.",
  "status.messaging.whatsappApprovalMenu": "Balas 1 untuk menyetujui atau 2 untuk menolak.",
  "status.messaging.whatsappStopMenu": "Balas stop untuk menghentikan.",
  "status.messaging.whatsappPairingCode":
    "Nomor ini hanya menjawab orang yang diizinkan pemiliknya. Berikan kode ini kepada pemilik: {code}",
  "status.messaging.whatsappPairingApproved": "Anda kini dapat mengirim permintaan ke nomor ini.",
  "status.messaging.whatsappOwnChat": "Kirim pesan ke diri sendiri",
  "status.messaging.whatsappWelcomeOwn":
    "👋 *Friday terhubung*\n\nTulis di sini untuk bertanya kepada agen Anda. WhatsApp Orchestrator akan menjawab atau menyerahkan pekerjaan kepada agen yang sesuai.\n\nKirim *stop* untuk menghentikan permintaan.",
  "status.messaging.whatsappWelcomeDedicated":
    "👋 *Friday terhubung*\n\nOrang yang Anda izinkan di Friday kini dapat mengirim pesan ke nomor ini. Orang baru akan menerima kode. Setujui kode itu di bagian Permintaan di Friday.\n\nKirim *stop* untuk menghentikan permintaan.",
  "status.messaging.whatsappOtherOpenBot":
    "Friday lain tertaut ke nomor WhatsApp ini sehingga Anda mungkin menerima dua jawaban. Untuk mengatasinya, buka Perangkat tertaut di WhatsApp pada ponsel Anda dan keluarkan Friday yang tidak Anda gunakan.",
  "status.messaging.whatsappPaused":
    "Friday berhenti menjawab di sini selama 10 menit karena terlalu banyak pesan masuk dalam waktu singkat. Jika Friday lain tertaut ke nomor ini, buka Perangkat tertaut di WhatsApp pada ponsel Anda dan keluarkan Friday yang tidak Anda gunakan.",
  "status.messaging.whatsappNotDelivered":
    "WhatsApp tidak menerima jawaban ini sehingga penerima tidak mendapatkannya.",
  "status.messaging.whatsappPartlyDelivered":
    "WhatsApp tidak menerima seluruh jawaban ini sehingga penerima hanya mendapatkan sebagian.",
  "status.messaging.whatsappOrchestratorName": "WhatsApp Orchestrator",
  "status.messaging.whatsappOrchestratorTitle": "Membalas di WhatsApp dan bertanya kepada tim",
} as const satisfies PartialTranslation<typeof source>;
