import { closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type CollisionDetection } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

/** Ids de arrastre: las categorías y los temas comparten tablero, así se distinguen. */
export const CAT = "cat:";
export const TOPIC = "topic:";
export const ZONE = "zone:";
export const NONE = "none";
export const categoryOf = (zoneId: string) => (zoneId === NONE ? null : zoneId);

/** Al arrastrar una categoría solo cuentan las categorías; al arrastrar un tema, los temas y las zonas de cada categoría. */
export const collision: CollisionDetection = (args) => {
  const isCategory = String(args.active.id).startsWith(CAT);
  const droppableContainers = args.droppableContainers.filter((c) => {
    const id = String(c.id);
    return isCategory ? id.startsWith(CAT) : id.startsWith(TOPIC) || id.startsWith(ZONE);
  });
  return closestCenter({ ...args, droppableContainers });
};

/** Con el mouse arrastra apenas se mueve; con el dedo, desde la manija (que no hace scroll). */
export function useDragSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}
