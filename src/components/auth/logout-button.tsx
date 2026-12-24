import { LogOut } from "lucide-react";
import { logoutAction } from "@/server/actions/auth.actions";

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className }: LogoutButtonProps) {
  return (
    <form
      action={async () => {
        "use server";
        await logoutAction();
      }}
    >
      <button
        type="submit"
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
        className={
          className ??
          "w-9 h-9 rounded-full flex items-center justify-center border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-700 active:bg-rose-200 active:scale-95 transition-all cursor-pointer shrink-0"
        }
      >
        <LogOut className="w-4 h-4 stroke-[2]" />
      </button>
    </form>
  );
}