export interface Transactions {
  totalEarnings: number;
  transactions: [
    {
      _id: string;
      orderId: null;
      userId: string;
      freelancerId: string;
      totalAmount: number;
      fee: number;
      payoutAmount: number;
      currency: string;
      recipientEmail: string;
      paymentMethod: string;
      paymentProviderTransactionId: string;
      status: string;
      isRefunded: false;
      createdAt: string;
      updatedAt: string;
      __v: 0;
    }
  ];
}
