import { Search, RotateCcw } from "lucide-react";

import {
  APPLICATION_STATUSES,
} from "./StatusBadge";

export default function ApplicationFilters({
  search,
  status,
  jobType,
  onSearchChange,
  onStatusChange,
  onJobTypeChange,
  onReset,
}) {
  return (
    <div className="app-filters">

      <div className="app-search-box">
        <Search size={19} />

        <input
          type="search"
          aria-label="Search applications"
          placeholder="Search company, role or location..."
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
        />
      </div>

      <select
        aria-label="Filter by status"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value)
        }
      >
        <option value="">All Statuses</option>

        {APPLICATION_STATUSES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by job type"
        value={jobType}
        onChange={(event) =>
          onJobTypeChange(event.target.value)
        }
      >
        <option value="">All Job Types</option>
        <option value="Full-time">Full-time</option>
        <option value="Internship">Internship</option>
        <option value="Part-time">Part-time</option>
        <option value="Contract">Contract</option>
      </select>

      <button
        type="button"
        className="app-secondary-button"
        onClick={onReset}
      >
        <RotateCcw size={16} />
        Reset
      </button>

    </div>
  );
}