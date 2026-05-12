import { Expense, Member, Settlement } from "./types";

/**
 * Calculate net balances for each member based on expenses.
 * Positive balance means they are owed money (net creditor).
 * Negative balance means they owe money (net debtor).
 */
function calculateBalances(
  expenses: Expense[],
  members: Member[]
): Map<string, number> {
  const balances = new Map<string, number>();
  members.forEach((m) => balances.set(m.id, 0));

  for (const expense of expenses) {
    const amountPerPerson = expense.amount / expense.splitAmong.length;
    // Paid by someone
    balances.set(
      expense.paidBy,
      (balances.get(expense.paidBy) ?? 0) + expense.amount
    );
    // Each person in splitAmong owes their share
    for (const personId of expense.splitAmong) {
      balances.set(
        personId,
        (balances.get(personId) ?? 0) - amountPerPerson
      );
    }
  }
  return balances;
}

/**
 * Greedy algorithm to minimize number of transactions.
 * Settle largest debtor with largest creditor.
 */
export function calculateSettlement(
  expenses: Expense[],
  members: Member[]
): Settlement[] {
  const balances = calculateBalances(expenses, members);
  const creditors: { id: string; amount: number }[] = [];
  const debtors: { id: string; amount: number }[] = [];

  for (const [id, balance] of balances) {
    if (balance > 0.01) creditors.push({ id, amount: balance });
    else if (balance < -0.01) debtors.push({ id, amount: -balance });
  }

  // Sort descending
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let i = 0,
    j = 0;
  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    const amount = Math.min(creditor.amount, debtor.amount);
    if (amount > 0.01) {
      settlements.push({
        from: debtor.id,
        to: creditor.id,
        amount: Math.round(amount * 100) / 100,
      });
    }
    creditor.amount -= amount;
    debtor.amount -= amount;
    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }
  return settlements;
}

/**
 * Generate a human-readable settlement summary text.
 */
export function generateSummaryText(
  settlements: Settlement[],
  members: Member[]
): string {
  const memberName = (id: string) =>
    members.find((m) => m.id === id)?.name ?? "Unknown";
  if (settlements.length === 0) return "Everyone is settled up! 🎉";
  const lines = settlements.map(
    (s) => `${memberName(s.from)} owes ${memberName(s.to)} $${s.amount.toFixed(2)}`
  );
  return lines.join("\n");
}

/**
 * Generate a tweet-ready string (under 280 chars if possible).
 */
export function generateTweetText(
  settlements: Settlement[],
  members: Member[]
): string {
  const summary = generateSummaryText(settlements, members);
  const tweet = `SettleMate settlement:\n${summary}\n\nSettle up!`;
  return tweet.length > 280 ? tweet.slice(0, 277) + "..." : tweet;
}
