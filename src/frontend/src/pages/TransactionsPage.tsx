import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import DateRangeFilter from '../components/DateRangeFilter';
import { useTransactions } from '../hooks/useQueries';
import { Loader2, Plus, List } from 'lucide-react';
import { toast } from 'sonner';

export default function TransactionsPage() {
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  const {
    transactions,
    isLoading,
    addTransaction,
    isAddingTransaction,
    editTransaction,
    isEditingTransaction,
    deleteTransaction,
    isDeletingTransaction,
  } = useTransactions(startDate, endDate);

  const handleDateRangeChange = (start?: Date, end?: Date) => {
    setStartDate(start);
    setEndDate(end);
  };

  const handleAddTransaction = async (data: any) => {
    try {
      await addTransaction(data);
      toast.success('Transaction added successfully');
    } catch (error) {
      toast.error('Failed to add transaction');
      throw error;
    }
  };

  const handleEditTransaction = async (data: any) => {
    try {
      await editTransaction(data);
      toast.success('Transaction updated successfully');
    } catch (error) {
      toast.error('Failed to update transaction');
      throw error;
    }
  };

  const handleDeleteTransaction = async (id: bigint) => {
    try {
      await deleteTransaction(id);
      toast.success('Transaction deleted successfully');
    } catch (error) {
      toast.error('Failed to delete transaction');
      throw error;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Transactions</h1>
        <p className="text-muted-foreground">
          Manage all your body shop's financial transactions
        </p>
      </div>

      <Tabs defaultValue="list" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            View Transactions
          </TabsTrigger>
          <TabsTrigger value="add" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Transaction
          </TabsTrigger>
        </TabsList>

        <TabsContent value="add" className="space-y-6">
          <Card className="shadow-bronze">
            <CardHeader>
              <CardTitle>Add New Transaction</CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionForm onSubmit={handleAddTransaction} isSubmitting={isAddingTransaction} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list" className="space-y-6">
          <Card className="shadow-bronze">
            <CardHeader>
              <CardTitle>Filter Transactions</CardTitle>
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
            <TransactionList
              transactions={transactions}
              onEdit={handleEditTransaction}
              onDelete={handleDeleteTransaction}
              isEditing={isEditingTransaction}
              isDeleting={isDeletingTransaction}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
