import { StyleSheet, View } from "react-native";

import { useI18n } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Button, Sheet, Text } from "@/ui";

export type AudioChoiceSheetProps = {
  readonly visible: boolean;
  readonly qualityName: string;
  readonly onChooseVf: () => void;
  readonly onChooseVo: () => void;
  readonly onDismiss: () => void;
};

/**
 * Audio choice sheet (VF / VO) — built on the shared `Sheet` primitive, which
 * owns the scrim, slide-up animation, drag-to-dismiss and reduce-motion
 * handling. This component only composes the copy and the choices.
 */
export const AudioChoiceSheet = ({
  visible,
  qualityName,
  onChooseVf,
  onChooseVo,
  onDismiss,
}: AudioChoiceSheetProps) => {
  const { t } = useI18n();
  const { space } = useUiSize();

  return (
    <Sheet
      onRequestDismiss={onDismiss}
      title={t("audio.title")}
      visible={visible}
    >
      <View style={{ gap: space.sm }}>
        <Text role="body" tone="muted">
          {t("audio.body", { quality: qualityName })}
        </Text>
        <Button
          accessibilityLabel={t("audio.vfA11y")}
          onPress={onChooseVf}
          style={styles.fullWidth}
        >
          VF
        </Button>
        <Button
          accessibilityLabel={t("audio.voA11y")}
          onPress={onChooseVo}
          style={styles.fullWidth}
          variant="secondary"
        >
          VO
        </Button>
        <Button onPress={onDismiss} style={styles.fullWidth} variant="ghost">
          {t("action.cancel")}
        </Button>
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  fullWidth: {
    alignSelf: "stretch",
  },
});
