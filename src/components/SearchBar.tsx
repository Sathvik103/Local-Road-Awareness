/**
 * SearchBar – placeholder skeleton
 *
 * Renders a search input at the top of the map.
 * Full filtering logic will be wired in a later step.
 */
const SearchBar: React.FC = () => {
  return (
    <div
      className="absolute top-3 left-1/2 -translate-x-1/2 z-10 w-[min(480px,calc(100%-2rem))]"
      role="search"
      aria-label="Search roads and landmarks"
    >
      <div className="flex items-center gap-2 bg-white rounded-lg shadow-md border border-gray-200 px-3 py-2">
        {/* Search icon */}
        <svg
          className="w-4 h-4 text-gray-400 shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
          />
        </svg>

        <input
          type="search"
          placeholder="Search roads, landmarks…"
          className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent outline-none"
          aria-label="Search roads and landmarks"
          // onChange handler will be added in Phase 5
        />
      </div>
    </div>
  );
};

export default SearchBar;
