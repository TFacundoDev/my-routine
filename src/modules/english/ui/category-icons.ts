import type { IconName } from "@/shared/ui";
import type { ActivityCategory } from "../domain/activities";

export const CATEGORY_ICONS: Record<ActivityCategory, IconName> = { listening: "headphones", speaking: "mic", writing: "edit", vocabulary: "cards" };
