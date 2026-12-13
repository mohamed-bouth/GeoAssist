import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import Loader from "../../../components/Loader";
import MapViewer from "../../../components/MapViewer";
import { useAuth } from "../../auth/context/AuthContext";
import { getStatistics } from "../services/statistic.service";

const statusOrder = ["pending", "assigned", "in_progress", "completed"];

const statusStyles = {
    pending: "bg-[#fff1dc] text-[#9a6414]",
    assigned: "bg-[#e8eff8] text-[#456887]",
    in_progress: "bg-[#dfeeee] text-[#2f7975]",
    completed: "bg-[#daf1e8] text-[#16745a]",
};

function formatStatus(status) {
    return status
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

export default function StatisticsPage() {
    const { user } = useAuth();
    const {
        data: statistics = [],
        isPending,
        isError,
        error,
    } = useQuery({
        queryKey: ["statistics", user?.role, user?.id],
        queryFn: getStatistics,
    });

    if (isPending) {
        return (
            <div className="flex min-h-40 items-center justify-center" role="status">
                <Loader size={5} />
                <span className="ml-3 text-sm text-ga-muted">Loading statistics...</span>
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

    const data = statistics[0] ?? { total: [], locations: [], byStatus: [] };
    const total = data.total?.[0]?.count ?? 0;
    const locations = data.locations ?? [];
    const statusTotals = new Map(
        (data.byStatus ?? []).map(({ status, total: count }) => [status, count])
    );
    const completed = statusTotals.get("completed") ?? 0;
    const active = statusOrder
        .filter((status) => status !== "completed")
        .reduce((sum, status) => sum + (statusTotals.get(status) ?? 0), 0);

    return (
        <div className="w-full">
            <div className="mb-7">
                <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
                    Statistics
                </h1>
                <p className="mt-1.5 text-sm text-ga-muted">
                    {user?.role === "technician"
                        ? "Monitor interventions assigned to you."
                        : "Monitor your sites and reported interventions."}
                </p>
            </div>

            <section
                aria-label="Intervention summary"
                className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
                <article className="min-h-[140px] rounded-lg border border-ga-line bg-white p-5">
                    <p className="text-sm font-medium text-ga-muted">Total interventions</p>
                    <p className="mt-5 text-[32px] font-bold leading-none text-ga-ink">
                        {total}
                    </p>
                </article>

                <article className="min-h-[140px] rounded-lg border border-ga-line bg-white p-5">
                    <p className="text-sm font-medium text-ga-muted">Completed</p>
                    <p className="mt-5 text-[32px] font-bold leading-none text-ga-ink">
                        {completed}
                    </p>
                    <p className="mt-3 text-xs text-ga-muted">
                        {active} currently active
                    </p>
                </article>

                <article className="min-h-[140px] rounded-lg border border-ga-line bg-white p-5">
                    <p className="mb-4 text-sm font-medium text-ga-muted">By status</p>
                    <div className="grid grid-cols-2 gap-2">
                        {statusOrder.map((status) => (
                            <div
                                key={status}
                                className={`flex items-center justify-between rounded-md px-2.5 py-2 text-xs ${statusStyles[status]}`}
                            >
                                <span>{formatStatus(status)}</span>
                                <strong>{statusTotals.get(status) ?? 0}</strong>
                            </div>
                        ))}
                    </div>
                </article>
            </section>

            <section className="mt-8" aria-label="Intervention locations">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-ga-ink">
                        Intervention locations
                    </h2>
                    <span className="inline-flex items-center gap-1.5 text-xs text-ga-muted">
                        <MapPin size={14} />
                        {locations.length} point{locations.length === 1 ? "" : "s"}
                    </span>
                </div>

                {locations.length > 0 ? (
                    <MapViewer
                        locations={locations.map((location) => location.location)}
                        heightClass="h-[380px]"
                    />
                ) : (
                    <div className="grid h-[260px] place-items-center rounded-lg border border-ga-line bg-white text-sm text-ga-muted">
                        No intervention locations to show.
                    </div>
                )}
            </section>
        </div>
    );
}
