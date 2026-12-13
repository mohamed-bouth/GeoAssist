import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import Loader from "../../../components/Loader";
import MapViewer from "../../../components/MapViewer";
import { getMyInterventions } from "../services/intervention.service";

function formatStatus(status) {
    return status
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function MyInterventions() {
    const { user } = useAuth();
    const {
        data: interventions = [],
        isPending,
        isError,
        error,
    } = useQuery({
        queryKey: ["interventions", "my"],
        queryFn: getMyInterventions,
    });

    if (isPending) {
        return (
            <div className="flex min-h-40 items-center justify-center" role="status">
                <Loader size={5} />
                <span className="ml-3 text-sm text-ga-muted">
                    Loading interventions...
                </span>
            </div>
        );
    }

    if (isError) {
        return (
            <p className="text-sm text-red-600" role="alert">
                {error.response?.data?.message ?? error.message}
            </p>
        );
    }

    const description = user?.role === "technician"
        ? "View interventions assigned to you."
        : "View interventions reported by you.";

    return (
        <div className="w-full">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
                        My interventions
                    </h1>
                    <p className="mt-1.5 text-sm text-ga-muted">
                        {description}
                    </p>
                </div>
                {user?.role === "client" && (
                    <Link
                        to="/interventions/new"
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#078477] px-5 text-sm font-semibold text-white transition hover:bg-[#066f64]"
                    >
                        <Plus size={17} />
                        Report intervention
                    </Link>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-ga-line bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
                        <thead>
                            <tr className="border-b border-ga-line text-xs font-semibold text-[#70858c]">
                                <th scope="col" className="px-4 py-3.5">Intervention</th>
                                <th scope="col" className="px-4 py-3.5">Site</th>
                                <th scope="col" className="px-4 py-3.5">Sector</th>
                                <th scope="col" className="px-4 py-3.5">Status</th>
                                <th scope="col" className="px-4 py-3.5">Reported</th>
                            </tr>
                        </thead>
                        <tbody>
                            {interventions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-sm text-ga-muted"
                                    >
                                        You don&apos;t have any interventions yet.
                                    </td>
                                </tr>
                            ) : interventions.map((intervention) => (
                                <tr
                                    key={intervention._id}
                                    className="border-b border-ga-line last:border-b-0"
                                >
                                    <td className="max-w-[320px] px-4 py-4">
                                        <Link
                                            to={`/interventions/${intervention._id}`}
                                            className="font-semibold text-ga-ink hover:text-[#078477]"
                                        >
                                            {intervention.title}
                                        </Link>
                                        <p className="mt-1 truncate text-xs text-ga-muted">
                                            {intervention.description}
                                        </p>
                                    </td>
                                    <td className="px-4 py-4 text-ga-ink">
                                        {intervention.site?.name ??
                                            (typeof intervention.site === "string"
                                                ? `Site ${intervention.site.slice(-6)}`
                                                : "—")}
                                    </td>
                                    <td className="px-4 py-4 text-ga-ink">
                                        {intervention.secteur?.label ??
                                            (typeof intervention.secteur === "string"
                                                ? `Sector ${intervention.secteur.slice(-6)}`
                                                : "—")}
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className="inline-flex rounded-full bg-[#edf3f6] px-3 py-1.5 text-xs font-medium text-[#385768]">
                                            {formatStatus(intervention.status)}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-ga-ink">
                                        {formatDate(intervention.createdAt)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <section className="mt-8" aria-label="Intervention locations">
                <h2 className="mb-3 text-base font-semibold text-ga-ink">
                    Intervention locations
                </h2>
                <MapViewer
                    locations={interventions.map(
                        (intervention) => intervention.location
                    )}
                />
            </section>
        </div>
    );
}