import type { Metadata } from "next";
import { TodayScreen } from "@/modules/today";
import { QuickCapture } from "../../_components/QuickCapture";

export const metadata: Metadata = { title: "Today" };

export default function TodayPage() {
  return (
    <>
      <TodayScreen />
      <QuickCapture />
    </>
  );
}
