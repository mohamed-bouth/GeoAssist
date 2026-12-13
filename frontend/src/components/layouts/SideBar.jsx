import { X } from "lucide-react";
import { NavLink } from "react-router";
import { useAuth } from "../../features/auth/context/AuthContext";

export default function Sidebar({ onClose }) {
    const { logout, user } = useAuth()
    const isClient = user?.role === "client"
    const navigationItems = isClient
        ? [
            { name: "Statistics", to: "/statistics" },
            { name: "My sites", to: "/sites" },
            { name: "My interventions", to: "/interventions/my" },
            { name: "My profile", to: "/profiles" },
        ]
        : [
            { name: "Statistics", to: "/statistics" },
            { name: "My profile", to: "/profiles" },
            { name: "My interventions", to: "/interventions/my" },
            { name: "Nearby interventions", to: "/interventions/nearby" },  
        ]

    return (
        <aside className="flex h-full min-h-[25rem] w-[246px] flex-col bg-ga-navy pb-6 text-white">
            <div className="flex items-center justify-between gap-2 px-6 pt-[26px]">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-ga-mint text-[23px] font-bold text-ga-navy"
                    >
                        G
                    </span>
                    <div>
                        <p className="text-[22px] leading-6 font-bold tracking-[-.016em]">
                            GeoAssist
                        </p>
                        <p className="mt-0.5 text-[9px] leading-3 text-[#acc6cd] uppercase">
                            Field operations
                        </p>
                    </div>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close workspace navigation"
                        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-[#c9dddf] hover:bg-white/10"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                )}
            </div>

            <nav aria-label="Workspace navigation" className="mt-11 px-3.5">
                <p className="mb-3.5 px-2.5 text-[10px] leading-4 font-semibold text-[#a9c5cb] uppercase">
                    {isClient ? "Client workspace" : "Technician workspace"}
                </p>

                <ul className="space-y-[9px] text-[14px] leading-5">
                    {navigationItems.map((item) => (
                        <li key={item.name}>
                            {item.to ? (
                                <NavLink
                                    to={item.to}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        isActive
                                            ? "relative flex h-11 items-center rounded-lg bg-[#163845] px-5 font-semibold text-ga-mint"
                                            : "flex h-11 items-center px-5 text-[#ccdde0]"
                                    }
                                >
                                    {item.name}
                                </NavLink>
                            ) : (
                                <span
                                    aria-disabled="true"
                                    className="flex h-11 items-center px-5 text-[#ccdde0]"
                                >
                                    {item.name}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="mt-auto px-6 pt-8">
                <p className="mb-5 text-xs text-[#a9c5cb]">
                    Signed in as {user?.role ?? "user"}
                </p>
                <button
                    onClick={logout}
                    className="inline-flex min-h-10 items-center text-sm leading-5 font-medium underline-offset-4 hover:underline"
                >
                    Sign out
                </button>
            </div>
        </aside>
    );
}