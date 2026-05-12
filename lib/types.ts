export interface Member {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string; // member id
  splitAmong: string[]; // member ids
  date: string; // ISO string
}

export interface Settlement {
  from: string; // member id
  to: string; // member id
  amount: number;
}
