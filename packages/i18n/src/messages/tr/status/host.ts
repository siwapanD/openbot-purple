import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "Bu Friday, WebRTC üzerinden erişim için kaydedildi.",
  "status.host.keyRotated": "Sunucu anahtarı değiştirildi. Eşlenmiş cihazlar eşli kalır.",
  "status.host.identityUpdated": "Sunucunun kimliği yenilendi.",
  "status.host.starting": "WebRTC ana makinesi açılıyor…",
  "status.host.ready": "Bu Friday, WebRTC bağlantılarını kabul etmeye hazır.",
  "status.host.signalLost": "Diğer cihazlar şu anda bu Friday'a ulaşamıyor. Yeniden bağlanıyor.",
  "status.host.stopping": "Bu Friday özel yapılıyor…",
  "status.host.private": "Bu Friday özel.",
  "status.host.removed": "Bu Friday hesabınızdan kaldırıldı. Paylaşmak için yeniden yayımlayın.",
} as const satisfies PartialTranslation<typeof source>;
