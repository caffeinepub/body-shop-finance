import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Category, Transaction, ExternalBlob, FinancialReport, Invoice } from '../backend';
import { dateToTime } from '../utils/currencyFormat';

export function useTransactions(startDate?: Date, endDate?: Date) {
  const { actor, isFetching: isActorFetching } = useActor();
  const queryClient = useQueryClient();

  const transactionsQuery = useQuery<Transaction[]>({
    queryKey: ['transactions', startDate?.toISOString(), endDate?.toISOString()],
    queryFn: async () => {
      if (!actor) return [];
      
      if (startDate && endDate) {
        const start = dateToTime(startDate);
        const end = dateToTime(endDate);
        return actor.getTransactionsByDateRange(start, end);
      }
      
      // Get all transactions (last 365 days)
      const now = new Date();
      const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      const start = dateToTime(yearAgo);
      const end = dateToTime(now);
      return actor.getTransactionsByDateRange(start, end);
    },
    enabled: !!actor && !isActorFetching,
  });

  const addTransactionMutation = useMutation({
    mutationFn: async (data: {
      amount: number;
      category: Category;
      description: string;
      date: Date;
      beforePhoto?: ExternalBlob | null;
      afterPhoto?: ExternalBlob | null;
      customerId?: bigint | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const time = dateToTime(data.date);
      return actor.addTransaction(
        data.amount,
        data.category,
        data.description,
        time,
        data.beforePhoto || null,
        data.afterPhoto || null,
        data.customerId || null
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  const editTransactionMutation = useMutation({
    mutationFn: async (data: {
      id: bigint;
      amount: number;
      category: Category;
      description: string;
      date: Date;
      beforePhoto?: ExternalBlob | null;
      afterPhoto?: ExternalBlob | null;
      customerId?: bigint | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const time = dateToTime(data.date);
      return actor.editTransaction(
        data.id,
        data.amount,
        data.category,
        data.description,
        time,
        data.beforePhoto || null,
        data.afterPhoto || null,
        data.customerId || null
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteTransaction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  return {
    transactions: transactionsQuery.data || [],
    isLoading: transactionsQuery.isLoading,
    isError: transactionsQuery.isError,
    error: transactionsQuery.error,
    addTransaction: addTransactionMutation.mutateAsync,
    isAddingTransaction: addTransactionMutation.isPending,
    editTransaction: editTransactionMutation.mutateAsync,
    isEditingTransaction: editTransactionMutation.isPending,
    deleteTransaction: deleteTransactionMutation.mutateAsync,
    isDeletingTransaction: deleteTransactionMutation.isPending,
  };
}

export function useGenerateFinancialReport(startDate: Date, endDate: Date) {
  const { actor, isFetching: isActorFetching } = useActor();

  return useQuery<FinancialReport>({
    queryKey: ['financial-report', startDate.toISOString(), endDate.toISOString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      const start = dateToTime(startDate);
      const end = dateToTime(endDate);
      return actor.generateFinancialReport(start, end);
    },
    enabled: !!actor && !isActorFetching && !!startDate && !!endDate,
  });
}

export function useCustomers() {
  const { actor, isFetching: isActorFetching } = useActor();
  const queryClient = useQueryClient();

  const addCustomerMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; phone: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addCustomer(data.name, data.email, data.phone);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  return {
    addCustomer: addCustomerMutation.mutateAsync,
    isAddingCustomer: addCustomerMutation.isPending,
  };
}

export function useInvoices() {
  const { actor, isFetching: isActorFetching } = useActor();
  const queryClient = useQueryClient();

  const createInvoiceMutation = useMutation({
    mutationFn: async (data: {
      customerId: bigint;
      transactionIds: bigint[];
      totalAmount: number;
      dueDate: Date;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const dueTime = dateToTime(data.dueDate);
      return actor.createInvoice(data.customerId, data.transactionIds, data.totalAmount, dueTime);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['customer-balance'] });
    },
  });

  const recordPaymentMutation = useMutation({
    mutationFn: async (data: { invoiceId: bigint; amount: number }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.recordPayment(data.invoiceId, data.amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['customer-balance'] });
    },
  });

  return {
    createInvoice: createInvoiceMutation.mutateAsync,
    isCreatingInvoice: createInvoiceMutation.isPending,
    recordPayment: recordPaymentMutation.mutateAsync,
    isRecordingPayment: recordPaymentMutation.isPending,
  };
}

export function useGetInvoicesByCustomer(customerId: bigint | null) {
  const { actor, isFetching: isActorFetching } = useActor();

  return useQuery<Invoice[]>({
    queryKey: ['invoices', customerId?.toString()],
    queryFn: async () => {
      if (!actor || !customerId) return [];
      return actor.getInvoicesByCustomer(customerId);
    },
    enabled: !!actor && !isActorFetching && !!customerId,
  });
}

export function useGetCustomerBalance(customerId: bigint | null) {
  const { actor, isFetching: isActorFetching } = useActor();

  return useQuery<number>({
    queryKey: ['customer-balance', customerId?.toString()],
    queryFn: async () => {
      if (!actor || !customerId) return 0;
      return actor.getCustomerBalance(customerId);
    },
    enabled: !!actor && !isActorFetching && !!customerId,
  });
}

export function useGetTransactionPhotos(transactionId: bigint | null) {
  const { actor, isFetching: isActorFetching } = useActor();

  return useQuery<[ExternalBlob | null, ExternalBlob | null]>({
    queryKey: ['transaction-photos', transactionId?.toString()],
    queryFn: async () => {
      if (!actor || !transactionId) return [null, null];
      return actor.getTransactionPhotos(transactionId);
    },
    enabled: !!actor && !isActorFetching && !!transactionId,
  });
}
