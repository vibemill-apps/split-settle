"use client";

import { Expense, Member } from "@/lib/types";

interface Props {
  expenses: Expense[];
  members: Member[];
  onDelete: (id: string) => void;
}

export default function ExpenseList({ expenses, members, onDelete }: Props) {
  const memberName = (id: string) =>
    members.find((m) => m.id === id)?.name ?? "Unknown";

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold mb-2">Expenses</h2>
      {expenses.length === 0 ? (
        <p className="text-gray-400 text-sm">No expenses recorded yet.</p>
      ) : (
        <ul className="space-y-2">
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg px-4 py-3 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex-1">
                <span className="font-medium">{expense.description}</span>
                <span className="text-gray-500 ml-2 text-sm">
                  ${expense.amount.toFixed(2)}
                </span>
                <span className="text-gray-400 text-xs ml-2">
                  paid by {memberName(expense.paidBy)}
                </span>
                <span className="text-gray-400 text-xs ml-2">
                  split among {expense.splitAmong.map((id) => memberName(id)).join(", ")}
                </span>
              </div>
              <button
                onClick={() => onDelete(expense.id)}
                className="text-gray-400 hover:text-red-500 ml-2"
                aria-label={`Delete ${expense.description}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
