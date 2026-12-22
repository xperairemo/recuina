import { loginAction } from "@/server/actions/auth.actions";

interface LoginButtonProps {
  provider?: string;
  className?: string;
}

export function LoginButton({
  provider = "google",
  className,
}: LoginButtonProps) {
  return (
    <form
      action={async () => {
        "use server";
        await loginAction(provider);
      }}
    >
      <button
        type="submit"
        className={
          className ??
          "px-4 py-2 text-sm font-medium text-white bg-[#C86D51] hover:bg-[#B55B40] rounded-xl transition-colors shadow-sm cursor-pointer whitespace-nowrap"
        }
      >
        Iniciar sesión
      </button>
    </form>
  );
}