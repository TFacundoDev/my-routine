"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Las ventanas abiertas, de abajo hacia arriba: solo la de arriba responde al teclado. */
const layers: symbol[] = [];
let unlockScroll: (() => void) | null = null;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusableIn(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
}

/** La pantalla de atrás no se mueve. Se compensa el ancho de la barra de scroll para que nada salte. */
function lockScroll(): () => void {
  const { body, documentElement } = document;
  const { overflow, paddingRight } = body.style;
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = "hidden";
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  return () => {
    body.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
  };
}

interface ModalLayerOptions {
  open: boolean;
  onClose: () => void;
  /** Qué recibe el foco al abrir; si no devuelve nada, el primer botón o campo. */
  initialFocus?: (panel: HTMLElement) => HTMLElement | null | undefined;
}

/**
 * Lo que comparten todas las ventanas (Sheet, Dialog, confirmación, juego):
 * - Escape cierra solo la de arriba, aunque haya varias abiertas;
 * - con Tab no se sale de la ventana;
 * - al cerrar, el foco vuelve a donde estaba;
 * - la pantalla de atrás no se mueve.
 */
export function useModalLayer(panelRef: RefObject<HTMLElement | null>, { open, onClose, initialFocus }: ModalLayerOptions): void {
  // Suelen ser funciones nuevas en cada render: se guardan en un ref para que escribir en
  // un campo no vuelva a disparar el efecto y le robe el foco.
  const latest = useRef({ onClose, initialFocus });
  useEffect(() => {
    latest.current = { onClose, initialFocus };
  });

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const layer = Symbol("modal");
    const opener = document.activeElement;
    if (layers.length === 0) unlockScroll = lockScroll();
    layers.push(layer);
    (latest.current.initialFocus?.(panel) ?? focusableIn(panel)[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (layers.at(-1) !== layer) return;
      // defaultPrevented: un campo de adentro ya usó ese Escape (ej. para cancelar lo que se escribía).
      if (e.key === "Escape" && !e.defaultPrevented) latest.current.onClose();
      if (e.key !== "Tab") return;
      const items = focusableIn(panel);
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) return;
      const active = document.activeElement;
      const outside = !panel.contains(active);
      if (e.shiftKey ? active === first || outside : active === last || outside) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      layers.splice(layers.indexOf(layer), 1);
      if (layers.length === 0) {
        unlockScroll?.();
        unlockScroll = null;
      }
      // Si el foco ya se fue a otro lado (ej. un campo que se abrió al elegir una opción), se respeta.
      const active = document.activeElement;
      const lost = !active || active === document.body || panel.contains(active);
      if (lost && opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open, panelRef]);
}
