"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CookingPot } from "lucide-react";

export function LogoLink() {
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Link
      href="/"
      onClick={handleClick}
      className="flex items-center gap-2 sm:gap-3 group"
    >
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E3EBE5] border border-[#4A6B53]/25 flex items-center justify-center text-[#2F4435] group-hover:bg-[#d7e3da] transition-colors shrink-0">
        <CookingPot className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
      </div>
      <span className="text-xl sm:text-3xl font-serif font-medium text-[#23211E] tracking-tight">
        Recuina
      </span>
    </Link>
  );
}