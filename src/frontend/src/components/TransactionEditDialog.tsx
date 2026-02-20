import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Transaction, Category } from '../backend';
import TransactionForm from './TransactionForm';

interface TransactionEditDialogProps {
  transaction: Transaction;
  onSave: (data: {
    amount: number;
    category: Category;
    description: string;
    date: Date;
  }) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export default function TransactionEditDialog({
  transaction,
  onSave,
  onCancel,
  isSubmitting,
}: TransactionEditDialogProps) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
        </DialogHeader>
        <TransactionForm
          onSubmit={onSave}
          isSubmitting={isSubmitting}
          initialData={transaction}
          onCancel={onCancel}
        />
      </DialogContent>
    </Dialog>
  );
}
