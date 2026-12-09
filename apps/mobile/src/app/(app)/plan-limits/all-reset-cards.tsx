import { Stack } from "expo-router";
import { AllResetCardsScreen } from "@/features/servers/screens/all-reset-cards-screen";
import { useText } from "@/shared/lib/text";

export default function AllResetCardsPage() {
  const { t } = useText();
  return (
    <>
      <Stack.Screen options={{ title: t("mobile.server.planLimits.resetCards.all") }} />
      <AllResetCardsScreen />
    </>
  );
}
