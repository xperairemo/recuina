"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { CornerDownRight, Heart, MessageSquare, Send, Trash2, X } from "lucide-react";
import {
  createCommentAction,
  deleteCommentAction,
  toggleCommentLikeAction,
} from "@/server/actions/recipe.actions";

export interface CommentReplyItem {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    name: string | null;
    image: string | null;
  };
  _count?: {
    likes: number;
  };
  likes?: {
    userId: string;
  }[];
}

export interface CommentItem extends CommentReplyItem {
  replies?: CommentReplyItem[];
}

interface CommentSectionProps {
  recipeId: string;
  recipeAuthorId: string;
  currentUserId?: string;
  comments: CommentItem[];
}

export function CommentSection({
  recipeId,
  recipeAuthorId,
  currentUserId,
  comments,
}: CommentSectionProps) {
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Estado para el formulario de respuesta (1 nivel)
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  // Estado para evitar doble clic y dar feedback instantáneo (optimista)
  const [likingIds, setLikingIds] = useState<Set<string>>(new Set());
  const [optimisticLikes, setOptimisticLikes] = useState<
    Record<string, { isLiked: boolean; count: number }>
  >({});

  const [isPending, startTransition] = useTransition();

  const totalComments = comments.reduce(
    (acc, comment) => acc + 1 + (comment.replies?.length ?? 0),
    0
  );

  const getLikeState = (item: CommentReplyItem) => {
    const override = optimisticLikes[item.id];
    if (override) return override;
    return {
      isLiked: Boolean(item.likes && item.likes.length > 0),
      count: item._count?.likes ?? 0,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!content.trim()) {
      setErrorMessage("Escribe tu nota o consejo antes de publicar.");
      return;
    }

    startTransition(async () => {
      const result = await createCommentAction(recipeId, content);
      if (!result.success) {
        setErrorMessage(result.message ?? "No se pudo publicar el comentario.");
        return;
      }
      setContent("");
    });
  };

  const handleReplySubmit = (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    setReplyError(null);

    if (!replyContent.trim()) {
      setReplyError("Escribe tu respuesta antes de publicar.");
      return;
    }

    startTransition(async () => {
      const result = await createCommentAction(recipeId, replyContent, parentId);
      if (!result.success) {
        setReplyError(result.message ?? "No se pudo publicar la respuesta.");
        return;
      }
      setReplyContent("");
      setReplyingToId(null);
    });
  };

  const handleDelete = (commentId: string, isReply = false) => {
    const confirmed = window.confirm(
      isReply
        ? "¿Seguro que quieres eliminar esta respuesta?"
        : "¿Seguro que quieres eliminar este comentario? Si tiene respuestas, también se borrarán."
    );
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteCommentAction(commentId, recipeId);
      if (!result.success && result.message) {
        alert(result.message);
      }
    });
  };

  const handleToggleLike = (item: CommentReplyItem) => {
    if (!currentUserId || likingIds.has(item.id)) return;

    const current = getLikeState(item);
    const nextIsLiked = !current.isLiked;
    const nextCount = Math.max(0, current.count + (nextIsLiked ? 1 : -1));

    // Actualización optimista instantánea
    setOptimisticLikes((prev) => ({
      ...prev,
      [item.id]: { isLiked: nextIsLiked, count: nextCount },
    }));
    setLikingIds((prev) => new Set(prev).add(item.id));

    startTransition(async () => {
      const result = await toggleCommentLikeAction(item.id);
      if (!result.success || !result.data) {
        // Si falla, revertimos al estado anterior
        setOptimisticLikes((prev) => ({
          ...prev,
          [item.id]: current,
        }));
        if (result.message) {
          alert(result.message);
        }
      } else {
        // Sincronizamos con el valor exacto del servidor
        setOptimisticLikes((prev) => ({
          ...prev,
          [item.id]: {
            isLiked: result.data!.isLiked,
            count: result.data!.likesCount,
          },
        }));
      }

      setLikingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    });
  };

  const openReplyBox = (commentId: string) => {
    if (replyingToId === commentId) {
      setReplyingToId(null);
      setReplyContent("");
      setReplyError(null);
    } else {
      setReplyingToId(commentId);
      setReplyContent("");
      setReplyError(null);
    }
  };

  return (
    <section
      aria-label="Notas y comentarios de la comunidad"
      className="bg-white p-5 sm:p-8 rounded-2xl border border-[#E7E2DA] shadow-sm space-y-6"
    >
      <div className="flex flex-col items-start sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-[#4A6B53] shrink-0" />
          <h2 className="font-serif text-xl sm:text-2xl text-[#23211E]">
            Notas y consejos de cocina
          </h2>
        </div>

        <span className="text-xs font-medium text-[#6B665F] bg-[#FAF8F5] px-3 py-1 rounded-full border border-[#E7E2DA] shrink-0">
          {totalComments} {totalComments === 1 ? "comentario" : "comentarios"}
        </span>
      </div>

      {/* Formulario principal para añadir comentario */}
      {currentUserId ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5]/60 p-3 focus-within:border-[#4A6B53] focus-within:bg-white transition-colors">
            <textarea
              rows={3}
              maxLength={600}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Comparte algún truco de cocción, variante de ingredientes o cómo te quedó en casa..."
              className="w-full bg-transparent text-sm text-[#23211E] placeholder:text-[#9E988F] resize-none focus:outline-none"
            />
            <div className="flex items-center justify-between pt-2 border-t border-[#E7E2DA]/70">
              <span className="text-[11px] text-[#9E988F]">
                {content.length}/600 caracteres
              </span>

              <button
                type="submit"
                disabled={isPending || content.trim().length < 3}
                className="inline-flex items-center gap-2 bg-[#2F4435] hover:bg-[#3D5844] disabled:opacity-50 text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-full transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isPending ? "Publicando..." : "Publicar nota"}</span>
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
              {errorMessage}
            </p>
          )}
        </form>
      ) : (
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#E7E2DA] p-4 text-center text-sm text-[#6B665F]">
          Inicia sesión con tu cuenta de Google en la barra superior para dejar tus notas o consejos culinarios.
        </div>
      )}

      {/* Listado de comentarios y sus respuestas */}
      {comments.length > 0 ? (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const canDelete =
              currentUserId &&
              (currentUserId === comment.author.id ||
                currentUserId === recipeAuthorId);
            const replies = comment.replies ?? [];
            const isReplying = replyingToId === comment.id;
            const { isLiked, count: likesCount } = getLikeState(comment);
            const isLiking = likingIds.has(comment.id);

            return (
              <li
                key={comment.id}
                className="p-4 rounded-2xl bg-[#FAF8F5]/70 border border-[#E7E2DA] space-y-3"
              >
                {/* Comentario principal (nivel 0) */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {comment.author.image ? (
                        <Image
                          src={comment.author.image}
                          alt={comment.author.name ?? "Usuario"}
                          width={32}
                          height={32}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full border border-stone-300 object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-stone-200 text-stone-700 font-semibold text-xs flex items-center justify-center shrink-0">
                          {comment.author.name?.charAt(0).toUpperCase() ?? "U"}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#23211E] leading-tight truncate">
                          {comment.author.name ?? "Cocinero de Recuina"}
                        </p>
                        <p className="text-[11px] text-[#9E988F]">
                          {new Date(comment.createdAt).toLocaleDateString("es-ES", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment.id, false)}
                        disabled={isPending}
                        title="Eliminar comentario"
                        aria-label="Eliminar comentario"
                        className="p-1.5 rounded-lg text-[#9E988F] hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-[#23211E] leading-relaxed whitespace-pre-line break-words">
                    {comment.content}
                  </p>

                  {/* Acciones del comentario principal */}
                  <div className="flex items-center gap-4 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(comment)}
                      disabled={!currentUserId || isLiking}
                      title={
                        currentUserId
                          ? isLiked
                            ? "Quitar me gusta"
                            : "Me gusta"
                          : "Inicia sesión para dar me gusta"
                      }
                      aria-label={isLiked ? "Quitar me gusta" : "Me gusta"}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        !currentUserId
                          ? "text-[#9E988F] cursor-default"
                          : isLiked
                          ? "text-[#C86051] hover:text-[#B25C42] cursor-pointer"
                          : "text-[#68665F] hover:text-[#C86051] cursor-pointer"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 transition-transform active:scale-125 ${
                          isLiked ? "fill-current" : ""
                        }`}
                      />
                      <span>{likesCount}</span>
                    </button>

                    {currentUserId && (
                      <button
                        type="button"
                        onClick={() => openReplyBox(comment.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A6B53] hover:text-[#2F4435] transition-colors cursor-pointer"
                      >
                        {isReplying ? (
                          <>
                            <X className="w-3.5 h-3.5" />
                            <span>Cancelar respuesta</span>
                          </>
                        ) : (
                          <>
                            <CornerDownRight className="w-3.5 h-3.5" />
                            <span>Responder</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Hilo de respuestas (nivel 1) */}
                {(replies.length > 0 || isReplying) && (
                  <div className="ml-2 pl-3 sm:ml-6 sm:pl-4 border-l-2 border-[#E7E2DA] space-y-3 pt-1">
                    {replies.map((reply) => {
                      const canDeleteReply =
                        currentUserId &&
                        (currentUserId === reply.author.id ||
                          currentUserId === recipeAuthorId);
                      const { isLiked: isReplyLiked, count: replyLikesCount } =
                        getLikeState(reply);
                      const isReplyLiking = likingIds.has(reply.id);

                      return (
                        <div
                          key={reply.id}
                          className="p-3 rounded-xl bg-white border border-[#E7E2DA]/80 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {reply.author.image ? (
                                <Image
                                  src={reply.author.image}
                                  alt={reply.author.name ?? "Usuario"}
                                  width={26}
                                  height={26}
                                  referrerPolicy="no-referrer"
                                  className="w-6 h-6 rounded-full border border-stone-300 object-cover shrink-0"
                                />
                              ) : (
                                <div className="w-6 h-6 rounded-full bg-stone-200 text-stone-700 font-semibold text-[10px] flex items-center justify-center shrink-0">
                                  {reply.author.name?.charAt(0).toUpperCase() ?? "U"}
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#23211E] leading-tight truncate">
                                  {reply.author.name ?? "Cocinero de Recuina"}
                                </p>
                                <p className="text-[10px] text-[#9E988F]">
                                  {new Date(reply.createdAt).toLocaleDateString("es-ES", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </p>
                              </div>
                            </div>

                            {canDeleteReply && (
                              <button
                                type="button"
                                onClick={() => handleDelete(reply.id, true)}
                                disabled={isPending}
                                title="Eliminar respuesta"
                                aria-label="Eliminar respuesta"
                                className="p-1 rounded-lg text-[#9E988F] hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm text-[#23211E] leading-relaxed whitespace-pre-line break-words">
                            {reply.content}
                          </p>

                          <div className="pt-0.5">
                            <button
                              type="button"
                              onClick={() => handleToggleLike(reply)}
                              disabled={!currentUserId || isReplyLiking}
                              title={
                                currentUserId
                                  ? isReplyLiked
                                    ? "Quitar me gusta"
                                    : "Me gusta"
                                  : "Inicia sesión para dar me gusta"
                              }
                              aria-label={isReplyLiked ? "Quitar me gusta" : "Me gusta"}
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors ${
                                !currentUserId
                                  ? "text-[#9E988F] cursor-default"
                                  : isReplyLiked
                                  ? "text-[#C86051] hover:text-[#B25C42] cursor-pointer"
                                  : "text-[#68665F] hover:text-[#C86051] cursor-pointer"
                              }`}
                            >
                              <Heart
                                className={`w-3 h-3 transition-transform active:scale-125 ${
                                  isReplyLiked ? "fill-current" : ""
                                }`}
                              />
                              <span>{replyLikesCount}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Formulario desplegable para responder */}
                    {isReplying && (
                      <form
                        onSubmit={(e) => handleReplySubmit(e, comment.id)}
                        className="space-y-2"
                      >
                        <div className="rounded-xl border border-[#4A6B53]/50 bg-white p-2.5 focus-within:border-[#4A6B53] transition-colors">
                          <textarea
                            rows={2}
                            maxLength={600}
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder={`Responde a ${comment.author.name ?? "este comentario"}...`}
                            autoFocus
                            className="w-full bg-transparent text-xs sm:text-sm text-[#23211E] placeholder:text-[#9E988F] resize-none focus:outline-none"
                          />
                          <div className="flex items-center justify-between pt-2 border-t border-[#E7E2DA]/70">
                            <span className="text-[10px] text-[#9E988F]">
                              {replyContent.length}/600
                            </span>
                            <button
                              type="submit"
                              disabled={isPending || replyContent.trim().length < 3}
                              className="inline-flex items-center gap-1.5 bg-[#2F4435] hover:bg-[#3D5844] disabled:opacity-50 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                            >
                              <Send className="w-3 h-3" />
                              <span>{isPending ? "Enviando..." : "Responder"}</span>
                            </button>
                          </div>
                        </div>

                        {replyError && (
                          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
                            {replyError}
                          </p>
                        )}
                      </form>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-center text-sm text-[#9E988F] py-4">
          Todavía no hay notas en esta receta. ¡Sé el primero en aportar un consejo!
        </p>
      )}
    </section>
  );
}