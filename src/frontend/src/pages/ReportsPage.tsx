import FinancialReportGenerator from '../components/FinancialReportGenerator';

export default function ReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Financial Reports</h1>
        <p className="text-muted-foreground">
          Generate detailed financial reports for any period
        </p>
      </div>

      <FinancialReportGenerator />
    </div>
  );
}
