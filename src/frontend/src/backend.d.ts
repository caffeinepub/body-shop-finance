import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface FinancialReport {
    totalIncome: number;
    totalExpenses: number;
    taxesPaid: number;
    taxesCollected: number;
    netProfit: number;
}
export interface Invoice {
    id: bigint;
    transactionIds: Array<bigint>;
    dueDate: Time;
    amountPaid: number;
    totalAmount: number;
    customerId: bigint;
}
export interface Transaction {
    id: bigint;
    afterPhoto?: ExternalBlob;
    date: Time;
    beforePhoto?: ExternalBlob;
    description: string;
    category: Category;
    customerId?: bigint;
    amount: number;
}
export enum Category {
    tax = "tax",
    customerPayments = "customerPayments",
    labor = "labor",
    paintSupplies = "paintSupplies",
    parts = "parts",
    overheadExpenses = "overheadExpenses"
}
export interface backendInterface {
    addCustomer(name: string, email: string, phone: string): Promise<bigint>;
    addTransaction(amount: number, category: Category, description: string, date: Time, beforePhoto: ExternalBlob | null, afterPhoto: ExternalBlob | null, customerId: bigint | null): Promise<bigint>;
    createInvoice(customerId: bigint, transactionIds: Array<bigint>, totalAmount: number, dueDate: Time): Promise<bigint>;
    deleteTransaction(id: bigint): Promise<void>;
    editTransaction(id: bigint, amount: number, category: Category, description: string, date: Time, beforePhoto: ExternalBlob | null, afterPhoto: ExternalBlob | null, customerId: bigint | null): Promise<void>;
    generateFinancialReport(startDate: Time, endDate: Time): Promise<FinancialReport>;
    getCustomerBalance(customerId: bigint): Promise<number>;
    getInvoicesByCustomer(customerId: bigint): Promise<Array<Invoice>>;
    getTransactionPhotos(transactionId: bigint): Promise<[ExternalBlob | null, ExternalBlob | null]>;
    getTransactionsByDateRange(startDate: Time, endDate: Time): Promise<Array<Transaction>>;
    recordPayment(invoiceId: bigint, amount: number): Promise<void>;
    uploadPhoto(file: ExternalBlob): Promise<ExternalBlob>;
}
