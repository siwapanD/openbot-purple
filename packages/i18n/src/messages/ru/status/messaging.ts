import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/status/messaging";

export const messages = {
  "status.messaging.working": "Уже работаю…",
  "status.messaging.queued": "Ожидание: предыдущий запрос ещё выполняется. Ответ придёт сюда.",
  "status.messaging.busy": "В очереди слишком много запросов. Повторите попытку позже.",
  "status.messaging.requestRefused":
    "Сообщение от {name} не дошло до агента: в очереди было слишком много запросов. Отправьте его снова, когда агент освободится.",
  "status.messaging.failed": "Friday не смог завершить этот запрос. Подробности — на хосте Friday.",
  "status.messaging.noAnswer": "Friday завершил работу без письменного ответа.",
  "status.messaging.noAgent": "Пока нет агента, который мог бы здесь ответить. Добавьте Оркестратора Slack в Friday.",
  "status.messaging.delegated": "Над этим работает один из агентов. Ответ придёт сюда.",
  "status.messaging.delegatedBehindOtherWork":
    "Один из агентов возьмётся за это, когда закончит текущую работу. Ответ придёт сюда.",
  "status.messaging.delegatedTo": "Агент {agent} работает над этим. Ответ придёт сюда.",
  "status.messaging.delegatedToBusy":
    "Агент {agent} возьмётся за это, когда закончит текущую работу. Ответ придёт сюда.",
  "status.messaging.stopped": "Остановлено.",
  "status.messaging.stop": "Остановить",
  "status.messaging.approvalTitle": "Friday просит подтверждения, чтобы продолжить.",
  "status.messaging.approvalTitleTeammate": "Агент {agent} просит подтверждения, чтобы продолжить.",
  "status.messaging.approvalCommand": "Выполнить команду",
  "status.messaging.approvalFileChange": "Изменить файлы",
  "status.messaging.approvalPermissions": "Получить дополнительные разрешения",
  "status.messaging.approve": "Одобрить",
  "status.messaging.deny": "Отклонить",
  "status.messaging.approvedBy": "Одобрено: {user}.",
  "status.messaging.deniedBy": "Отклонено: {user}.",
  "status.messaging.answeredOnHost": "Отвечено на хосте Friday.",
  "status.messaging.requestInactive": "Этот запрос больше не активен.",
  "status.messaging.onlyRequester": "Это может сделать только {user}. Ответить также может хост Friday.",
  "status.messaging.hostOnly": "На этот запрос может ответить только хост Friday.",
  "status.messaging.filesSkipped": "Некоторые файлы не отправлены: {names}.",
  "status.messaging.orchestratorName": "Оркестратор Slack",
  "status.messaging.orchestratorTitle": "Отвечает в Slack и обращается к команде",
  "status.messaging.discordNoAgent":
    "Пока нет агента, который мог бы здесь ответить. Добавьте Оркестратора Discord в Friday.",
  "status.messaging.discordOrchestratorName": "Оркестратор Discord",
  "status.messaging.discordOrchestratorTitle": "Отвечает в Discord и обращается к команде",
  "status.messaging.integrationsSection": "Интеграции",
  "status.messaging.signInReceived": "Friday получил установку Slack. Эту вкладку можно закрыть.",
  "status.messaging.signInUnknown": "Friday не начинал эту установку Slack. Начните её заново в Friday.",
  "status.messaging.telegramNoAgent":
    "Пока нет агента, который мог бы здесь ответить. В Friday откройте Маркетплейс > Приложения > Telegram и нажмите «Добавить агента».",
  "status.messaging.telegramLinked":
    "Friday подключён к этому чату. Упомяните {bot} или ответьте на сообщение Friday, чтобы обратиться к агентам.",
  "status.messaging.telegramNotLinked":
    "Friday не подключён к этому чату. Чтобы подключить его, откройте приложение Friday, перейдите в Каталог → Приложения → Telegram и выберите «Добавить в группу» или «Открыть личный чат».",
  "status.messaging.telegramLinkTaken":
    "К этому чату подключён другой аккаунт Friday. Чтобы подключить его к вашему Friday, сначала отключите его в другом аккаунте: Каталог → Приложения → Telegram → «Отключить».",
  "status.messaging.telegramLinkLimit":
    "На этом сервере Friday уже максимальное число чатов Telegram. Чтобы подключить этот чат, отключите другой чат в Friday: Каталог → Приложения → Telegram.",
  "status.messaging.telegramLinkExpired":
    "Срок действия этой ссылки истёк, или она уже использована. В Friday перейдите в Каталог → Приложения → Telegram и снова выберите «Открыть личный чат» или «Добавить в группу».",
  "status.messaging.telegramLinkFailed":
    "Friday не удалось подключить этот чат. Подождите несколько минут. Затем в Friday перейдите в Каталог → Приложения → Telegram и снова выберите «Добавить в группу» или «Открыть личный чат».",
  "status.messaging.telegramLinkRefusedGroup":
    "Friday не удалось подключить эту группу. Возможные причины: срок действия ссылки истёк, на сервере Friday уже максимальное число чатов, или к этой группе подключён другой аккаунт Friday. В Friday перейдите в Каталог → Приложения → Telegram и снова выберите «Добавить в группу».",
  "status.messaging.telegramOrchestratorName": "Оркестратор Telegram",
  "status.messaging.telegramOrchestratorTitle": "Отвечает в Telegram и обращается к команде",
  "status.messaging.whatsappNoAgent":
    "Пока нет агента, который мог бы здесь ответить. Добавьте Оркестратора WhatsApp в Friday.",
  "status.messaging.whatsappApprovalMenu": "Ответьте 1, чтобы одобрить, или 2, чтобы отклонить.",
  "status.messaging.whatsappStopMenu": "Ответьте «stop», чтобы остановить.",
  "status.messaging.whatsappPairingCode":
    "Этот номер отвечает только людям, которым разрешил владелец. Передайте владельцу этот код: {code}",
  "status.messaging.whatsappPairingApproved": "Теперь вы можете отправлять запросы на этот номер.",
  "status.messaging.whatsappOwnChat": "Сообщение себе",
  "status.messaging.whatsappWelcomeOwn":
    "👋 *Friday подключён*\n\nПишите сюда, чтобы обратиться к своим агентам. WhatsApp Orchestrator отвечает сам или передаёт работу нужному агенту.\n\nОтправьте *stop*, чтобы остановить запрос.",
  "status.messaging.whatsappWelcomeDedicated":
    "👋 *Friday подключён*\n\nЛюди, которым вы разрешите в Friday, теперь могут писать на этот номер. Новый человек получит код: одобрите его в Friday в разделе «Запросы».\n\nОтправьте *stop*, чтобы остановить запрос.",
  "status.messaging.whatsappOtherOpenBot":
    "К этому номеру WhatsApp привязан ещё один Friday, поэтому вы можете получать два ответа. Чтобы это исправить, откройте «Связанные устройства» в WhatsApp на телефоне и выйдите из Friday, которым вы не пользуетесь.",
  "status.messaging.whatsappPaused":
    "Friday перестал отвечать здесь на 10 минут: за короткое время пришло слишком много сообщений. Если к этому номеру привязан ещё один Friday, откройте «Связанные устройства» в WhatsApp на телефоне и выйдите из Friday, которым вы не пользуетесь.",
  "status.messaging.whatsappNotDelivered": "WhatsApp не принял этот ответ, поэтому человек его не получил.",
  "status.messaging.whatsappPartlyDelivered":
    "WhatsApp принял этот ответ не полностью, поэтому человек получил только его часть.",
  "status.messaging.whatsappOrchestratorName": "Оркестратор WhatsApp",
  "status.messaging.whatsappOrchestratorTitle": "Отвечает в WhatsApp и обращается к команде",
} as const satisfies PartialTranslation<typeof source>;
