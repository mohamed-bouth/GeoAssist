
import { RefreshCw, UserRound } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import PersonalInformation from "../components/PersonalInformation";
import AccountInformation from "../components/AccountInformation";
import Loader from "../../../components/Loader";
import {
    getMyProfile,
    updateAvailability,
    updateLocation,
} from "../services/profile.service";
import MapPicker from "../../../components/MapPicker";
import { useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";

export default function ProfilePage() {
    const { user } = useAuth()
    const [location, setLocation] = useState(null)
    const queryClient = useQueryClient();

    const {
        data: profile,
        isPending,
        isError,
        error,
    } = useQuery({
        queryKey: ["profile", "me"],
        queryFn: getMyProfile,
    });


    const locationMutation = useMutation({
        mutationFn: updateLocation,
    })

    const availabilityMutation = useMutation({
        mutationFn: updateAvailability,
        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(["profile", "me"], (currentProfile) =>
                currentProfile
                    ? {
                        ...currentProfile,
                        availability: updatedProfile.availability,
                    }
                    : currentProfile
            );
        },
    });

    async function handleLocationService() {
        if (!location) {
            console.error("no location selected!")
        }
        locationMutation.mutate({ location })
    }

    function handleLocationChange(geoJSON) {
        setLocation(geoJSON)
    }

    if (isPending) {
        return (
            <div className="flex min-h-40 items-center justify-center" role="status">
                <Loader size={5} />
                <span className="ml-3 text-sm text-ga-muted">Loading profile...</span>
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

    const name = profile.name || "Unnamed user";
    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
    const role = profile.role
        ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
        : "Unknown";
    const status = profile.status || "Unknown";
    const isActive = status.toLowerCase() === "active";

    return (
        <div className="w-full">
            <div className="mb-5">

                <h1 className="text-[28px] font-bold tracking-[-.045em] sm:text-[32px]">
                    My Profile
                </h1>

                <p className="mt-1.5 text-sm text-ga-muted">
                    Manage your personal and account information.
                </p>
            </div>

            <div className="grid gap-4">
                {/* Profile Summary */}
                <section className="flex flex-col gap-3.5 rounded-xl border border-ga-line bg-white p-4 shadow-[0_1px_2px_#112b3906] sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="grid size-14 shrink-0 place-items-center rounded-full border border-[#c8e7dc] bg-[#dcf1e9] text-xl font-semibold text-[#145e52] sm:size-16">
                            {initials}
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-[19px] font-semibold sm:text-[22px]">
                                {name}
                            </h2>

                            <p className="mt-0.5 text-[13px] text-ga-muted">
                                {profile.email}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf3f6] px-2.5 py-1 text-xs font-semibold text-[#385768]">
                                    <UserRound size={12} />
                                    {role}
                                </span>

                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isActive ? "bg-[#e7f6ee] text-[#185f50]" : "bg-[#edf3f6] text-[#385768]"}`}>
                                    <span className={`size-1.5 rounded-full ${isActive ? "bg-[#23876b]" : "bg-[#71858c]"}`} />
                                    {status}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Information Cards */}
                <div className="grid items-start gap-4 md:grid-cols-[1.2fr_1fr] lg:grid-cols-1 min-[1160px]:grid-cols-[1.2fr_1fr]">
                    <PersonalInformation profile={profile} />

                    <AccountInformation
                        profile={profile}
                        isAvailabilityPending={availabilityMutation.isPending}
                        availabilityError={
                            availabilityMutation.error?.response?.data?.message ??
                            availabilityMutation.error?.message
                        }
                        onAvailabilityChange={(availability) =>
                            availabilityMutation.mutate({ availability })
                        }
                    />

                    {user.role === "technician" && <div className="w-full space-y-3">
                        <MapPicker
                            initialLocation={profile.location}
                            onLocationChange={handleLocationChange}
                        />

                        <div className="flex w-full items-center justify-between gap-">
                            <div className="justify-start">
                                {locationMutation.isSuccess && (
                                    <p className="text-sm font-medium text-green-600" role="status">
                                        Location updated successfully!
                                    </p>
                                )}

                                {locationMutation.isError && (
                                    <p className="text-sm font-medium text-red-600" role="alert">
                                        {locationMutation.error.response?.data?.message ??
                                            "Failed to update location."}
                                    </p>
                                )}
                            </div>

                            <div className="justify-end">
                                <button
                                    onClick={handleLocationService}
                                    type="button"
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#103744] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#174c5c]"
                                >
                                    <RefreshCw size={16} />
                                    Update location
                                </button>
                            </div>
                        </div>
                    </div>}

                </div>
            </div>
        </div>
    );
}
