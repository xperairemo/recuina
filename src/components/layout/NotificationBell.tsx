"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  CheckCheck,
  Heart,
  MessageSquare,
  CornerDownRight,
} from "lucide-react";
import { NotificationItem } from "@/server/services/notification.service";
import {
  getNotificationsAction,
  markAllNotificationsAsReadAction,
  markNotificationAsReadAction,
} from "@/server/actions/notification.actions";

interface NotificationBellProps {
  initialNotifications: NotificationItem[];
  initialUnreadCount: number;
}

export function NotificationBell({
  initialNotifications,
  initialUnreadCount,
}: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initialNotifications
  );
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar el desplegable al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);

    // Refrescar lista al abrir para ver novedades recientes
    if (nextOpen) {
      startTransition(async () => {
        const result = await getNotificationsAction();
        if (result.success && result.data) {
          setNotifications(result.data.notifications);
          setUnreadCount(result.data.unreadCount);
        }
      });
    }
  };

  const handleMarkAsRead = (notification: NotificationItem) => {
    if (!notification.isRead) {
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id ? { ...n, isRead: true } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      startTransition(async () => {
        await markNotificationAsReadAction(notification.id);
      });
    }
    setIsOpen(false);
  };

  const handleMarkAllAsRead = () => {
    if (unreadCount === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    startTransition(async () => {
      await markAllNotificationsAsReadAction();
    });
  };

  const getNotificationText = (item: NotificationItem) => {
    const actorName = item.actor.name?.split(" ")[0] ?? "Alguien";
    switch (item.type) {
      case "FAVORITE":
        return (
          <>
            <strong className="font-semibold text-[#23211E]">
              {actorName}
            </strong>{" "}
            guardó tu receta{" "}
            <strong className="font-semibold text-[#23211E]">
              {item.recipe.title}
            </strong>{" "}
            en favoritos.
          </>
        );
      case "COMMENT":
        return (
          <>
            <strong className="font-semibold text-[#23211E]">
              {actorName}
            </strong>{" "}
            comentó en{" "}
            <strong className="font-semibold text-[#23211E]">
              {item.recipe.title}
            </strong>
            .
          </>
        );
      case "REPLY":
        return (
          <>
            <strong className="font-semibold text-[#23211E]">
              {actorName}
            </strong>{" "}
            respondió a tu comentario en{" "}
            <strong className="font-semibold text-[#23211E]">
              {item.recipe.title}
            </strong>
            .
          </>
        );
      case "COMMENT_LIKE":
        return (
          <>
            <strong className="font-semibold text-[#23211E]">
              {actorName}
            </strong>{" "}
            dio me gusta a tu comentario en{" "}
            <strong className="font-semibold text-[#23211E]">
              {item.recipe.title}
            </strong>
            .
          </>
        );
    }
  };

  const getNotificationIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "FAVORITE":
      case "COMMENT_LIKE":
        return <Heart className="w-3 h-3 text-[#C86D51] fill-[#C86D51]" />;
      case "COMMENT":
        return <MessageSquare className="w-3 h-3 text-[#4A6B53]" />;
      case "REPLY":
        return <CornerDownRight className="w-3 h-3 text-[#4A6B53]" />;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notificaciones"
        aria-expanded={isOpen}
        className={`relative w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
          isOpen
            ? "bg-[#E3EBE5] border-[#4A6B53]/40 text-[#2F4435]"
            : "border-[#E7E2DA] bg-white text-[#23211E] hover:bg-[#E3EBE5] hover:border-[#4A6B53]/40 hover:text-[#2F4435]"
        }`}
      >
        <Bell className="w-4 h-4 stroke-[2]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C86D51] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#FAF8F5]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[70px] sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl border border-[#E7E2DA] shadow-lg overflow-hidden z-50">
          {/* Cabecera del desplegable */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 bg-[#FAF8F5]/70">
            <h3 className="font-serif text-base text-[#23211E]">
              Notificaciones
            </h3>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={isPending}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4A6B53] hover:text-[#2F4435] transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Marcar todas</span>
              </button>
            )}
          </div>

          {/* Lista de notificaciones */}
          {notifications.length > 0 ? (
            <ul className="max-h-[60vh] sm:max-h-80 overflow-y-auto divide-y divide-stone-100">
              {notifications.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/recetas/${item.recipeId}`}
                    onClick={() => handleMarkAsRead(item)}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-[#FAF8F5] transition-colors ${
                      !item.isRead ? "bg-[#E3EBE5]/35" : "bg-white"
                    }`}
                  >
                    <div className="relative shrink-0 mt-0.5">
                      {item.actor.image ? (
                        <Image
                          src={item.actor.image}
                          alt={item.actor.name ?? "Usuario"}
                          width={34}
                          height={34}
                          referrerPolicy="no-referrer"
                          className="w-8.5 h-8.5 rounded-full border border-stone-200 object-cover"
                        />
                      ) : (
                        <div className="w-8.5 h-8.5 rounded-full bg-stone-200 text-stone-700 font-semibold text-xs flex items-center justify-center">
                          {item.actor.name?.charAt(0).toUpperCase() ?? "U"}
                        </div>
                      )}
                      <span className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full bg-white border border-stone-200 flex items-center justify-center">
                        {getNotificationIcon(item.type)}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs text-[#6B665F] leading-snug">
                        {getNotificationText(item)}
                      </p>
                      <p className="text-[10px] text-[#9E988F]">
                        {new Date(item.createdAt).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    {!item.isRead && (
                      <span
                        className="w-2 h-2 rounded-full bg-[#C86D51] shrink-0 mt-2"
                        aria-label="Sin leer"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center">
              <Bell className="w-6 h-6 text-[#9E988F] mx-auto mb-2 stroke-[1.5]" />
              <p className="text-xs text-[#6B665F]">
                No tienes notificaciones todavía.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}