"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "@/shared/ui";
import { photo, type PhotoKey } from "../domain/photos";

interface MealPhotoProps {
  /** Sin foto (una comida propia), o si no se pudo cargar: el dibujo de la comida. */
  name?: PhotoKey | undefined;
  icon: IconName;
  /** Cuánto ocupa en la pantalla, para no bajar una más grande de lo necesario. */
  sizes: string;
  className?: string;
}

/** La foto de un plato. Es decorativa: el nombre está escrito al lado. */
export function MealPhoto({ name, icon, sizes, className }: MealPhotoProps) {
  const [failed, setFailed] = useState<PhotoKey | null>(null);
  return (
    <span aria-hidden="true" className={cn("relative flex items-center justify-center overflow-hidden bg-food-soft text-food-ink", className)}>
      <Icon name={icon} size={32} />
      {name && failed !== name && <Image key={name} src={photo(name).src} alt="" fill sizes={sizes} quality={60} onError={() => setFailed(name)} className="object-cover" />}
    </span>
  );
}
