import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import FinancialDashboard from '../components/FinancialDashboard';
import ExpenseCategoriesBreakdown from '../components/ExpenseCategoriesBreakdown';
import DateRangeFilter from '../components/DateRangeFilter';
import { useTransactions } from '../hooks/useQueries';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  const { transactions, isLoading } = useTransactions(startDate, endDate);

  const handleDateRangeChange = (start?: Date, end?: Date) => {
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Financial Dashboard</h1>
        <p className="text-muted-foreground">
          Track your body shop's income, expenses, and profitability
        </p>
      </div>

      <Card className="shadow-bronze">
        <CardHeader>
          <CardTitle>Filter by Date Range</CardTitle>
        </CardHeader>
        <CardContent>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onDateRangeChange={handleDateRangeChange}
          />
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <FinancialDashboard transactions={transactions} />
          <ExpenseCategoriesBreakdown transactions={transactions} />
        </>
      )}

      {!isLoading && transactions.length === 0 && (
        <Card className="shadow-steel">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No transactions found for the selected period.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Add transactions to see your financial overview.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
