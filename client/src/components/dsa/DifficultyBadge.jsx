export const TOPICS = [
  "Arrays",
  "Strings",
  "Hashing",
  "Sorting",
  "Binary Search",
  "Linked List",
  "Stack",
  "Queue",
  "Recursion",
  "Backtracking",
  "Trees",
  "BST",
  "Heap",
  "Graphs",
  "Dynamic Programming",
  "Greedy",
  "Sliding Window",
  "Two Pointers",
  "Bit Manipulation",
  "Trie",
  "Math",
  "Other",
];

export const DIFFICULTIES = [
  "Easy",
  "Medium",
  "Hard",
];

export const STATUSES = [
  "Pending",
  "In Progress",
  "Solved",
];

export const PLATFORMS = [
  "LeetCode",
  "GeeksforGeeks",
  "HackerRank",
  "CodeChef",
  "Codeforces",
  "Other",
];

export default function DifficultyBadge({
  difficulty,
}) {
  return (
    <span
      className={`dsa-badge dsa-${difficulty?.toLowerCase()}`}
    >
      {difficulty}
    </span>
  );
}

export function StatusBadge({ status }) {
  const className = status
    ?.toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`dsa-badge dsa-${className}`}>
      {status}
    </span>
  );
}