import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/host";

export const messages = {
  "status.host.registered": "Этот Friday зарегистрирован, теперь к нему есть доступ через WebRTC.",
  "status.host.keyRotated": "Ключ сервера изменён. Связанные устройства остаются связанными.",
  "status.host.identityUpdated": "Идентификатор сервера изменён.",
  "status.host.starting": "Хост WebRTC запускается…",
  "status.host.ready": "Этот Friday готов к подключениям через WebRTC.",
  "status.host.readyEmailSubject": "Ваш сервер Friday готов",
  "status.host.readyEmailTitle": "Ваш сервер готов",
  "status.host.readyEmailInstructions":
    "Войдите в Friday с этим адресом электронной почты. Затем выберите {name} в списке серверов.",
  "status.host.readyEmailOpen": "Перейти в Friday",
  "status.host.readyEmailHelp": "Нужна помощь? Ответьте на это письмо.",
  "status.host.readyEmailFooter": "Вы получили это письмо, потому что заказали сервер с индивидуальной конфигурацией.",
  "status.host.signalLost": "Другие устройства сейчас не могут подключиться к этому Friday. Он подключается снова.",
  "status.host.stopping": "Перевод этого Friday в приватный режим…",
  "status.host.private": "Этот Friday закрыт для подключений.",
  "status.host.removed": "Этот Friday удалён из вашего аккаунта. Опубликуйте его снова, чтобы открыть доступ.",
} as const satisfies PartialTranslation<typeof source>;
