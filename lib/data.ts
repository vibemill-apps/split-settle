import { Member, Expense } from "./types";

export const sampleMembers: Member[] = [
  { id: "1", name: "Alice" },
  { id: "2", name: "Bob" },
  { id: "3", name: "Charlie" },
];

export const sampleExpenses: Expense[] = [
  {
    id: "e1",
    description: "Rent",
    amount: 1200,
    paidBy: "1",
    splitAmong: ["1", "2", "3"],
    date: "2025-01-01",
  },
  {
    id: "e2",
    description: "Groceries",
    amount: 150,
    paidBy: "2",
    splitAmong: ["1", "2", "3"],
    date: "2025-01-05",
  },
  {
    id: "e3",
    description: "Utilities",
    amount: 200,
    paidBy: "3",
    splitAmong: ["1", "2", "3"],
    date: "2025-01-10",
  },
  {
    id: "e4",
    description: "Dinner out",
    amount: 90,
    paidBy: "1",
    splitAmong: ["2", "3"],
    date: "2025-01-12",
  },
];
// adjust
// nudge
// hmm
// tweak
