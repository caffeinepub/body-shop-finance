import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Blob "mo:core/Blob";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  include MixinStorage();

  type Category = {
    #parts;
    #labor;
    #paintSupplies;
    #customerPayments;
    #overheadExpenses;
    #tax;
  };

  type Transaction = {
    id : Nat;
    amount : Float;
    category : Category;
    description : Text;
    date : Time.Time;
    beforePhoto : ?Storage.ExternalBlob;
    afterPhoto : ?Storage.ExternalBlob;
    customerId : ?Nat;
  };

  type Customer = {
    id : Nat;
    name : Text;
    email : Text;
    phone : Text;
    outstandingBalance : Float;
  };

  type Invoice = {
    id : Nat;
    customerId : Nat;
    transactionIds : [Nat];
    totalAmount : Float;
    amountPaid : Float;
    dueDate : Time.Time;
  };

  type FinancialReport = {
    totalIncome : Float;
    totalExpenses : Float;
    netProfit : Float;
    taxesCollected : Float;
    taxesPaid : Float;
  };

  let transactions = Map.empty<Nat, Transaction>();
  let customers = Map.empty<Nat, Customer>();
  let invoices = Map.empty<Nat, Invoice>();
  var nextTransactionId = 0;
  var nextCustomerId = 0;
  var nextInvoiceId = 0;

  public shared ({ caller }) func addTransaction(
    amount : Float,
    category : Category,
    description : Text,
    date : Time.Time,
    beforePhoto : ?Storage.ExternalBlob,
    afterPhoto : ?Storage.ExternalBlob,
    customerId : ?Nat,
  ) : async Nat {
    let transaction : Transaction = {
      id = nextTransactionId;
      amount;
      category;
      description;
      date;
      beforePhoto;
      afterPhoto;
      customerId;
    };
    transactions.add(nextTransactionId, transaction);
    nextTransactionId += 1;
    transaction.id;
  };

  public shared ({ caller }) func editTransaction(
    id : Nat,
    amount : Float,
    category : Category,
    description : Text,
    date : Time.Time,
    beforePhoto : ?Storage.ExternalBlob,
    afterPhoto : ?Storage.ExternalBlob,
    customerId : ?Nat,
  ) : async () {
    switch (transactions.get(id)) {
      case (null) { Runtime.trap("Transaction not found") };
      case (?_) {
        let updatedTransaction : Transaction = {
          id;
          amount;
          category;
          description;
          date;
          beforePhoto;
          afterPhoto;
          customerId;
        };
        transactions.add(id, updatedTransaction);
      };
    };
  };

  public shared ({ caller }) func deleteTransaction(id : Nat) : async () {
    if (not transactions.containsKey(id)) {
      Runtime.trap("Transaction not found");
    };
    transactions.remove(id);
  };

  public query ({ caller }) func getTransactionsByDateRange(
    startDate : Time.Time,
    endDate : Time.Time,
  ) : async [Transaction] {
    transactions.values().toArray().filter(
      func(t) {
        t.date >= startDate and t.date <= endDate
      }
    );
  };

  public shared ({ caller }) func addCustomer(name : Text, email : Text, phone : Text) : async Nat {
    let customer : Customer = {
      id = nextCustomerId;
      name;
      email;
      phone;
      outstandingBalance = 0.0;
    };
    customers.add(nextCustomerId, customer);
    nextCustomerId += 1;
    customer.id;
  };

  public shared ({ caller }) func createInvoice(
    customerId : Nat,
    transactionIds : [Nat],
    totalAmount : Float,
    dueDate : Time.Time,
  ) : async Nat {
    switch (customers.get(customerId)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?_) {
        let invoice : Invoice = {
          id = nextInvoiceId;
          customerId;
          transactionIds;
          totalAmount;
          amountPaid = 0.0;
          dueDate;
        };
        invoices.add(nextInvoiceId, invoice);
        nextInvoiceId += 1;

        switch (customers.get(customerId)) {
          case (?customer) {
            let updatedCustomer = {
              customer with
              outstandingBalance = customer.outstandingBalance + totalAmount
            };
            customers.add(customerId, updatedCustomer);
          };
          case (null) {};
        };

        invoice.id;
      };
    };
  };

  public shared ({ caller }) func recordPayment(invoiceId : Nat, amount : Float) : async () {
    switch (invoices.get(invoiceId)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) {
        let updatedInvoice = {
          invoice with
          amountPaid = invoice.amountPaid + amount
        };
        invoices.add(invoiceId, updatedInvoice);

        switch (customers.get(invoice.customerId)) {
          case (?customer) {
            let updatedCustomer = {
              customer with
              outstandingBalance = customer.outstandingBalance - amount
            };
            customers.add(invoice.customerId, updatedCustomer);
          };
          case (null) {};
        };
      };
    };
  };

  public query ({ caller }) func generateFinancialReport(startDate : Time.Time, endDate : Time.Time) : async FinancialReport {
    var totalIncome : Float = 0.0;
    var totalExpenses : Float = 0.0;
    var taxesCollected : Float = 0.0;
    var taxesPaid : Float = 0.0;

    for (transaction in transactions.values()) {
      if (transaction.date >= startDate and transaction.date <= endDate) {
        switch (transaction.category) {
          case (#customerPayments) { totalIncome += transaction.amount };
          case (#parts) { totalExpenses += transaction.amount };
          case (#labor) { totalExpenses += transaction.amount };
          case (#paintSupplies) { totalExpenses += transaction.amount };
          case (#overheadExpenses) { totalExpenses += transaction.amount };
          case (#tax) {
            if (transaction.amount > 0.0) {
              taxesCollected += transaction.amount;
            } else {
              taxesPaid += Float.abs(transaction.amount);
            };
          };
        };
      };
    };

    {
      totalIncome;
      totalExpenses;
      netProfit = totalIncome - totalExpenses;
      taxesCollected;
      taxesPaid;
    };
  };

  public query ({ caller }) func getCustomerBalance(customerId : Nat) : async Float {
    switch (customers.get(customerId)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?customer) { customer.outstandingBalance };
    };
  };

  public query ({ caller }) func getInvoicesByCustomer(customerId : Nat) : async [Invoice] {
    invoices.values().toArray().filter(
      func(i) {
        i.customerId == customerId
      }
    );
  };

  public shared ({ caller }) func uploadPhoto(file : Storage.ExternalBlob) : async Storage.ExternalBlob {
    file;
  };

  public query ({ caller }) func getTransactionPhotos(transactionId : Nat) : async (?Storage.ExternalBlob, ?Storage.ExternalBlob) {
    switch (transactions.get(transactionId)) {
      case (null) { Runtime.trap("Transaction not found") };
      case (?transaction) {
        (transaction.beforePhoto, transaction.afterPhoto);
      };
    };
  };
};
