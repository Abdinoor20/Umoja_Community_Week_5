import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCommunity } from "../api/communities";
import type { Community } from "../types/community";
import JoinButton from "../components/JoinButton";

export default function CommunityPage() {
  const { id } = useParams<{ id: string }>();
  const [community, setCommunity] = useState<Community | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCommunity() {
      if (!id) {
        setError("A community ID was not provided.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setCommunity(null);

      try {
        const result = await getCommunity(id, controller.signal);
        setCommunity(result);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCommunity();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <div className="state-panel" role="status">Loading community...</div>;
  }

  if (error || !community) {
    return (
      <section className="page">
        <div className="state-panel state-panel--error" role="alert">
          <h1>Community unavailable</h1>
          <p>{error || "The requested community could not be found."}</p>
          <Link className="text-link" to="/">← Back to communities</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <Link className="back-link" to="/">← Back to communities</Link>
      <article className="community-detail">
        <p className="eyebrow">COMMUNITY DETAILS</p>
        <span className="community-card__type">{community.type}</span>
        <h1>{community.name}</h1>
        <p className="community-detail__description">
          {community.description || "No description has been provided yet."}
        </p>
        <JoinButton communityId={community.id} />
        {community.createdAt && (
          <p className="community-detail__date">
            Created {new Date(community.createdAt).toLocaleDateString()}
          </p>
        )}
      </article>
    </section>
  );
}
