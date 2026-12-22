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
        className={
          className ??
          "px-4 py-2 text-sm font-medium text-white bg-[#C86D51] hover:bg-[#B55B40] rounded-xl transition-colors shadow-sm cursor-pointer whitespace-nowrap"
        }
      >
        Cerrar sesión
      </button>
    </form>
  );
}