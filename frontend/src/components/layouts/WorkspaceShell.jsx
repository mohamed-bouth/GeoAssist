import Sidebar from "./SideBar";
import { Outlet } from "react-router";
import { Menu } from "lucide-react";
import { useRef } from "react";
import { useAuth } from "../../features/auth/context/AuthContext";

export default function WorkspaceShell() {
  const mobileNav = useRef(null);
  const { user } = useAuth();
  const role = user?.role === "technician" ? "Technician" : "Client";

  return (
    <div className="min-h-svh bg-ga-workspace text-ga-ink lg:pl-[246px]">
      <div className="fixed inset-y-0 left-0 hidden overflow-y-auto lg:block">
        <Sidebar />
      </div>

      <dialog
        ref={mobileNav}
        aria-label="Workspace navigation"
        className="m-0 h-dvh max-h-none max-w-[100vw] bg-ga-navy backdrop:bg-ga-navy/55 lg:hidden"
      >
        <Sidebar onClose={() => mobileNav.current?.close()} />
      </dialog>

      <header className="flex h-[72px] items-center justify-between gap-3 border-b border-ga-line bg-[#fdfefe] px-5 text-sm sm:px-[30px] lg:border-t lg:pr-[clamp(2rem,8.75vw,8rem)]">
        <button
          type="button"
          aria-label="Open workspace navigation"
          aria-haspopup="dialog"
          onClick={() => mobileNav.current?.showModal()}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-ga-line text-ga-navy hover:bg-ga-soft lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <p className="mr-auto text-sm font-medium text-[#687e85]">
          {role} workspace
        </p>
      </header>

      <main className="mx-auto max-w-[1416px] px-4 pt-6 pb-8 sm:px-[30px] sm:pt-7">
        <Outlet />
      </main>
    </div>
  );
}