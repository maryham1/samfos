declare module "@paystack/inline-js" {
  interface PaystackTransaction {
    reference?: string;
  }

  interface PaystackError {
    message?: string;
  }

  interface PaystackTransactionOptions {
    onSuccess: (transaction: PaystackTransaction) => void;
    onCancel: () => void;
    onError: (paymentError: PaystackError) => void;
  }

  export default class Paystack {
    constructor();

    resumeTransaction(
      accessCode: string,
      options: PaystackTransactionOptions,
    ): void;
  }
}
