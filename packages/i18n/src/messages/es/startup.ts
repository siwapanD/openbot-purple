import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Friday no pudo iniciarse",
  "startup.failedBody":
    "{message}\n\nTus datos locales no se han restablecido ni sobrescrito. Consulta la guía de solución de problemas para recuperarlos.",
  "startup.damagedDataBody":
    "Los datos de Friday en este ordenador están dañados y Friday no puede abrirlos. Tus datos locales no se restablecieron ni se sobrescribieron.\n\nNo elimines la carpeta de datos de Friday. Haz una copia antes de volver a intentarlo. Si Friday no se abre después de varios intentos, muestra una ventana de recuperación. Allí puedes exportar el diagnóstico y enviar el archivo con tu informe.",
  "startup.archiveChangedTitle": "Se cambiaron archivos de Friday",
  "startup.archiveChangedBody":
    "Otro programa cambió el archivo app.asar de Friday. Friday funciona ahora, pero no se abrirá después de cerrarlo.\n\nPara repararlo, vuelve a instalar Friday. Tus datos locales se conservan.",
  "startup.archiveChangedDownload": "Descargar Friday",
  "startup.filesDamagedBody":
    "Algunos archivos de Friday están dañados o faltan.\n\nPara repararlo, vuelve a instalar Friday. Tus datos locales se conservan.",
  "startup.newerDataUpdatingTitle": "Actualizando Friday",
  "startup.newerDataUpdatingBody":
    "Una versión más reciente de Friday guardó tus datos. Friday instala la última versión y luego se abre de nuevo.\n\nTus datos locales no se restablecieron ni se sobrescribieron.",
  "startup.newerDataTitle": "Instala la última versión de Friday",
  "startup.newerDataBody":
    "Una versión más reciente de Friday guardó tus datos y esta versión ({version}) no puede abrirlos. Instala la última versión para abrir tus datos.\n\nTus datos locales no se restablecieron ni se sobrescribieron.",
  "startup.newerDataDownload": "Descargar Friday",
  "startup.newerDataGuide": "Abrir guía",
  "startup.newerDataQuit": "Salir",
  "startup.newerDataLoopTitle": "La última versión de Friday no se abrió",
  "startup.newerDataLoopBody":
    "Una versión más reciente de Friday guardó tus datos y esta versión ({version}) no puede abrirlos. Friday {loopVersion} se detuvo antes de abrirse varias veces seguidas, así que no se vuelve a instalar.\n\nInstala una versión más reciente que {loopVersion} cuando esté disponible. Para obtener ayuda, abre la guía.\n\nTus datos locales no se restablecieron ni se sobrescribieron.",
  "startup.newerDataReleases": "Ver versiones",
  "startup.windowBlockedTitle": "Friday no pudo abrir su ventana",
  "startup.windowBlockedBody":
    "Es probable que el software de seguridad de este ordenador haya detenido la ventana de Friday. Instala la última versión de Friday y vuelve a iniciarlo. Si Friday sigue sin abrirse, añade Friday.exe como aplicación de confianza en tu software de seguridad. El Control inteligente de aplicaciones de Seguridad de Windows no tiene un ajuste para esto.\n\nTus datos locales no se restablecieron ni se sobrescribieron.",
  "startup.windowBlockedUpdatingBody":
    "Es probable que el software de seguridad de este ordenador haya detenido la ventana de Friday. Friday instala la última versión y luego se abre de nuevo.\n\nTus datos locales no se restablecieron ni se sobrescribieron.",
  "startup.recoveryWindowTitle": "Recuperación de Friday",
  "startup.recoveryTitle": "Friday no se abrió",
  "startup.recoveryBody": {
    one: "Friday {version} se detuvo antes de abrirse, {count} vez seguida. Tus datos locales no se restablecieron ni se sobrescribieron.",
    other:
      "Friday {version} se detuvo antes de abrirse, {count} veces seguidas. Tus datos locales no se restablecieron ni se sobrescribieron.",
  },
  "startup.recoveryHint":
    "Vuelve a intentarlo o instala la última versión que se abrió. Para obtener ayuda, exporta el diagnóstico y envía el archivo con tu informe.",
  "startup.recoveryHintLatest":
    "Friday no encontró una versión anterior que pueda abrir tus datos. Vuelve a intentarlo o instala la última versión. Para obtener ayuda, exporta el diagnóstico y envía el archivo con tu informe.",
  "startup.recoveryHintDamagedData":
    "Los datos de Friday en este ordenador están dañados. Otra versión de Friday tampoco puede abrirlos. No elimines la carpeta de datos: ábrela y haz una copia. Después exporta el diagnóstico y envía el archivo con tu informe.",
  "startup.recoveryRetry": "Reintentar",
  "startup.recoveryPreviousVersion": "Descargar versión anterior",
  "startup.recoveryLatestVersion": "Descargar última versión",
  "startup.recoveryExportDiagnostics": "Exportar diagnóstico",
  "startup.recoveryOpenDataFolder": "Abrir carpeta de datos",
  "startup.recoveryQuit": "Salir",
  "startup.recoveryDiagnosticsSaved": "El archivo de diagnóstico se guardó.",
  "startup.recoveryActionFailed": "Friday no pudo realizar esta acción.",
  "startup.databaseCheckTitle": "Comprobando la base de datos",
  "startup.databaseCheckBody":
    "Friday comprueba tus datos antes de abrirse. Con una base de datos grande, esto puede tardar unos minutos.",
} as const satisfies PartialTranslation<typeof source>;
