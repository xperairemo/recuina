import Link from "next/link";
import { Coffee, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border border-[#E7E2DA] bg-[#F4F0EB]/70 rounded-2xl lg:rounded-3xl shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col lg:flex-row items-center justify-between gap-2.5 sm:gap-4">
        {/* Bloque izquierdo: Autoría (LinkedIn) + Apoyo en píldoras */}
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-2.5">
          <a
            href="https://www.linkedin.com/in/joaquin-peraire-monfort/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] hover:border-[#4A6B53]/50 text-[11px] sm:text-xs text-[#6B665F] hover:text-[#2F4435] transition-colors whitespace-nowrap"
          >
            <span>
              <span className="hidden sm:inline">Hecho por </span>
              <strong className="font-medium text-[#23211E]">
                Joaquín Peraire
                <span className="hidden sm:inline"> Monfort</span>
              </strong>
            </span>
            <ExternalLink className="w-3 h-3 text-[#9E988F]" />
          </a>

          <a
            href="https://paypal.me/PeraireMonfort"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#C86D51] hover:bg-[#B25C42] text-white text-[11px] sm:text-xs font-medium transition-colors shadow-2xs shrink-0 whitespace-nowrap"
          >
            <Coffee className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Invítame a un café</span>
          </a>
        </div>

        {/* Bloque derecho: Enlaces legales en píldoras */}
        <nav
          aria-label="Enlaces legales"
          className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
        >
          <Link
            href="/aviso-legal"
            className="inline-flex items-center px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] text-[11px] sm:text-xs text-[#6B665F] hover:text-[#2F4435] hover:border-[#4A6B53]/50 transition-colors whitespace-nowrap"
          >
            Aviso legal
          </Link>
          <Link
            href="/privacidad"
            className="inline-flex items-center px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] text-[11px] sm:text-xs text-[#6B665F] hover:text-[#2F4435] hover:border-[#4A6B53]/50 transition-colors whitespace-nowrap"
          >
            Privacidad
          </Link>
          <Link
            href="/cookies"
            className="inline-flex items-center px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E2DA] text-[11px] sm:text-xs text-[#6B665F] hover:text-[#2F4435] hover:border-[#4A6B53]/50 transition-colors whitespace-nowrap"
          >
            Cookies
          </Link>
        </nav>
      </div>
    </footer>
  );
}