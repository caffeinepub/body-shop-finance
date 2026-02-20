import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Wrench, Paintbrush, Building2, Receipt } from 'lucide-react';
import { Transaction, Category } from '../backend';
import { categoryLabels, expenseCategories } from '../types/categories';
import { formatCurrency } from '../utils/currencyFormat';

interface ExpenseCategoriesBreakdownProps {
  transactions: Transaction[];
}

export default function ExpenseCategoriesBreakdown({ transactions }: ExpenseCategoriesBreakdownProps) {
  const categoryTotals = expenseCategories.map((category) => {
    const total = transactions
      .filter((t) => t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);
    return { category, total };
  });

  const getCategoryIcon = (category: Category) => {
    switch (category) {
      case Category.parts:
        return <Package className="h-5 w-5 text-primary" />;
      case Category.labor:
        return <Wrench className="h-5 w-5 text-primary" />;
      case Category.paintSupplies:
        return <Paintbrush className="h-5 w-5 text-primary" />;
      case Category.overheadExpenses:
        return <Building2 className="h-5 w-5 text-primary" />;
      case Category.tax:
        return <Receipt className="h-5 w-5 text-primary" />;
      default:
        return <Receipt className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Expense Categories Breakdown</h2>
        <p className="text-muted-foreground">Detailed view of expenses by category</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categoryTotals.map(({ category, total }) => (
          <Card key={category} className="shadow-bronze border-expense/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{categoryLabels[category]}</CardTitle>
              {getCategoryIcon(category)}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-expense">{formatCurrency(total)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {total === 0 ? 'No expenses' : 'Total spent'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
