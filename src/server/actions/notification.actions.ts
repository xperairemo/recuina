"use server";

import { auth } from "@/lib/auth";
import {
  NotificationItem,
  NotificationService,
} from "@/server/services/notification.service";
import { ActionResponse } from "@/server/actions/recipe.actions";
import { revalidatePath } from "next/cache";

export async function getNotificationsAction(): Promise<
  ActionResponse<{ notifications: NotificationItem[]; unreadCount: number }>
> {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        message: "Debes iniciar sesión para ver tus notificaciones.",
      };
    }

    const data = await NotificationService.getUserNotifications(userId);

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error en getNotificationsAction:", error);
    return {
      success: false,
      message: "No se pudieron cargar las notificaciones.",
    };
  }
}

export async function markNotificationAsReadAction(
  notificationId: string
): Promise<ActionResponse> {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        message: "No tienes autorización para realizar esta acción.",
      };
    }

    await NotificationService.markAsRead(notificationId, userId);
    revalidatePath("/", "layout");

    return {
      success: true,
    };
  } catch (error) {
    console.error("Error en markNotificationAsReadAction:", error);
    return {
      success: false,
      message: "No se pudo marcar la notificación como leída.",
    };
  }
}

export async function markAllNotificationsAsReadAction(): Promise<ActionResponse> {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        message: "No tienes autorización para realizar esta acción.",
      };
    }

    await NotificationService.markAllAsRead(userId);
    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Todas las notificaciones marcadas como leídas.",
    };
  } catch (error) {
    console.error("Error en markAllNotificationsAsReadAction:", error);
    return {
      success: false,
      message: "No se pudieron marcar las notificaciones como leídas.",
    };
  }
}