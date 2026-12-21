import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/startup";

export const messages = {
  "startup.failedTitle": "Friday לא הצליח להיפתח",
  "startup.failedBody":
    "{message}\n\nהנתונים המקומיים שלך לא אופסו ולא נדרסו. בצעדי השחזור שבמדריך לפתרון בעיות אפשר לקרוא איך להמשיך.",
  "startup.damagedDataBody":
    "הנתונים של Friday במחשב הזה פגומים, ו-Friday לא יכול לפתוח אותם. הנתונים המקומיים שלך לא אופסו ולא נדרסו.\n\nאל תמחק את תיקיית הנתונים של Friday. צור ממנה עותק לפני שתנסה שוב. אם Friday לא נפתח אחרי כמה ניסיונות, הוא מציג חלון שחזור. שם אפשר לייצא את נתוני האבחון ולשלוח את הקובץ עם הדיווח שלך.",
  "startup.archiveChangedTitle": "קובצי Friday שונו",
  "startup.archiveChangedBody":
    "תוכנה אחרת שינתה את קובץ Friday app.asar. Friday פועל כעת, אך לא ייפתח לאחר היציאה ממנו.\n\nכדי לתקן את Friday, יש להתקין אותו מחדש. הנתונים המקומיים נשמרים.",
  "startup.archiveChangedDownload": "הורדת Friday",
  "startup.filesDamagedBody":
    "חלק מקובצי Friday פגומים או חסרים.\n\nכדי לתקן את Friday, יש להתקין אותו מחדש. הנתונים המקומיים נשמרים.",
  "startup.newerDataUpdatingTitle": "Friday מתעדכן",
  "startup.newerDataUpdatingBody":
    "גרסה חדשה יותר של Friday שמרה את הנתונים שלך. Friday מתקין את הגרסה האחרונה ואז נפתח מחדש.\n\nהנתונים המקומיים שלך לא אופסו ולא נדרסו.",
  "startup.newerDataTitle": "התקנת Friday העדכני ביותר",
  "startup.newerDataBody":
    "גרסה חדשה יותר של Friday שמרה את הנתונים שלך, והגרסה הזו ({version}) אינה יכולה לפתוח אותם. יש להתקין את הגרסה האחרונה כדי לפתוח את הנתונים.\n\nהנתונים המקומיים שלך לא אופסו ולא נדרסו.",
  "startup.newerDataDownload": "הורדת Friday",
  "startup.newerDataGuide": "פתיחת המדריך",
  "startup.newerDataQuit": "יציאה",
  "startup.newerDataLoopTitle": "הגרסה האחרונה של Friday לא נפתחה",
  "startup.newerDataLoopBody":
    "גרסה חדשה יותר של Friday שמרה את הנתונים שלך, והגרסה הזו ({version}) אינה יכולה לפתוח אותם. Friday {loopVersion} נעצר לפני שנפתח כמה פעמים ברצף, ולכן הוא לא יותקן שוב.\n\nיש להתקין גרסה חדשה יותר מ-{loopVersion} כשתהיה זמינה. לקבלת עזרה, יש לפתוח את המדריך.\n\nהנתונים המקומיים שלך לא אופסו ולא נדרסו.",
  "startup.newerDataReleases": "הצגת הגרסאות",
  "startup.windowBlockedTitle": "Friday לא הצליח לפתוח את החלון שלו",
  "startup.windowBlockedBody":
    "כנראה שתוכנת אבטחה במחשב הזה עצרה את החלון של Friday. יש להתקין את הגרסה האחרונה של Friday ולהפעיל אותו שוב. אם Friday עדיין לא נפתח, יש להוסיף את Friday.exe כאפליקציה מהימנה בתוכנת האבטחה. לבקרת אפליקציות חכמה באבטחת Windows אין הגדרה לכך.\n\nהנתונים המקומיים שלך לא אופסו ולא נדרסו.",
  "startup.windowBlockedUpdatingBody":
    "כנראה שתוכנת אבטחה במחשב הזה עצרה את החלון של Friday. Friday מתקין את הגרסה האחרונה ואז נפתח מחדש.\n\nהנתונים המקומיים שלך לא אופסו ולא נדרסו.",
  "startup.recoveryWindowTitle": "שחזור Friday",
  "startup.recoveryTitle": "Friday לא נפתח",
  "startup.recoveryBody": {
    one: "Friday {version} נעצר לפני שנפתח, פעם אחת ({count}). הנתונים המקומיים שלך לא אופסו ולא נדרסו.",
    two: "Friday {version} נעצר לפני שנפתח, פעמיים ברצף ({count}). הנתונים המקומיים שלך לא אופסו ולא נדרסו.",
    other: "Friday {version} נעצר לפני שנפתח, {count} פעמים ברצף. הנתונים המקומיים שלך לא אופסו ולא נדרסו.",
  },
  "startup.recoveryHint":
    "נסה שוב, או התקן את הגרסה האחרונה שנפתחה. לקבלת עזרה, ייצא את נתוני האבחון ושלח את הקובץ עם הדיווח שלך.",
  "startup.recoveryHintLatest":
    "Friday לא מצא גרסה קודמת שיכולה לפתוח את הנתונים שלך. נסה שוב, או התקן את הגרסה האחרונה. לקבלת עזרה, ייצא את נתוני האבחון ושלח את הקובץ עם הדיווח שלך.",
  "startup.recoveryHintDamagedData":
    "הנתונים של Friday במחשב הזה פגומים. גם גרסה אחרת של Friday לא יכולה לפתוח אותם. אל תמחק את תיקיית הנתונים: פתח אותה וצור עותק. אחר כך ייצא את נתוני האבחון ושלח את הקובץ עם הדיווח שלך.",
  "startup.recoveryRetry": "נסה שוב",
  "startup.recoveryPreviousVersion": "הורדת הגרסה הקודמת",
  "startup.recoveryLatestVersion": "הורדת הגרסה האחרונה",
  "startup.recoveryExportDiagnostics": "ייצוא אבחון",
  "startup.recoveryOpenDataFolder": "פתיחת תיקיית הנתונים",
  "startup.recoveryQuit": "יציאה",
  "startup.recoveryDiagnosticsSaved": "קובץ האבחון נשמר.",
  "startup.recoveryActionFailed": "Friday לא הצליח לבצע את הפעולה הזו.",
  "startup.databaseCheckTitle": "בודק את מסד הנתונים",
  "startup.databaseCheckBody": "Friday בודק את הנתונים שלך לפני שהוא נפתח. במסד נתונים גדול זה עלול להימשך כמה דקות.",
} as const satisfies PartialTranslation<typeof source>;
