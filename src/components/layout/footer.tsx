import Link from "next/link";
import { Coffee, BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border border-[#E7E2DA] bg-[#F4F0EB]/70 rounded-2xl lg:rounded-3xl shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 pb-8 border-b border-[#E7E2DA]/80">
          {/* Bloque Izquierdo: Identidad y propósito */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-2 max-w-md">
            <div className="flex items-center gap-2 text-[#2F4435]">
              <span className="w-7 h-7 rounded-lg bg-[#E3EBE5] flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-[#2F4435]" />
              </span>
              <span className="font-serif text-lg font-medium text-[#23211E] tracking-tight">
                Recuina
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B665F] leading-relaxed">
              Un espacio cálido para guardar, compartir y mantener vivas las recetas de siempre.
            </p>
          </div>

          {/* Bloque Derecho: Micro-mecenazgo voluntario */}
          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center text-center sm:text-left gap-3 sm:gap-4 bg-[#FAF8F5] px-5 py-4 sm:py-3.5 rounded-2xl border border-[#E7E2DA]">
            <div className="text-xs text-[#6B665F] space-y-0.5">
              <p className="font-medium text-[#23211E]">¿Te resulta útil el recetario?</p>
              <p>Apoya el mantenimiento del proyecto</p>
            </div>
            <a
              href="https://paypal.me/PeraireMonfort"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#C86D51] hover:bg-[#B25C42] text-white text-xs font-medium transition-colors shadow-xs shrink-0"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Invítame a un café</span>
            </a>
          </div>
        </div>

        {/* Fila inferior: Autoría y enlaces legales */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B665F]">
          <p className="text-center sm:text-left">
            Desarrollado con dedicación por{" "}
            <span className="font-medium text-[#23211E]">Joaquín Peraire Monfort</span>{" "}
            — Homenaje a la cocina familiar
          </p>

          <nav
            aria-label="Enlaces legales"
            className="flex flex-wrap items-center justify-center gap-5"
          >
            <Link
              href="/aviso-legal"
              className="hover:text-[#2F4435] transition-colors"
            >
              Aviso legal
            </Link>
            <Link
              href="/privacidad"
              className="hover:text-[#2F4435] transition-colors"
            >
              Privacidad
            </Link>
            <Link
              href="/cookies"
              className="hover:text-[#2F4435] transition-colors"
            >
              Cookies
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}