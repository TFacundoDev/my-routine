import { cn } from "../lib/cn";
import { Icon, type IconName } from "./Icon";
import { TONES, type Tone } from "./tones";

/** Un ícono sobre un cuadradito del color de su sección. */
export function IconTile({ icon, tone, className = "size-10 rounded-xl", iconSize = 20 }: { icon: IconName; tone: Tone; className?: string; iconSize?: number }) {
  return (
    <span className={cn("flex flex-none items-center justify-center", TONES[tone].soft, className)}>
      <Icon name={icon} size={iconSize} />
    </span>
  );
}
