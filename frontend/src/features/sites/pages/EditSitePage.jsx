import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import Loader from "../../../components/Loader";
import EditSiteForm from "../components/EditSiteForm";
import { getSite } from "../services/site.service";

export default function EditSitePage() {
  const { id } = useParams();
  const {
    data: site,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["site", id],
    queryFn: () => getSite(id),
  });

  if (isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center" role="status">
        <Loader size={5} />
        <span className="ml-3 text-sm text-ga-muted">Loading site...</span>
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

  return <EditSiteForm key={site._id} site={site} />;
}
