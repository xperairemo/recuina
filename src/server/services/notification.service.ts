import { prisma } from "@/lib/prisma";
import { NotificationType } from "@prisma/client";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
  recipeId: string;
  commentId: string | null;
  actor: {
    id: string;
    name: string | null;
    image: string | null;
  };
  recipe: {
    id: string;
    title: string;
  };
}

export class NotificationService {
  static async createNotification(params: {
    userId: string;
    actorId: string;
    type: NotificationType;
    recipeId: string;
    commentId?: string | null;
  }) {
    if (params.userId === params.actorId) {
      return null;
    }

    return prisma.notification.create({
      data: {
        userId: params.userId,
        actorId: params.actorId,
        type: params.type,
        recipeId: params.recipeId,
        commentId: params.commentId ?? null,
      },
    });
  }

  static async getUserNotifications(
    userId: string,
    limit = 20
  ): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: limit,
        include: {
          actor: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          recipe: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
      prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      }),
    ]);

    return { notifications, unreadCount };
  }

  static async markAsRead(
    notificationId: string,
    userId: string
  ): Promise<boolean> {
    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return result.count > 0;
  }

  static async markAllAsRead(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return result.count;
  }
}