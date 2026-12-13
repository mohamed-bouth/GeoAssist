import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import Loader from "../../../components/Loader";
import MapViewer from "../../../components/MapViewer";
import { getMySites } from "../../sites/services/site.service";
import { createIntervention } from "../services/intervention.service";

const inputClass =
  "h-11 w-full rounded-lg border border-ga-line bg-[#fcfdfd] px-3 text-sm text-ga-ink outline-none transition placeholder:text-[#7b9096] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15";

export default function CreateInterventionPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [siteId, setSiteId] = useState("");
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: sites = [],
    isPending: areSitesLoading,
    isError: areSitesError,
    error: sitesError,
  } = useQuery({
    queryKey: ["sites", "me"],
    queryFn: getMySites,
  });

  const activeSites = sites.filter((site) => site.status === "active");
  const selectedSite = activeSites.find((site) => site._id === siteId);

  const createMutation = useMutation({
    mutationFn: createIntervention,
    onSuccess: async (intervention) => {
      await queryClient.invalidateQueries({
        queryKey: ["interventions", "my"],
      });
      navigate(`/interventions/${intervention._id}`);
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    if (!selectedSite) return;

    createMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      site: selectedSite._id,
    });
  }

  if (areSitesLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center" role="status">
        <Loader size={5} />
        <span className="ml-3 text-sm text-ga-muted">Loading your sites...</span>
      </div>
    );
  }

  if (areSitesError) {
    return (
      <p className="text-sm text-red-600" role="alert">
        {sitesError.response?.data?.message ?? sitesError.message}
      </p>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
          Report an intervention
        </h1>
        <p className="mt-1.5 text-sm text-ga-muted">
          Describe the issue and select one of your active sites.
        </p>
      </div>

      {activeSites.length === 0 ? (
        <section className="rounded-xl border border-ga-line bg-white p-6">
          <p className="text-sm text-ga-ink">
            You need an active site before you can report an intervention.
          </p>
          <Link
            to="/sites"
            className="mt-4 inline-flex text-sm font-semibold text-[#078477] hover:underline"
          >
            View my sites
          </Link>
        </section>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(340px,0.9fr)_minmax(0,1.1fr)]">
          <form
            onSubmit={handleSubmit}
            className="flex h-full flex-col rounded-xl border border-ga-line bg-white p-5 sm:p-6"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="intervention-title"
                  className="mb-2 block text-xs font-semibold text-ga-ink"
                >
                  Title
                </label>
                <input
                  id="intervention-title"
                  name="title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Briefly describe the issue"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="intervention-description"
                  className="mb-2 block text-xs font-semibold text-ga-ink"
                >
                  Description
                </label>
                <textarea
                  id="intervention-description"
                  name="description"
                  required
                  rows={5}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe what happened and any relevant details"
                  className="w-full resize-y rounded-lg border border-ga-line bg-[#fcfdfd] px-3 py-2.5 text-sm text-ga-ink outline-none placeholder:text-[#7b9096] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="intervention-site"
                  className="mb-2 block text-xs font-semibold text-ga-ink"
                >
                  Site
                </label>
                <select
                  id="intervention-site"
                  name="site"
                  required
                  value={siteId}
                  onChange={(event) => setSiteId(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a site</option>
                  {activeSites.map((site) => (
                    <option key={site._id} value={site._id}>
                      {site.name} — {site.address}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-ga-muted">
                  The site location and sector are attached automatically.
                </p>
              </div>
            </div>

            {createMutation.isError && (
              <p className="mt-4 text-sm text-red-600" role="alert">
                {createMutation.error.response?.data?.message ??
                  createMutation.error.message}
              </p>
            )}

            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              <button
                type="submit"
                disabled={
                  !title.trim() ||
                  !description.trim() ||
                  !selectedSite ||
                  createMutation.isPending
                }
                className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-lg bg-[#078477] px-5 text-sm font-semibold text-white transition hover:bg-[#066f64] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createMutation.isPending
                  ? "Submitting..."
                  : "Submit intervention"}
              </button>
              <Link
                to="/interventions/my"
                className="inline-flex h-11 min-w-[142px] items-center justify-center rounded-lg border border-ga-line bg-white px-5 text-sm font-semibold text-[#078477] hover:bg-ga-soft"
              >
                Cancel
              </Link>
            </div>
          </form>

          <section aria-label="Selected site location">
            {selectedSite ? (
              <>
                <div className="mb-3">
                  <h2 className="text-sm font-semibold text-ga-ink">
                    {selectedSite.name}
                  </h2>
                  <p className="mt-1 text-sm text-ga-muted">
                    {selectedSite.address}
                  </p>
                </div>
                <MapViewer
                  locations={selectedSite.location}
                  heightClass="h-[360px]"
                />
              </>
            ) : (
              <>
                <div className="mb-3">
                  <h2 className="text-sm font-semibold text-ga-ink">
                    Select Site to preview the Location
                  </h2>
                  <p className="mt-1 text-sm text-ga-muted">
                    choose from the site you created
                  </p>
                </div>
                <MapViewer
                  heightClass="h-[360px]"
                />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
