import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Não foi possível iniciar o Friday",
  "startup.failedBody":
    "{message}\n\nSeus dados locais não foram redefinidos nem sobrescritos. Consulte o guia de solução de problemas para ver as etapas de recuperação.",
  "startup.damagedDataBody":
    "Os dados do Friday neste computador estão danificados, e o Friday não consegue abri-los. Seus dados locais não foram redefinidos nem substituídos.\n\nNão exclua a pasta de dados do Friday. Faça uma cópia dela antes de tentar novamente. Se o Friday não abrir após várias tentativas, ele mostra uma janela de recuperação. Lá você pode exportar o diagnóstico e enviar o arquivo com seu relato.",
  "startup.archiveChangedTitle": "Arquivos do Friday foram alterados",
  "startup.archiveChangedBody":
    "Outro programa alterou o arquivo app.asar do Friday. O Friday funciona agora, mas não vai abrir depois que você fechá-lo.\n\nPara reparar, instale o Friday novamente. Seus dados locais são mantidos.",
  "startup.archiveChangedDownload": "Baixar Friday",
  "startup.filesDamagedBody":
    "Alguns arquivos do Friday estão danificados ou faltando.\n\nPara reparar, instale o Friday novamente. Seus dados locais são mantidos.",
  "startup.newerDataUpdatingTitle": "Atualizando o Friday",
  "startup.newerDataUpdatingBody":
    "Uma versão mais recente do Friday salvou seus dados. O Friday instala a versão mais recente e depois abre de novo.\n\nSeus dados locais não foram redefinidos nem substituídos.",
  "startup.newerDataTitle": "Instale o Friday mais recente",
  "startup.newerDataBody":
    "Uma versão mais recente do Friday salvou seus dados, e esta versão ({version}) não consegue abri-los. Instale a versão mais recente para abrir seus dados.\n\nSeus dados locais não foram redefinidos nem substituídos.",
  "startup.newerDataDownload": "Baixar Friday",
  "startup.newerDataGuide": "Abrir guia",
  "startup.newerDataQuit": "Sair",
  "startup.newerDataLoopTitle": "A versão mais recente do Friday não abriu",
  "startup.newerDataLoopBody":
    "Uma versão mais recente do Friday salvou seus dados, e esta versão ({version}) não consegue abri-los. O Friday {loopVersion} parou antes de abrir várias vezes seguidas, então ele não será instalado de novo.\n\nInstale uma versão mais recente que a {loopVersion} quando houver uma disponível. Para obter ajuda, abra o guia.\n\nSeus dados locais não foram redefinidos nem substituídos.",
  "startup.newerDataReleases": "Ver versões",
  "startup.windowBlockedTitle": "O Friday não conseguiu abrir a janela",
  "startup.windowBlockedBody":
    "Um software de segurança neste computador provavelmente parou a janela do Friday. Instale a versão mais recente do Friday e abra-o de novo. Se o Friday ainda não abrir, adicione o Friday.exe como aplicativo confiável no seu software de segurança. O Controle Inteligente de Aplicativos da Segurança do Windows não tem uma configuração para isso.\n\nSeus dados locais não foram redefinidos nem substituídos.",
  "startup.windowBlockedUpdatingBody":
    "Um software de segurança neste computador provavelmente parou a janela do Friday. O Friday instala a versão mais recente e depois abre de novo.\n\nSeus dados locais não foram redefinidos nem substituídos.",
  "startup.recoveryWindowTitle": "Recuperação do Friday",
  "startup.recoveryTitle": "O Friday não abriu",
  "startup.recoveryBody": {
    one: "O Friday {version} parou antes de abrir, {count} vez seguida. Seus dados locais não foram redefinidos nem substituídos.",
    other:
      "O Friday {version} parou antes de abrir, {count} vezes seguidas. Seus dados locais não foram redefinidos nem substituídos.",
  },
  "startup.recoveryHint":
    "Tente novamente ou instale a última versão que abriu. Para obter ajuda, exporte o diagnóstico e envie o arquivo com seu relato.",
  "startup.recoveryHintLatest":
    "O Friday não encontrou uma versão anterior que consiga abrir seus dados. Tente novamente ou instale a versão mais recente. Para obter ajuda, exporte o diagnóstico e envie o arquivo com seu relato.",
  "startup.recoveryHintDamagedData":
    "Os dados do Friday neste computador estão danificados. Outra versão do Friday também não consegue abri-los. Não exclua a pasta de dados: abra-a e faça uma cópia. Depois exporte o diagnóstico e envie o arquivo com seu relato.",
  "startup.recoveryRetry": "Tentar de novo",
  "startup.recoveryPreviousVersion": "Baixar versão anterior",
  "startup.recoveryLatestVersion": "Baixar versão mais recente",
  "startup.recoveryExportDiagnostics": "Exportar diagnóstico",
  "startup.recoveryOpenDataFolder": "Abrir pasta de dados",
  "startup.recoveryQuit": "Sair",
  "startup.recoveryDiagnosticsSaved": "O arquivo de diagnóstico foi salvo.",
  "startup.recoveryActionFailed": "O Friday não conseguiu fazer esta ação.",
  "startup.databaseCheckTitle": "Verificando o banco de dados",
  "startup.databaseCheckBody":
    "O Friday verifica seus dados antes de abrir. Com um banco de dados grande, isso pode levar alguns minutos.",
} as const satisfies PartialTranslation<typeof source>;
