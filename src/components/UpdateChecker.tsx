import Constants from "expo-constants";
import { useCallback, useEffect, useState } from "react";
import { Alert, Linking } from "react-native";
import { ApiService } from "../services/apiService";

export function UpdateChecker() {
  const [checkedForUpdate, setCheckedForUpdate] = useState(false);

  const compareVersions = (
    currentVersion: string,
    newVersion: string,
  ): boolean => {
    // Parse version strings (e.g., "1.0.1" -> [1, 0, 1])
    const current = currentVersion.split(".").map((v) => parseInt(v, 10));
    const latest = newVersion.split(".").map((v) => parseInt(v, 10));

    // Compare each part
    for (let i = 0; i < Math.max(current.length, latest.length); i++) {
      const curr = current[i] || 0;
      const lat = latest[i] || 0;

      if (lat > curr) return true; // New version is greater
      if (lat < curr) return false; // New version is lesser
    }

    return false; // Versions are equal
  };

  const checkForUpdates = useCallback(async () => {
    try {
      // Get current app version from expo config
      const currentVersion =
        Constants.expoConfig?.version || Constants.manifest?.version || "1.0.1";

      // Fetch latest version from server
      const latestUpdate = await ApiService.checkForUpdates();

      // Compare versions
      if (compareVersions(currentVersion, latestUpdate.version)) {
        // Show update notification
        Alert.alert(
          "Update Available! 🎉",
          `A new version (${latestUpdate.version}) is available!\n\n${latestUpdate.releaseNotes || "Update now to get the latest features and improvements."}`,
          [
            {
              text: "Later",
              style: "cancel",
            },
            {
              text: "Download",
              onPress: () => {
                if (latestUpdate.downloadLink) {
                  Linking.openURL(latestUpdate.downloadLink);
                }
              },
            },
          ],
        );
      }

      setCheckedForUpdate(true);
    } catch (error) {
      console.log("Failed to check for updates:", error);
      setCheckedForUpdate(true);
    }
  }, []);

  useEffect(() => {
    if (!checkedForUpdate) {
      checkForUpdates();
    }
  }, [checkedForUpdate, checkForUpdates]);

  return null; // This is a headless component
}
