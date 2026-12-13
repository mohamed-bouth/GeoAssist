import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import Loader from "../../../components/Loader";
import MapViewer from "../../../components/MapViewer";
import { getMyProfile } from "../../profiles/services/profile.service";
import {
  claimIntervention,
  getNearbyInterventions,
} from "../services/intervention.service";

const radiusOptions = [5, 10, 25, 50, 100];

export default function NearbyInterventionsPage() {
  const [radius, setRadius] = useState(10);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: profile,
    isPending: isProfilePending,
    isError: isProfileError,
    error: profileError,
  } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: getMyProfile,
  });

  const technicianCoordinates = profile?.location?.coordinates;
  const hasTechnicianLocation =
    profile?.location?.type === "Point" &&
    Array.isArray(technicianCoordinates) &&
    technicianCoordinates.length === 2 &&
    technicianCoordinates.every(Number.isFinite) &&
    technicianCoordinates[0] >= -180 &&
    technicianCoordinates[0] <= 180 &&
    technicianCoordinates[1] >= -90 &&
    technicianCoordinates[1] <= 90;
  const canSearchNearby =
    profile?.availability === true && hasTechnicianLocation;
  const {
    data: nearbyInterventions = [],
    isPending: areNearbyInterventionsPending,
    isError: areNearbyInterventionsError,
    error: nearbyInterventionsError,
  } = useQuery({
    queryKey: ["interventions", "nearby", radius],
    queryFn: () => getNearbyInterventions(radius),
    enabled: canSearchNearby,
  });

  const claimMutation = useMutation({
    mutationFn: claimIntervention,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["interventions", "my"] }),
        queryClient.invalidateQueries({ queryKey: ["interventions", "nearby"] }),
      ]);
      navigate("/interventions/my");
    },
  });

  function handleClaim(interventionId) {
    claimMutation.mutate(interventionId);
  }

  return (
    <div className="w-full">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
            Nearby interventions
          </h1>
          <p className="mt-1.5 text-sm text-ga-muted">
            Find and claim pending interventions near your location.
          </p>
        </div>
        <label
          htmlFor="nearby-radius"
          className="text-xs font-semibold text-ga-ink"
        >
          Search radius
          <select
            id="nearby-radius"
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
            className="ml-2 h-10 rounded-lg border border-ga-line bg-white px-3 text-sm font-normal"
          >
            {radiusOptions.map((option) => (
              <option key={option} value={option}>
                {option} km
              </option>
            ))}
          </select>
        </label>
      </div>

      {isProfilePending ? (
        <div className="flex min-h-40 items-center justify-center" role="status">
          <Loader size={5} />
          <span className="ml-3 text-sm text-ga-muted">
            Loading your technician profile...
          </span>
        </div>
      ) : isProfileError ? (
        <p className="text-sm text-red-600" role="alert">
          {profileError.response?.data?.message ?? profileError.message}
        </p>
      ) : !profile?.availability ? (
        <p className="rounded-xl border border-ga-line bg-white p-5 text-sm text-ga-muted">
          Turn on your availability in{" "}
          <Link
            to="/profiles"
            className="font-semibold text-[#078477] hover:underline"
          >
            your profile
          </Link>{" "}
          to search for nearby interventions.
        </p>
      ) : !hasTechnicianLocation ? (
        <p className="rounded-xl border border-ga-line bg-white p-5 text-sm text-ga-muted">
          Set your location in{" "}
          <Link
            to="/profiles"
            className="font-semibold text-[#078477] hover:underline"
          >
            your profile
          </Link>{" "}
          before searching nearby.
        </p>
      ) : (
        <>

          {areNearbyInterventionsPending ? (
            <div className="flex min-h-40 items-center justify-center" role="status">
              <Loader size={5} />
              <span className="ml-3 text-sm text-ga-muted">
                Searching nearby interventions...
              </span>
            </div>
          ) : areNearbyInterventionsError ? (
            <p className="text-sm text-red-600" role="alert">
              {nearbyInterventionsError.response?.data?.message ??
                nearbyInterventionsError.message}
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-ga-line bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-ga-line text-xs font-semibold text-[#70858c]">
                      <th scope="col" className="px-4 py-3.5">
                        Intervention
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Distance
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {nearbyInterventions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-8 text-center text-sm text-ga-muted"
                        >
                          No pending interventions found within this radius.
                        </td>
                      </tr>
                    ) : (
                      nearbyInterventions.map((intervention) => (
                        <tr
                          key={intervention._id}
                          className="border-b border-ga-line last:border-b-0"
                        >
                          <td className="max-w-[520px] px-4 py-4">
                            <p className="font-semibold text-ga-ink">
                              {intervention.title}
                            </p>
                            <p className="mt-1 text-xs text-ga-muted">
                              {intervention.description}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-ga-ink">
                            {Number.isFinite(intervention.distanceKm)
                              ? `${intervention.distanceKm.toFixed(1)} km`
                              : "—"}
                          </td>
                          <td className="px-4 py-4">
                            <button
                              type="button"
                              onClick={() => handleClaim(intervention._id)}
                              disabled={claimMutation.isPending}
                              className="inline-flex h-10 min-w-[150px] items-center justify-center rounded-lg bg-[#078477] px-4 text-sm font-semibold text-white transition hover:bg-[#066f64] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {claimMutation.isPending
                                ? "Claiming..."
                                : "Claim"}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {claimMutation.isError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {claimMutation.error.response?.data?.message ??
                claimMutation.error.message}
            </p>
          )}

          <section className="mt-8" aria-label="Nearby intervention locations">
            <h2 className="mb-3 text-base font-semibold text-ga-ink">
              Nearby intervention locations
            </h2>
            <MapViewer
              locations={nearbyInterventions.map(
                (intervention) => intervention.location
              )}
              markerLabels={nearbyInterventions.map(
                (intervention) => intervention.title
              )}
              centerLocation={profile.location}
              radius={radius * 1000}
              heightClass="h-[400px]"
            />
          </section>
        </>
      )}
    </div>
  );
}
