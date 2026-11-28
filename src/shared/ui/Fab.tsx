import { Icon } from "./Icon";

interface FabProps {
  label: string;
  onClick: () => void;
}

/** Botón flotante para la acción principal de anotar. */
export function Fab({ label, onClick }: FabProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="fixed bottom-24 right-5 z-30 sm:right-8 lg:bottom-8 lg:right-10 flex size-15 cursor-pointer items-center justify-center rounded-2xl bg-inverse text-inverse-ink shadow-lg"
    >
      <Icon name="plus" size={26} strokeWidth={2.5} />
    </button>
  );
}
