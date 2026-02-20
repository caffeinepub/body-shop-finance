import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { Transaction } from '../backend';
import { categoryTypes } from '../types/categories';
import { formatCurrency } from '../utils/currencyFormat';

interface FinancialDashboardProps {
  transactions: Transaction[];
}

export default function FinancialDashboard({ transactions }: FinancialDashboardProps) {
  const totalIncome = transactions
    .filter((t) => categoryTypes[t.category] === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => categoryTypes[t.category] === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpenses;

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card className="border-success/20 shadow-bronze">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <TrendingUp className="h-5 w-5 text-success" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-success">{formatCurrency(totalIncome)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            From customer payments
          </p>
        </CardContent>
      </Card>

      <Card className="border-expense/20 shadow-bronze">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <TrendingDown className="h-5 w-5 text-expense" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-expense">{formatCurrency(totalExpenses)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Parts, labor, and overhead
          </p>
        </CardContent>
      </Card>

      <Card className={`shadow-bronze ${netProfit >= 0 ? 'border-success/20' : 'border-expense/20'}`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Profit/Loss</CardTitle>
          <DollarSign className={`h-5 w-5 ${netProfit >= 0 ? 'text-success' : 'text-expense'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-3xl font-bold ${netProfit >= 0 ? 'text-success' : 'text-expense'}`}>
            {formatCurrency(netProfit)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {netProfit >= 0 ? 'Profitable period' : 'Operating at a loss'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
