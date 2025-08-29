export interface ZuoraAccount {
  id: string;
  accountNumber: string;
  name: string;
  currency: string;
  billCycleDay: number;
  status: 'Active' | 'Draft' | 'Cancelled';
}

export interface ZuoraContact {
  id: string;
  accountId: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  workPhone?: string;
}

export interface ZuoraSubscription {
  id: string;
  accountKey: string;
  contractEffectiveDate: string;
  serviceActivationDate: string;
  termType: 'TERMED' | 'EVERGREEN';
  initialTerm: number;
  autoRenew: boolean;
  status: 'Draft' | 'PendingActivation' | 'Active' | 'Cancelled';
}

export interface ZuoraInvoice {
  id: string;
  accountId: string;
  invoiceNumber: string;
  invoiceDate: string;
  amount: number;
  balance: number;
  status: 'Draft' | 'Posted' | 'Paid' | 'Cancelled';
}

export interface ZuoraPayment {
  id: string;
  accountId: string;
  invoiceId?: string;
  amount: number;
  paymentMethodId: string;
  status: 'Processed' | 'Error' | 'Voided';
  gatewayTransactionId?: string;
}