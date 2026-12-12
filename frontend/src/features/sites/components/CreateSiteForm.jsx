import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import MapPicker from "../../../components/MapPicker";
import { createSite, getSecteurByLocation } from "../services/site.service";

const inputClass =
  "h-11 w-full rounded-lg border border-ga-line bg-[#fcfdfd] px-3 text-sm text-ga-ink outline-none transition placeholder:text-[#7b9096] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15";

export default function CreateSiteForm() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const secteurQuery = useQuery({
    queryKey: ["secteur-by-location", location?.coordinates],
    queryFn: () => getSecteurByLocation(location),
    enabled: Boolean(location),
    retry: false,
  });

  const createSiteMutation = useMutation({
    mutationFn: createSite,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sites", "me"] });
      navigate("/sites");
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    if (!location || !secteurQuery.data?.active) return;

    createSiteMutation.mutate({
      name: name.trim(),
      address: address.trim(),
      location,
    });
  }

  function handleLocationChange(nextLocation) {
    setLocation(nextLocation);
    createSiteMutation.reset();
  }

  const secteur = secteurQuery.data;
  const secteurLabel = secteur?.label ?? secteur?.name ?? "Selected secteur";
  const canCreate =
    name.trim() &&
    address.trim() &&
    location &&
    secteur?.active &&
    !secteurQuery.isFetching &&
    !createSiteMutation.isPending;

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
          Create site
        </h1>
        <p className="mt-1.5 text-sm text-ga-muted">
          Choose an active sector and a location on the map.
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(340px,0.8fr)_minmax(0,1.2fr)]">
        <form
          onSubmit={handleSubmit}
          className="flex h-full flex-col rounded-xl border border-ga-line bg-white p-5 sm:p-6"
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="site-name"
                className="mb-2 block text-xs font-semibold text-ga-ink"
              >
                Site name
              </label>
              <input
                id="site-name"
                name="name"
                type="text"
                required
                minLength={3}
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter site name"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="site-address"
                className="mb-2 block text-xs font-semibold text-ga-ink"
              >
                Address
              </label>
              <input
                id="site-address"
                name="address"
                type="text"
                required
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter address"
                className={inputClass}
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-ga-ink">Sector</p>
              <div
                className="flex min-h-11 items-center rounded-lg border border-ga-line bg-[#fcfdfd] px-3"
                aria-live="polite"
              >
                {!location ? (
                  <span className="text-sm text-[#7b9096]">
                    Select a location on the map
                  </span>
                ) : secteurQuery.isFetching ? (
                  <span className="text-sm text-ga-muted">
                    Checking selected location...
                  </span>
                ) : secteurQuery.isError ? (
                  <span className="text-sm text-red-600" role="alert">
                    {secteurQuery.error.response?.data?.message ??
                      secteurQuery.error.message}
                  </span>
                ) : secteur ? (
                  <span className="flex items-center gap-2 text-sm font-medium text-ga-ink">
                    <span
                      className={`size-2 rounded-full ${
                        secteur.active ? "bg-[#168475]" : "bg-amber-500"
                      }`}
                    />
                    {secteurLabel}
                    {!secteur.active && " · Inactive"}
                  </span>
                ) : (
                  <span className="text-sm text-ga-muted">
                    No secteur found for this location.
                  </span>
                )}
              </div>
            </div>
          </div>

          {createSiteMutation.isError && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {createSiteMutation.error.response?.data?.message ??
                createSiteMutation.error.message}
            </p>
          )}

          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            <button
              type="submit"
              disabled={!canCreate}
              className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-lg bg-[#078477] px-5 text-sm font-semibold text-white transition hover:bg-[#066f64] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createSiteMutation.isPending ? "Creating..." : "Create site"}
            </button>
            <Link
              to="/sites"
              className="inline-flex h-11 min-w-[142px] items-center justify-center rounded-lg border border-ga-line bg-white px-5 text-sm font-semibold text-[#078477] hover:bg-ga-soft"
            >
              Cancel
            </Link>
          </div>
        </form>

        <MapPicker
          initialLocation={location}
          onLocationChange={handleLocationChange}
        />
      </div>
    </div>
  );
}
