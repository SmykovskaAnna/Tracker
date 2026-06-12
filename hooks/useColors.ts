import { DarkColors, LightColors } from "@/constants/Colors";
import { useAppSelector } from "./useAppDispatch";

// Centralising theme access in a hook means components automatically
// re-render when the user toggles dark mode- no prop drilling needed.
export function useColors() {
  const isDark = useAppSelector((s) => s.settings.darkMode);
  return isDark ? DarkColors : LightColors;
}
