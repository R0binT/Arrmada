import { router, type Href } from "expo-router";

import type { PrimaryDestination } from "@/features/media-quick/types";

export const navigatePrimaryDestination = (
  destination: PrimaryDestination,
): void => {
  router.push(destination.href as Href);
};
