import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, FileText, Loader2, TrendingUp, TrendingDown, DollarSign, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import { useGenerateFinancialReport } from '../hooks/useQueries';
import { formatCurrency } from '../utils/currencyFormat';

export default function FinancialReportGenerator() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  const [reportType, setReportType] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(undefined);
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(undefined);
  const [showReport, setShowReport] = useState(false);

  const getDateRange = (): { startDate: Date; endDate: Date } | null => {
    if (reportType === 'monthly') {
      const startDate = new Date(selectedYear, selectedMonth, 1);
      const endDate = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
      return { startDate, endDate };
    } else if (reportType === 'yearly') {
      const startDate = new Date(selectedYear, 0, 1);
      const endDate = new Date(selectedYear, 11, 31, 23, 59, 59);
      return { startDate, endDate };
    } else if (customStartDate && customEndDate) {
      return { startDate: customStartDate, endDate: customEndDate };
    }
    return null;
  };

  const dateRange = getDateRange();
  const { data: report, isLoading, isError } = useGenerateFinancialReport(
    dateRange?.startDate || new Date(),
    dateRange?.endDate || new Date()
  );

  const handleGenerateReport = () => {
    setShowReport(true);
  };

  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      <Card className="shadow-bronze">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Generate Financial Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="report-type">Report Period</Label>
              <Select value={reportType} onValueChange={(value) => setReportType(value as 'monthly' | 'yearly')}>
                <SelectTrigger id="report-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {reportType === 'monthly' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="month">Month</Label>
                  <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                    <SelectTrigger id="month">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger id="year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleGenerateReport} className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Report
          </Button>
        </CardContent>
      </Card>

      {showReport && report && !isLoading && (
        <Card className="shadow-bronze">
          <CardHeader>
            <CardTitle>
              Financial Report - {reportType === 'monthly' ? `${months[selectedMonth]} ${selectedYear}` : selectedYear}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-success/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                  <TrendingUp className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-success">{formatCurrency(report.totalIncome)}</div>
                </CardContent>
              </Card>

              <Card className="border-expense/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                  <TrendingDown className="h-4 w-4 text-expense" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-expense">{formatCurrency(report.totalExpenses)}</div>
                </CardContent>
              </Card>

              <Card className={report.netProfit >= 0 ? 'border-success/20' : 'border-expense/20'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Profit/Loss</CardTitle>
                  <DollarSign className={`h-4 w-4 ${report.netProfit >= 0 ? 'text-success' : 'text-expense'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${report.netProfit >= 0 ? 'text-success' : 'text-expense'}`}>
                    {formatCurrency(report.netProfit)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taxes Collected</CardTitle>
                  <Receipt className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatCurrency(report.taxesCollected)}</div>
                  <p className="text-xs text-muted-foreground mt-1">From customer payments</p>
                </CardContent>
              </Card>

              <Card className="border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taxes Paid</CardTitle>
                  <Receipt className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatCurrency(report.taxesPaid)}</div>
                  <p className="text-xs text-muted-foreground mt-1">Tax expenses</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}

      {showReport && isError && (
        <Card className="shadow-steel border-destructive/20">
          <CardContent className="py-8 text-center">
            <p className="text-destructive">Failed to generate report. Please try again.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
