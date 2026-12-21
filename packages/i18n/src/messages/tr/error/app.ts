import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/app";

export const messages = {
  "error.app.externalLinkProtocol": "Yalnızca HTTP(S) bağlantıları harici tarayıcıda açılabilir.",
  "error.app.notificationsUnsupported": "Masaüstü bildirimleri bu sistemde desteklenmiyor.",
  "error.app.notificationSettingsMissing": "Bu sistemde bildirim ayarları sayfası yok.",
  "error.app.notReady": "Friday henüz hazır değil.",
  "error.app.macSecureStorageUnavailable": "macOS güvenli depolaması mevcut değil.",
  "error.app.secretStorageUnavailable": "Sistem sır depolaması kullanılamıyor.",
  "error.app.remoteIdentityUnavailable": "Uzak ana makinenin kimlik bilgisine ulaşılamıyor.",
  "error.app.iceServersMissing": "Uzak Signal ICE sunucularını henüz vermedi.",
  "error.app.finishLocalTest": "Ekran değiştirmeden önce yerel testi tamamlayın.",
  "error.app.windowBlockedBySecuritySoftware":
    "Bu bilgisayardaki güvenlik yazılımı muhtemelen Friday penceresini durdurdu. Güvenlik yazılımınızda, örneğin Kaspersky'de, Friday.exe dosyasını güvenilir uygulama olarak ekleyin. Ardından Friday'u yeniden başlatın.",
} as const satisfies PartialTranslation<typeof source>;
