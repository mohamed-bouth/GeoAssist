
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  House,
} from "lucide-react";

import Loader from "../../../components/Loader";

import { useAuth } from "../../auth/context/AuthContext";

export default function NotFoundPage() {

  const { user, isLoading } = useAuth()

   if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  console.log(user)

  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-[620px] text-center">

        {/* Illustration */}
        <div className="relative mx-auto mb-8 flex size-32 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-ga-mint/20" />

          <div className="relative grid size-24 place-items-center rounded-[28px] border border-ga-line bg-white shadow-sm">
            <Compass
              size={43}
              strokeWidth={1.5}
              className="text-ga-navy"
            />
          </div>

          <span className="absolute -right-1 top-2 grid size-9 place-items-center rounded-full border-4 border-ga-workspace bg-ga-mint text-ga-navy">
            <span className="size-2 rounded-full bg-ga-navy" />
          </span>
        </div>

        {/* Error code */}
        <p className="mb-3 text-sm font-bold tracking-[0.3em] text-ga-mint">
          ERROR 404
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-ga-navy sm:text-5xl">
          Page not found
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#6d858e] sm:text-base">
          The page you're looking for doesn't exist or may have
          been moved. Let's get you back on track.
        </p>

        {/* Actions */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/dashboard"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ga-navy px-6 text-sm font-semibold text-white transition hover:bg-[#163845] sm:w-auto"
          >
            <House size={17} />
            Back to dashboard
            <ArrowRight size={16} />
          </Link>

          <Link
            to={ user.role === "client" ? "/profiles/client" : "/profiles/technician"}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-ga-line bg-white px-6 text-sm font-semibold text-ga-navy transition hover:bg-ga-soft sm:w-auto"
          >
            <ArrowLeft size={16} />
            Go to profiles
          </Link>
        </div>

        {/* Footer note */}
        <div className="mt-12 border-t border-ga-line pt-6">
          <p className="text-xs text-[#91a4aa]">
            GeoAssist · Field Operations Platform
          </p>
        </div>
      </div>
    </div>
  );
}
