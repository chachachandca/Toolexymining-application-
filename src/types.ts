/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentRequest {
  id: string;
  type: 'plan_purchase' | 'withdrawal';
  amount: string; // Gross amount
  fee?: string; // 10% fee
  netAmount?: string; // Amount after fee
  details: string;
  status: RequestStatus;
  timestamp: number;
}
