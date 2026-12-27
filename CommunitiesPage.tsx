import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import CommunityCard from "../components/CommunityCard";
import { getCommunities } from "../api/communities";
import type { Community } from "../types/community";
import { useDebounce } from "../hooks/useDebounce";

export default function CommunitiesPage() {
  const [searchInput, setSearchInput] = useState("");
  const searchTerm = useDebounce(searchInput.trim(), 350);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) { event.preventDefault(); }

  function clearSearch() {
    setSearchInput("");
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadCommunities() {
      setLoading(true);
      setError("");

      try {
        const result = await getCommunities(searchTerm, controller.signal);
        setCommunities(result);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCommunities();
    return () => controller.abort();
  }, [searchTerm]);

  return (
    <section className="page">
      <div className="page-heading">
        <p className="eyebrow">DISCOVER • CONNECT • PARTICIPATE</p>
        <h1>Communities Directory</h1>
        <p className="page-intro">
          Discover communities, explore shared interests, and find people to
          connect with.
        </p>
      </div>

      <form className="search-form" onSubmit={handleSearch} role="search">
        <label className="sr-only" htmlFor="community-search">
          Search communities by name
        </label>
        <input
          id="community-search"
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search communities by name..."
          aria-describedby="search-help"
        />
        {searchInput && (
          <button
            type="button"
            className="button button--secondary"
            onClick={clearSearch}
          >
            Clear
          </button>
        )}
      </form>
      <p id="search-help" className="search-help">Results update automatically as you type.</p>

      <div className="results-heading">
        <h2>{searchTerm ? `Results for “${searchTerm}”` : "Explore communities"}</h2>
        {!loading && !error && (
          <span className="result-count">
            {communities.length} {communities.length === 1 ? "community" : "communities"}
          </span>
        )}
      </div>

      {loading && (
        <div className="state-panel" role="status" aria-live="polite">
          Loading communities...
        </div>
      )}

      {!loading && error && (
        <div className="state-panel state-panel--error" role="alert">
          <h3>Could not load communities</h3>
          <p>{error}</p>
          <p>
            Check that the NestJS API is running and that GET /api/communities
            is available to the current user.
          </p>
        </div>
      )}

      {!loading && !error && communities.length === 0 && (
        <div className="state-panel">
          <h3>No communities found</h3>
          <p>
            {searchTerm
              ? "Try another search term or clear your search."
              : "There are no communities to display yet."}
          </p>
        </div>
      )}

      {!loading && !error && communities.length > 0 && (
        <div className="communities-grid">
          {communities.map((community) => (
            <CommunityCard key={community.id} community={community} />
          ))}
        </div>
      )}
    </section>
  );
}
