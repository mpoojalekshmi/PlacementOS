import {
  Search,
  RotateCcw,
} from "lucide-react";

import {
  TOPICS,
  DIFFICULTIES,
  STATUSES,
  PLATFORMS,
} from "./DifficultyBadge";

export default function DSAFilters({
  filters,
  onChange,
  onReset,
}) {
  const fields = [
    {
      name: "topic",
      label: "All Topics",
      options: TOPICS,
    },
    {
      name: "difficulty",
      label: "All Difficulties",
      options: DIFFICULTIES,
    },
    {
      name: "status",
      label: "All Statuses",
      options: STATUSES,
    },
    {
      name: "platform",
      label: "All Platforms",
      options: PLATFORMS,
    },
  ];

  return (
    <div className="dsa-filters">

      <div className="dsa-search">
        <Search size={18} />

        <input
          type="search"
          placeholder="Search problems..."
          aria-label="Search problems"
          maxLength={200}
          value={filters.search}
          onChange={(event) =>
            onChange("search", event.target.value)
          }
        />
      </div>

      {fields.map((field) => (
        <select
          key={field.name}
          aria-label={field.label}
          value={filters[field.name]}
          onChange={(event) =>
            onChange(
              field.name,
              event.target.value
            )
          }
        >
          <option value="">
            {field.label}
          </option>

          {field.options.map((option) => (
            <option
              key={option}
              value={option}
            >
              {option}
            </option>
          ))}
        </select>
      ))}

      <select
        aria-label="Revision filter"
        value={filters.revisionRequired}
        onChange={(event) =>
          onChange(
            "revisionRequired",
            event.target.value
          )
        }
      >
        <option value="">All Revisions</option>
        <option value="true">Revision Required</option>
        <option value="false">No Revision Required</option>
      </select>

      <button
        type="button"
        className="dsa-secondary-button"
        onClick={onReset}
      >
        <RotateCcw size={16} />
        Reset
      </button>

    </div>
  );
}