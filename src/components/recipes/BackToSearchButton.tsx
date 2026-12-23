"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const LAST_SEARCH_KEY = "recuina:lastSearch";

const subscribe = () => () => {};

function getSnapshot(): string | null {
  return sessionStorage.getItem(LAST_SEARCH_KEY);
}

function getServerSnapshot(): string | null {
  return null;
}

export function BackToSearchButton() {
  const lastSearch = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (!lastSearch) return null;

  return (
    <Link
      href={`/?${lastSearch}`}
      title="Volver a los resultados de búsqueda"
      aria-label="Volver a los resultados de búsqueda"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 inline-flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#2F4435] hover:bg-[#3D5844] text-white shadow-lg border border-white/15 transition-all hover:scale-105 active:scale-95"
    >
      <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
    </Link>
  );
}