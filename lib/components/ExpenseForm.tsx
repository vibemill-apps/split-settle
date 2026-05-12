"use client";

import { useState } from "react";
import { Member, Expense } from "@/lib/types";

interface Props {
  members: Member[];
  onAdd: (expense: Expense) => void;
}

export default function ExpenseForm({ members, onAdd }: Props) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(members[0]?.id ?? "");
  const [splitAmong, setSplitAmong] = useState<string[]>(
    members.map((m) => m.id)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || !paidBy || splitAmong.length === 0)
      return;
    const expense: Expense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount: parseFloat(amount),
      paidBy,
      splitAmong,
      date: new Date().toISOString(),
    };
    onAdd(expense);
    setDescription("");
    setAmount("");
    setPaidBy(members[0]?.id ?? "");
    setSplitAmong(members.map((m) => m.id));
  };

  const toggleSplit = (id: string) => {
    setSplitAmong((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <h2 className="text-lg font-semibold mb-3">Add Expense</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Description (e.g. Rent)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
          required
        />
        <input
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
          required
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Paid by</label>
          <select
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Split among</label>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleSplit(m.id)}
                className={`px-2 py-1 text-xs rounded-full border transition ${
                  splitAmong.includes(m.id)
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button
        type="submit"
        className="mt-4 w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium"
      >
        Add Expense
      </button>
    </form>
  );
}
