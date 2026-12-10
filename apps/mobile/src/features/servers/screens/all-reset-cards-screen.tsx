import { useLocalSearchParams } from "expo-router";
import { Typography } from "heroui-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ProviderMark } from "@/features/servers/components/provider-mark";
import { PLAN_LIMIT_RESET_FORMAT, planLimitName, usePlanLimits } from "@/features/servers/model/plan-limits";
import { orderedResetCards } from "@/features/servers/model/reset-card-order";
import { SettingsContent, SettingsNote, SettingsSection } from "@/features/settings/components/settings-content";
import { useText } from "@/shared/lib/text";

export function AllResetCardsScreen() {
  const { t, format } = useText();
  const { serverId } = useLocalSearchParams<{ serverId: string }>();
  const { rows, accounts, loading } = usePlanLimits(serverId);
  const cards = orderedResetCards(rows);
  const recommended = rows.find((row) => row.routerAccount?.resetCards?.recommended);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <SettingsContent>
      <SettingsSection title={t("mobile.server.planLimits.resetCards.all")}>
        <SettingsNote>{t("mobile.server.planLimits.resetCards.listed", { count: cards.length })}</SettingsNote>
        <SettingsNote>{t("mobile.server.planLimits.resetCards.orderHint")}</SettingsNote>
        <SettingsNote>
          {recommended
            ? `${planLimitName(recommended, accounts, t)} · ${t("mobile.server.planLimits.resetCards.recommended")}`
            : t("mobile.server.planLimits.resetCards.wait")}
        </SettingsNote>
      </SettingsSection>
      {!loading && cards.length === 0 ? (
        <SettingsNote>
          {t(
            rows.some((row) => row.routerAccount?.resetCards?.available === 0)
              ? "mobile.server.planLimits.resetCards.empty"
              : "mobile.server.planLimits.resetCards.unknown",
          )}
        </SettingsNote>
      ) : null}
      <SettingsSection>
        {cards.map(({ row, card, key }, index) => {
          const minutes =
            card.expiresAt === null ? null : Math.max(0, Math.ceil((card.expiresAt * 1000 - now) / 60_000));
          const hours = minutes === null ? null : Math.floor(minutes / 60);
          return (
            <View key={key} className="gap-2 px-4 py-3">
              <View className="flex-row items-center gap-3">
                <Typography.Paragraph className="text-grouped-secondary">
                  {format.number(index + 1)}
                </Typography.Paragraph>
                <ProviderMark provider={row.provider} size={22} />
                <Typography.Paragraph className="min-w-0 flex-1 font-semibold">
                  {planLimitName(row, accounts, t)}
                </Typography.Paragraph>
              </View>
              <Typography.Paragraph
                className={minutes !== null && minutes <= 1440 ? "font-bold text-warning" : "font-bold"}
              >
                {minutes === null || hours === null
                  ? t("mobile.server.planLimits.resetCards.noExpiry")
                  : t("mobile.server.planLimits.resetCards.remaining", { hours, minutes: minutes % 60 })}
              </Typography.Paragraph>
              {card.expiresAt === null ? null : (
                <Typography.Paragraph type="body-xs" className="text-grouped-secondary">
                  {t(
                    row.provider === "claude"
                      ? "mobile.server.planLimits.resetCards.quotaResets"
                      : "mobile.server.planLimits.resetCards.expires",
                    { time: format.date(new Date(card.expiresAt * 1000), PLAN_LIMIT_RESET_FORMAT) },
                  )}
                </Typography.Paragraph>
              )}
            </View>
          );
        })}
      </SettingsSection>
      <SettingsNote>{t("mobile.server.planLimits.resetCards.confirm")}</SettingsNote>
    </SettingsContent>
  );
}
