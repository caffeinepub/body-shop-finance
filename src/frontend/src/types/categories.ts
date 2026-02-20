import { Category } from '../backend';

export const categoryLabels: Record<Category, string> = {
  [Category.customerPayments]: 'Customer Payments',
  [Category.parts]: 'Parts',
  [Category.labor]: 'Labor',
  [Category.paintSupplies]: 'Paint & Supplies',
  [Category.overheadExpenses]: 'Overhead Expenses',
  [Category.tax]: 'Tax',
};

export const categoryTypes: Record<Category, 'income' | 'expense'> = {
  [Category.customerPayments]: 'income',
  [Category.parts]: 'expense',
  [Category.labor]: 'expense',
  [Category.paintSupplies]: 'expense',
  [Category.overheadExpenses]: 'expense',
  [Category.tax]: 'expense',
};

export const allCategories = Object.values(Category);

export const expenseCategories = [
  Category.parts,
  Category.labor,
  Category.paintSupplies,
  Category.overheadExpenses,
  Category.tax,
];
