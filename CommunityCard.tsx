import { Link } from "react-router-dom";
import type { Community } from "../types/community";

interface CommunityCardProps {
  community: Community;
}

export default function CommunityCard({ community }: CommunityCardProps) {
  return (
    <article className="community-card">
      <div className="community-card__body">
        <span className="community-card__type">
          {community.type || "Community"}
        </span>
        <h2>{community.name}</h2>
        <p>{community.description || "No description has been provided yet."}</p>
      </div>
      <Link className="text-link" to={`/communities/${community.id}`}>
        View community <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
