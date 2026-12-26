import { RotateCcw } from "lucide-react";

export const CATEGORY_TOPICS = {
  "Quantitative Aptitude": [
    "Number System",
    "Remainders",
    "Unit Digit",
    "Percentages",
    "Averages",
    "Profit and Loss",
    "Ratio and Proportion",
    "Time and Work",
    "Pipes and Cisterns",
    "Time Speed Distance",
    "Simple Interest",
    "Compound Interest",
    "Probability",
    "Permutations and Combinations",
    "Mixtures and Alligations",
    "HCF and LCM",
    "Mensuration",
    "Data Interpretation",
    "Other",
  ],

  "Logical Reasoning": [
    "Blood Relations",
    "Coding Decoding",
    "Number Series",
    "Direction Sense",
    "Seating Arrangement",
    "Syllogism",
    "Puzzles",
    "Analogies",
    "Data Sufficiency",
    "Other",
  ],

  "Verbal Ability": [
    "Grammar",
    "Synonyms",
    "Antonyms",
    "Idioms",
    "Reading Comprehension",
    "Sentence Correction",
    "Para Jumbles",
    "Vocabulary",
    "Other",
  ],
};

export const CATEGORIES =
  Object.keys(CATEGORY_TOPICS);

export const TOPICS = [
  ...new Set(
    Object.values(CATEGORY_TOPICS).flat()
  ),
];

export const DIFFICULTIES = [
  "Easy",
  "Medium",
  "Hard",
  "Mixed",
];

export default function AptitudeFilters({
  filters,
  onChange,
  onReset,
}) {
  const availableTopics = filters.category
    ? CATEGORY_TOPICS[filters.category]
    : TOPICS;

  return (
    <div className="apt-filters">

      <label>
        Category

        <select
          value={filters.category}
          onChange={(event) =>
            onChange("category", event.target.value)
          }
        >
          <option value="">All Categories</option>

          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label>
        Topic

        <select
          value={filters.topic}
          onChange={(event) =>
            onChange("topic", event.target.value)
          }
        >
          <option value="">All Topics</option>

          {availableTopics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </label>

      <label>
        Difficulty

        <select
          value={filters.difficulty}
          onChange={(event) =>
            onChange("difficulty", event.target.value)
          }
        >
          <option value="">All Difficulties</option>

          {DIFFICULTIES.map((difficulty) => (
            <option
              key={difficulty}
              value={difficulty}
            >
              {difficulty}
            </option>
          ))}
        </select>
      </label>

      <label>
        From Date

        <input
          type="date"
          value={filters.from}
          onChange={(event) =>
            onChange("from", event.target.value)
          }
        />
      </label>

      <label>
        To Date

        <input
          type="date"
          value={filters.to}
          min={filters.from || undefined}
          onChange={(event) =>
            onChange("to", event.target.value)
          }
        />
      </label>

      <button
        type="button"
        className="apt-secondary-button"
        onClick={onReset}
      >
        <RotateCcw size={16} />
        Reset
      </button>

    </div>
  );
}