import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CustomerForm from '../components/CustomerForm';

export default function InvoicesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Customer Invoicing</h1>
        <p className="text-muted-foreground">
          Manage customers, create invoices, and track payments
        </p>
      </div>

      <Tabs defaultValue="customers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="space-y-6">
          <CustomerForm />
          <div className="text-center py-8 text-muted-foreground">
            <p>Customer list and invoice creation features coming soon.</p>
            <p className="text-sm mt-2">Add customers to get started with invoicing.</p>
          </div>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-6">
          <div className="text-center py-12 text-muted-foreground">
            <p>Invoice management interface coming soon.</p>
            <p className="text-sm mt-2">Create customers first to generate invoices.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
