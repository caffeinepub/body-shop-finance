import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import { Transaction, Category } from '../backend';
import { categoryLabels, categoryTypes } from '../types/categories';
import { formatCurrency, timeToDate } from '../utils/currencyFormat';
import { format } from 'date-fns';
import TransactionEditDialog from './TransactionEditDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import CategoryFilter from './CategoryFilter';
import TransactionPhotoViewer from './TransactionPhotoViewer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (data: {
    id: bigint;
    amount: number;
    category: Category;
    description: string;
    date: Date;
    beforePhoto?: any;
    afterPhoto?: any;
  }) => Promise<void>;
  onDelete: (id: bigint) => Promise<void>;
  isEditing: boolean;
  isDeleting: boolean;
}

export default function TransactionList({
  transactions,
  onEdit,
  onDelete,
  isEditing,
  isDeleting,
}: TransactionListProps) {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');

  const filteredTransactions = transactions.filter(
    (t) => selectedCategory === 'all' || t.category === selectedCategory
  );

  const sortedTransactions = [...filteredTransactions].sort((a, b) => Number(b.date - a.date));

  const handleEdit = async (data: {
    amount: number;
    category: Category;
    description: string;
    date: Date;
    beforePhoto?: any;
    afterPhoto?: any;
  }) => {
    if (!editingTransaction) return;
    await onEdit({ id: editingTransaction.id, ...data });
    setEditingTransaction(null);
  };

  const handleDelete = async () => {
    if (!deletingTransaction) return;
    await onDelete(deletingTransaction.id);
    setDeletingTransaction(null);
  };

  return (
    <div className="space-y-4">
      <CategoryFilter selectedCategory={selectedCategory} onCategoryChange={setSelectedCategory} />

      {sortedTransactions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No transactions found.</p>
          <p className="text-sm mt-2">Add your first transaction to get started.</p>
        </div>
      ) : (
        <div className="border rounded-lg shadow-steel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-center">Photos</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTransactions.map((transaction) => {
                const isIncome = categoryTypes[transaction.category] === 'income';
                const hasPhotos = transaction.beforePhoto || transaction.afterPhoto;
                return (
                  <TableRow key={transaction.id.toString()}>
                    <TableCell className="font-medium">
                      {format(timeToDate(transaction.date), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <Badge variant={isIncome ? 'default' : 'secondary'}>
                        {categoryLabels[transaction.category]}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right font-semibold ${isIncome ? 'text-success' : 'text-expense'}`}>
                      {isIncome ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-center">
                      {hasPhotos ? (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <ImageIcon className="h-4 w-4 text-primary" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl">
                            <DialogHeader>
                              <DialogTitle>Transaction Photos</DialogTitle>
                            </DialogHeader>
                            <TransactionPhotoViewer transactionId={transaction.id} />
                          </DialogContent>
                        </Dialog>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingTransaction(transaction)}
                          disabled={isEditing || isDeleting}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingTransaction(transaction)}
                          disabled={isEditing || isDeleting}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {editingTransaction && (
        <TransactionEditDialog
          transaction={editingTransaction}
          onSave={handleEdit}
          onCancel={() => setEditingTransaction(null)}
          isSubmitting={isEditing}
        />
      )}

      {deletingTransaction && (
        <DeleteConfirmDialog
          transaction={deletingTransaction}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTransaction(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
