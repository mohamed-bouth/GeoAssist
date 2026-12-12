import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import MapPicker from "../../../components/MapPicker";
import {
  getSecteurByLocation,
  updateSite,
} from "../services/site.service";

const inputClass =
  "h-11 w-full rounded-lg border border-ga-line bg-[#fcfdfd] px-3 text-sm text-ga-ink outline-none transition placeholder:text-[#7b9096] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15";

function isSameLocation(first, second) {
  return (
    first?.type === "Point" &&
    second?.type === "Point" &&
    first.coordinates?.[0] === second.coordinates?.[0] &&
    first.coordinates?.[1] === second.coordinates?.[1]
  );
}

export default function EditSiteForm({ site }) {
  const [name, setName] = useState(site.name);
  const [address, setAddress] = useState(site.address);
  const [location, setLocation] = useState(site.location);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const secteurQuery = useQuery({
    queryKey: ["secteur-by-location", location?.coordinates],
    queryFn: () => getSecteurByLocation(location),
    enabled: Boolean(location),
    retry: false,
  });

  const updateSiteMutation = useMutation({
    mutationFn: (payload) => updateSite(site._id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sites", "me"] });
      await queryClient.invalidateQueries({ queryKey: ["site", site._id] });
      navigate("/sites");
    },
  });

  const locationChanged = !isSameLocation(location, site.location);
  const hasChanges =
    name.trim() !== site.name ||
    address.trim() !== site.address ||
    locationChanged;
  const canSave =
    name.trim() &&
    address.trim() &&
    hasChanges &&
    location &&
    (!locationChanged ||
      (secteurQuery.data?.active && !secteurQuery.isFetching)) &&
    !updateSiteMutation.isPending;

  function handleSubmit(event) {
    event.preventDefault();

    if (!canSave) return;

    const payload = {
      name: name.trim(),
      address: address.trim(),
    };

    if (locationChanged) {
      payload.location = location;
    }

    updateSiteMutation.mutate(payload);
  }

  function handleLocationChange(nextLocation) {
    setLocation(nextLocation);
    updateSiteMutation.reset();
  }

  const secteur = secteurQuery.data;
  const secteurLabel = secteur?.label ?? secteur?.name ?? "Selected secteur";

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
          Edit site
        </h1>
        <p className="mt-1.5 text-sm text-ga-muted">
          Update your site details or choose a new location on the map.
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
                className={inputClass}
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-ga-ink">Sector</p>
              <div
                className="flex min-h-11 items-center rounded-lg border border-ga-line bg-[#fcfdfd] px-3"
                aria-live="polite"
              >
                {secteurQuery.isFetching ? (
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

          {updateSiteMutation.isError && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {updateSiteMutation.error.response?.data?.message ??
                updateSiteMutation.error.message}
            </p>
          )}

          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-lg bg-[#078477] px-5 text-sm font-semibold text-white transition hover:bg-[#066f64] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updateSiteMutation.isPending ? "Saving..." : "Save changes"}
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
