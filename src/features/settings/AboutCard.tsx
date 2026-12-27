import * as WebBrowser from "expo-web-browser";
import { Alert, Linking, Pressable, View } from "react-native";

import {
  GITHUB_AUTHOR_URL,
  GITHUB_REPO_URL,
  LICENSE_URL,
} from "@/features/app-update/constants";
import { getLocalAppVersion } from "@/features/app-update/get-local-app-version";
import type { UpdateFailureKind } from "@/features/app-update/types";
import { useAppUpdate } from "@/features/app-update/use-app-update";
import { useI18n } from "@/i18n";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Button, Surface, Text } from "@/ui";

const openExternalUrl = async (url: string, failTitle: string): Promise<void> => {
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
      return;
    }
  } catch {
    // Fall through to in-app browser.
  }
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    Alert.alert(failTitle, url);
  }
};

export const AboutCard = () => {
  const { t } = useI18n();
  const { space } = useUiSize();
  const { status, isBusy, checkForUpdate, installUpdate } = useAppUpdate();
  const version = getLocalAppVersion() ?? "—";

  const buttonLabel =
    status.kind === "downloading"
      ? t("settings.aboutDownloading")
      : status.kind === "checking"
        ? t("settings.aboutChecking")
        : t("settings.aboutCheckUpdate");

  const failureText = (kind: UpdateFailureKind): string => {
    switch (kind) {
      case "network":
        return t("settings.updateErrorNetwork");
      case "http":
        return t("settings.updateErrorHttp");
      case "parse":
        return t("settings.updateErrorParse");
      case "noApk":
        return t("settings.updateErrorNoApk");
      case "download":
        return t("settings.updateErrorDownload");
      case "install":
        return t("settings.updateErrorInstall");
      case "generic":
        return t("settings.updateErrorGeneric");
    }
  };

  const handleOpenAuthor = (): void => {
    void openExternalUrl(GITHUB_AUTHOR_URL, t("settings.about"));
  };
  const handleOpenLicense = (): void => {
    void openExternalUrl(LICENSE_URL, t("settings.about"));
  };
  const handleOpenRepo = (): void => {
    void openExternalUrl(GITHUB_REPO_URL, t("settings.about"));
  };

  return (
    <Surface
      padded
      radius="lg"
      style={{ gap: space.md, marginTop: space.md }}
      tone="raised"
    >
      <Text role="headline">{t("settings.about")}</Text>
      <View style={{ gap: space.xs }}>
        <Text role="body">{t("settings.aboutAppName")}</Text>
        <Text role="body" tone="muted">
          {t("settings.aboutVersion", { version })}
        </Text>
      </View>

      <View style={{ gap: space.xs }}>
        <Text role="caption" tone="muted">
          {t("settings.aboutAuthor")}
        </Text>
        <Pressable
          accessibilityLabel={t("settings.aboutAuthorA11y")}
          accessibilityRole="link"
          onPress={handleOpenAuthor}
        >
          <Text role="body" tone="accent">
            {t("settings.aboutAuthorValue")}
          </Text>
        </Pressable>
      </View>

      <View style={{ gap: space.xs }}>
        <Text role="caption" tone="muted">
          {t("settings.aboutLicense")}
        </Text>
        <Pressable
          accessibilityLabel={t("settings.aboutLicenseA11y")}
          accessibilityRole="link"
          onPress={handleOpenLicense}
        >
          <Text role="body" tone="accent">
            {t("settings.aboutLicenseValue")}
          </Text>
        </Pressable>
      </View>

      <View style={{ gap: space.xs }}>
        <Text role="caption" tone="muted">
          {t("settings.aboutRepo")}
        </Text>
        <Pressable
          accessibilityLabel={t("settings.aboutRepoA11y")}
          accessibilityRole="link"
          onPress={handleOpenRepo}
        >
          <Text role="body" tone="accent">
            {t("settings.aboutRepoLink")}
          </Text>
        </Pressable>
      </View>

      {status.kind === "upToDate" && (
        <Text role="body" tone="muted">
          {t("settings.updateUpToDate", { version: status.version })}
        </Text>
      )}
      {status.kind === "updateAvailable" && (
        <View style={{ gap: space.xs }}>
          <Text role="body">
            {t("settings.updateAvailableLine", {
              latest: status.latestVersion,
              current: status.currentVersion,
            })}
          </Text>
          <Button
            accessibilityLabel={t("settings.updateInstallA11y")}
            onPress={installUpdate}
          >
            {t("settings.updateInstall")}
          </Button>
        </View>
      )}
      {status.kind === "downloading" && (
        <Text role="body" tone="muted">
          {status.percent === null
            ? t("settings.updateDownloadProgressUnknown")
            : t("settings.updateDownloadProgress", { percent: status.percent })}
        </Text>
      )}
      {status.kind === "installerOpened" && (
        <Text role="body" tone="success">
          {t("settings.updateInstallerOpened")}
        </Text>
      )}
      {status.kind === "failed" && (
        <Text role="body" tone="danger">
          {failureText(status.errorKind)}
        </Text>
      )}

      <Button
        accessibilityLabel={t("settings.aboutCheckUpdateA11y")}
        loading={isBusy}
        onPress={checkForUpdate}
        variant="secondary"
      >
        {buttonLabel}
      </Button>
    </Surface>
  );
};
