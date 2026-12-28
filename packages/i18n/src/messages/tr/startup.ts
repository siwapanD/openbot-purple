import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Maverick açılamadı",
  "startup.failedBody":
    "{message}\n\nYerel verilerinize dokunulmadı, silinmedi ya da üzerine yazılmadı. Kurtarma adımları için sorun giderme rehberine göz atın.",
  "startup.damagedDataBody":
    "Bu bilgisayardaki Maverick verileri hasarlı ve Maverick bu verileri açamıyor. Yerel verileriniz sıfırlanmadı veya üzerine yazılmadı.\n\nMaverick veri klasörünü silmeyin. Yeniden denemeden önce klasörün bir kopyasını alın. Maverick birkaç denemeden sonra da açılmazsa bir kurtarma penceresi gösterir. Orada tanılamayı dışa aktarabilir ve dosyayı raporunuzla gönderebilirsiniz.",
  "startup.archiveChangedTitle": "Maverick dosyaları değiştirildi",
  "startup.archiveChangedBody":
    "Başka bir program Maverick’in app.asar dosyasını değiştirdi. Maverick şu an çalışıyor, ancak kapattıktan sonra açılmayacak.\n\nOnarmak için Maverick’i yeniden yükleyin. Yerel verileriniz korunur.",
  "startup.archiveChangedDownload": "Maverick’i indir",
  "startup.filesDamagedBody":
    "Bazı Maverick dosyaları hasarlı veya eksik.\n\nOnarmak için Maverick’i yeniden yükleyin. Yerel verileriniz korunur.",
  "startup.newerDataUpdatingTitle": "Maverick güncelleniyor",
  "startup.newerDataUpdatingBody":
    "Maverick’in daha yeni bir sürümü verilerinizi kaydetti. Maverick en son sürümü yüklüyor ve ardından yeniden açılacak.\n\nYerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
  "startup.newerDataTitle": "En son Maverick’i yükleyin",
  "startup.newerDataBody":
    "Maverick’in daha yeni bir sürümü verilerinizi kaydetti ve bu sürüm ({version}) onları açamıyor. Verilerinizi açmak için en son sürümü yükleyin.\n\nYerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
  "startup.newerDataDownload": "Maverick’i indir",
  "startup.newerDataGuide": "Kılavuzu aç",
  "startup.newerDataQuit": "Çık",
  "startup.newerDataLoopTitle": "En son Maverick açılmadı",
  "startup.newerDataLoopBody":
    "Maverick’in daha yeni bir sürümü verilerinizi kaydetti ve bu sürüm ({version}) onları açamıyor. Maverick {loopVersion} art arda birkaç kez açılmadan durdu, bu yüzden yeniden yüklenmiyor.\n\n{loopVersion} sürümünden daha yeni bir sürüm çıktığında onu yükleyin. Yardım almak için kılavuzu açın.\n\nYerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
  "startup.newerDataReleases": "Sürümleri göster",
  "startup.windowBlockedTitle": "Maverick penceresini açamadı",
  "startup.windowBlockedBody":
    "Bu bilgisayardaki güvenlik yazılımı muhtemelen Maverick penceresini durdurdu. Maverick'in en son sürümünü yükleyin, ardından yeniden başlatın. Maverick yine açılmazsa, güvenlik yazılımınızda Maverick.exe dosyasını güvenilir uygulama olarak ekleyin. Windows Güvenliği'ndeki Akıllı Uygulama Denetimi'nde bunun için bir ayar yoktur.\n\nYerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
  "startup.windowBlockedUpdatingBody":
    "Bu bilgisayardaki güvenlik yazılımı muhtemelen Maverick penceresini durdurdu. Maverick en son sürümü yüklüyor ve ardından yeniden açılacak.\n\nYerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
  "startup.recoveryWindowTitle": "Maverick kurtarma",
  "startup.recoveryTitle": "Maverick açılmadı",
  "startup.recoveryBody": {
    one: "Maverick {version}, açılmadan önce art arda {count} kez durdu. Yerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
    other:
      "Maverick {version}, açılmadan önce art arda {count} kez durdu. Yerel verileriniz sıfırlanmadı veya üzerine yazılmadı.",
  },
  "startup.recoveryHint":
    "Yeniden deneyin veya açılan son sürümü yükleyin. Yardım almak için tanılamayı dışa aktarın ve dosyayı raporunuzla gönderin.",
  "startup.recoveryHintLatest":
    "Maverick verilerinizi açabilen daha eski bir sürüm bulamadı. Yeniden deneyin veya en son sürümü yükleyin. Yardım almak için tanılamayı dışa aktarın ve dosyayı raporunuzla gönderin.",
  "startup.recoveryHintDamagedData":
    "Bu bilgisayardaki Maverick verileri hasarlı. Maverick'in başka bir sürümü de bu verileri açamaz. Veri klasörünü silmeyin: açın ve bir kopyasını alın. Ardından tanılamayı dışa aktarın ve dosyayı raporunuzla gönderin.",
  "startup.recoveryRetry": "Yeniden dene",
  "startup.recoveryPreviousVersion": "Önceki sürümü indir",
  "startup.recoveryLatestVersion": "En son sürümü indir",
  "startup.recoveryExportDiagnostics": "Tanılamayı dışa aktar",
  "startup.recoveryOpenDataFolder": "Veri klasörünü aç",
  "startup.recoveryQuit": "Çık",
  "startup.recoveryDiagnosticsSaved": "Tanılama dosyası kaydedildi.",
  "startup.recoveryActionFailed": "Maverick bu işlemi yapamadı.",
  "startup.databaseCheckTitle": "Veritabanı denetleniyor",
  "startup.databaseCheckBody":
    "Maverick açılmadan önce verilerinizi denetliyor. Büyük bir veritabanında bu birkaç dakika sürebilir.",
} as const satisfies PartialTranslation<typeof source>;
