import { Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import Loader from "../../../components/Loader";
import { getMySites } from "../services/site.service";
import MapViewer from "../../../components/MapViewer";

function SiteStatus({ status }) {
  const isActive = status === "active";

  return (
    <span
      className={`inline-flex min-w-[82px] justify-center rounded-full px-3 py-1.5 text-xs font-medium ${
        isActive
          ? "bg-[#e4f4ef] text-[#168475]"
          : "bg-[#fff1d9] text-[#a96714]"
      }`}
    >
      {isActive ? "Active" : "Locked"}
    </span>
  );
}

export default function SitesPage() {
  const {
    data: sites = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["sites", "me"],
    queryFn: getMySites,
  });

  if (isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center" role="status">
        <Loader size={5} />
        <span className="ml-3 text-sm text-ga-muted">Loading sites...</span>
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

  return (
    <div className="w-full">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
            My sites
          </h1>
          <p className="mt-1.5 text-sm text-ga-muted">
            Manage your own geolocated sites.
          </p>
        </div>

        <Link
          to="/sites/new"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#078477] px-5 text-sm font-semibold text-white transition hover:bg-[#066f64]"
        >
          <Plus size={17} />
          Add site
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-ga-line bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-ga-line text-xs font-semibold text-[#70858c]">
                <th scope="col" className="px-4 py-3.5">Site</th>
                <th scope="col" className="px-4 py-3.5">Address</th>
                <th scope="col" className="px-4 py-3.5">Sector</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {sites.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-sm text-ga-muted"
                  >
                    You don&apos;t have any sites yet.
                  </td>
                </tr>
              ) : sites.map((site) => (
                <tr
                  key={site._id}
                  className="border-b border-ga-line last:border-b-0"
                >
                  <th scope="row" className="px-4 py-4 font-semibold text-ga-ink">
                    {site.name}
                  </th>
                  <td className="px-4 py-4 text-ga-ink">{site.address}</td>
                  <td className="max-w-[200px] truncate px-4 py-4 text-ga-ink">
                    {typeof site.secteur === "object"
                      ? site.secteur?.label ?? site.secteur?.name ?? "—"
                      : site.secteur}
                  </td>
                  <td className="px-4 py-4">
                    <SiteStatus status={site.status} />
                  </td>
                  <td className="px-4 py-4">
                    <Link
                      to={`/sites/${site._id}/edit`}
                      className="font-medium text-ga-ink hover:text-[#078477]"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <section className="mt-8" aria-label="Intervention locations">
        <h2 className="mb-3 text-base font-semibold text-ga-ink">
            Sites locations
        </h2>
        <MapViewer locations={sites.map(site => site.location)}/>
      </section>
    </div>
  );
}
