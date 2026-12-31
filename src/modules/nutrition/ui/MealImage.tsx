"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "@/shared/ui";

interface MealImageProps {
  /** La clave de la variante. Sin ella (una comida propia), o sin conexión: el ícono de la comida. */
  optionKey?: string | undefined;
  icon: IconName;
  className?: string;
}

/** El dibujo de un plato (se hacen con scripts/meal-drawings). Es decorativo: el nombre está escrito al lado. */
export function MealImage({ optionKey, icon, className }: MealImageProps) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <span aria-hidden="true" className={cn("relative flex items-center justify-center overflow-hidden bg-food-soft text-food-ink", className)}>
      <Icon name={icon} size={32} />
      {optionKey && failed !== optionKey && (
        // Ya están en WebP y del tamaño justo: se muestran como son.
        <Image key={optionKey} src={`/meals/${optionKey}.webp`} alt="" fill unoptimized onError={() => setFailed(optionKey)} className="object-cover" />
      )}
    </span>
  );
}
