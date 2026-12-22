import Link from "next/link";
import Image from "next/image";
import { CookingPot, Plus } from "lucide-react";
import { auth } from "@/lib/auth";
import { LoginButton } from "@/components/auth/login-button";
import { LogoutButton } from "@/components/auth/logout-button";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { NotificationService } from "@/server/services/notification.service";

export async function Header() {
  const session = await auth();

  let initialNotifications: Awaited<
    ReturnType<typeof NotificationService.getUserNotifications>
  >["notifications"] = [];
  let initialUnreadCount = 0;

  if (session?.user?.id) {
    const data = await NotificationService.getUserNotifications(session.user.id);
    initialNotifications = data.notifications;
    initialUnreadCount = data.unreadCount;
  }

  return (
    <header className="border border-[#E7E2DA] bg-white/85 backdrop-blur-md sticky top-2 z-50 mx-2 mt-2 rounded-2xl shadow-xs lg:top-0 lg:mt-3 lg:mx-4 lg:w-auto">
      <div className="w-full px-3 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Izquierda: Logotipo */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E3EBE5] border border-[#4A6B53]/25 flex items-center justify-center text-[#2F4435] group-hover:bg-[#d7e3da] transition-colors shrink-0">
              <CookingPot className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
            </div>
            <span className="text-xl sm:text-3xl font-serif font-medium text-[#23211E] tracking-tight">
              Recuina
            </span>
          </Link>
        </div>

        {/* Centro: Lema visual (solo visible cuando hay espacio suficiente sin apretar) */}
        <div className="hidden xl:block text-sm text-[#6B665F] whitespace-nowrap">
          Tu cocina, en buena compañía.
        </div>

        {/* Derecha: Acciones y Perfil */}
        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          {session?.user ? (
            <div className="flex items-center gap-1.5 sm:gap-4">
              {/* Botón Añadir Receta */}
              <Link
                href="/recetas/nueva"
                className="hidden sm:inline-flex items-center gap-2 bg-[#2F4435] hover:bg-[#3D5844] text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors shadow-sm whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir receta</span>
              </Link>

              {/* Campanita de notificaciones */}
              <NotificationBell
                initialNotifications={initialNotifications}
                initialUnreadCount={initialUnreadCount}
              />

              {/* Tarjeta de Usuario */}
              <div className="flex items-center gap-1.5 sm:gap-3 sm:pl-2 sm:border-l sm:border-[#E7E2DA]">
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name ?? "Avatar de usuario"}
                    width={36}
                    height={36}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-stone-300 object-cover shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-stone-200 text-stone-700 font-semibold text-xs flex items-center justify-center border border-stone-300 shrink-0">
                    {session.user.name?.charAt(0).toUpperCase() ?? "U"}
                  </div>
                )}

                <div className="hidden md:flex flex-col text-left">
                  <span className="text-xs font-semibold text-[#23211E] leading-tight">
                    {session.user.name?.split(" ")[0] ?? "Mi cuenta"}
                  </span>
                  <span className="text-[11px] text-[#6B665F] leading-tight">
                    Mi cocina personal
                  </span>
                </div>

                <LogoutButton />
              </div>
            </div>
          ) : (
            <LoginButton />
          )}
        </div>
      </div>
    </header>
  );
}