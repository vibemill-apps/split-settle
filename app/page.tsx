"use client";

import { useState, useEffect, useCallback } from "react";
import { Expense, Member, Settlement } from "@/lib/types";
import { sampleExpenses, sampleMembers } from "@/lib/data";
import { calculateSettlement } from "@/lib/utils";
import ExpenseForm from "@/lib/components/ExpenseForm";
import ExpenseList from "@/lib/components/ExpenseList";
import SettlementSummary from "@/lib/components/SettlementSummary";

export default function Home() {
  const [members, setMembers] = useState<Member[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("settlemate_members");
      if (saved) return JSON.parse(saved);
    }
    return sampleMembers;
  });
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("settlemate_expenses");
      if (saved) return JSON.parse(saved);
    }
    return sampleExpenses;
  });
  const [settlement, setSettlement] = useState<Settlement[]>(() =>
    calculateSettlement(expenses, members)
  );

  // Undo state
  const [deletedExpense, setDeletedExpense] = useState<Expense | null>(null);
  const [undoTimer, setUndoTimer] = useState<NodeJS.Timeout | null>(null);

  const persist = useCallback((newMembers: Member[], newExpenses: Expense[]) => {
    setMembers(newMembers);
    setExpenses(newExpenses);
    localStorage.setItem("settlemate_members", JSON.stringify(newMembers));
    localStorage.setItem("settlemate_expenses", JSON.stringify(newExpenses));
    setSettlement(calculateSettlement(newExpenses, newMembers));
  }, []);

  const addExpense = (expense: Expense) => {
    persist(members, [...expenses, expense]);
  };

  // Delete with undo
  const deleteExpense = (id: string) => {
    const expenseToDelete = expenses.find((e) => e.id === id);
    if (!expenseToDelete) return;

    // Clear any previous undo timer
    if (undoTimer) clearTimeout(undoTimer);

    // Remove from state immediately
    const newExpenses = expenses.filter((e) => e.id !== id);
    persist(members, newExpenses);

    // Set up undo
    setDeletedExpense(expenseToDelete);
    const timer = setTimeout(() => {
      setDeletedExpense(null);
    }, 5000);
    setUndoTimer(timer);
  };

  const undoDelete = () => {
    if (!deletedExpense) return;
    if (undoTimer) clearTimeout(undoTimer);
    setDeletedExpense(null);
    setUndoTimer(null);
    // Re-add the expense
    const newExpenses = [...expenses, deletedExpense];
    persist(members, newExpenses);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (undoTimer) clearTimeout(undoTimer);
    };
  }, [undoTimer]);

  const addMember = (name: string) => {
    const newMember: Member = { id: crypto.randomUUID(), name };
    persist([...members, newMember], expenses);
  };

  const removeMember = (id: string) => {
    if (members.length <= 2) return; // need at least 2
    persist(
      members.filter((m) => m.id !== id),
      expenses.filter((e) => e.paidBy !== id && !e.splitAmong.includes(id))
    );
  };

  const loadSampleData = () => {
    persist(sampleMembers, sampleExpenses);
  };

  const clearAll = () => {
    persist([], []);
  };

  return (
    <main className="min-h-screen bg-gray-51 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🧾</span>
            <h1 className="text-2xl font-bold tracking-tight">SettleMate</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Track shared expenses with friends and automatically calculate who owes whom. No more Venmo back-and-forth.
          </p>
        </header>

        {/* Members */}
        <section className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Members</h2>
          <div className="flex flex-wrap gap-2 items-center">
            {members.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 px-3 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm"
              >
                {m.name}
                <button
                  onClick={() => removeMember(m.id)}
                  className="text-gray-400 hover:text-red-500 ml-1"
                  aria-label={`Remove ${m.name}`}
                >
                  ×
                </button>
              </span>
            ))}
            <AddMemberInput onAdd={addMember} />
          </div>
        </section>

        {/* Add Expense */}
        <ExpenseForm members={members} onAdd={addExpense} />

        {/* Expense List */}
        <ExpenseList
          expenses={expenses}
          members={members}
          onDelete={deleteExpense}
        />

        {/* Settlement */}
        {expenses.length > 0 && (
          <SettlementSummary
            settlement={settlement}
            members={members}
            onLoadSample={loadSampleData}
            onClear={clearAll}
          />
        )}

        {/* Empty state */}
        {expenses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No expenses yet.</p>
            <button
              onClick={loadSampleData}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm"
            >
              Load sample data
            </button>
          </div>
        )}
      </div>

      {/* Undo Toast */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ease-in-out ${
          deletedExpense ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="bg-gray-900 dark:bg-gray-700 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-4 text-sm">
          <span>Expense deleted.</span>
          <button
            onClick={undoDelete}
            className="font-semibold text-blue-400 hover:text-blue-300 underline underline-offset-2"
          >
            Undo
          </button>
        </div>
      </div>
    </main>
  );
}

function AddMemberInput({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim());
      setName("");
    }
  };
  return (
    <form onSubmit={handleSubmit} className="inline-flex">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Add member..."
        className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-l text-sm bg-white dark:bg-gray-800"
      />
      <button
        type="submit"
        className="px-2 py-1 bg-blue-500 text-white rounded-r text-sm hover:bg-blue-600"
      >
        +
      </button>
    </form>
  );
}
// not sure why
// idk
// not sure why
