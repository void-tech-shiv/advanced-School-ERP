/**
 * Payment gateway abstraction.
 *
 * ⚠️ IMPORTANT — NO REAL PAYMENT INTEGRATION YET (by design).
 * Shivanshu's requirement: the payment module's code/UI should exist,
 * but an actual online payment gateway must NOT be integrated right now.
 *
 * This file therefore contains a MOCK gateway that simulates the full
 * checkout flow (create order → pay → verify → receipt) locally without
 * contacting Razorpay / Stripe / PayU / any bank, and without moving money.
 *
 * TODO(payment-integration): when going live —
 *   1. Create orders on YOUR SERVER (never trust amounts from the browser).
 *   2. Load the gateway checkout SDK (e.g. Razorpay Checkout / Stripe.js).
 *   3. Verify the payment signature / webhook on the server before
 *      marking an invoice as paid.
 *   4. Keep secret keys in server environment variables only (.env.example).
 *   5. Replace `mockGateway` below with the real implementation — the UI
 *      only depends on the `PaymentGateway` interface, so nothing else changes.
 */

export interface PaymentOrder {
  orderId: string
  invoiceId: string
  studentName: string
  amount: number // in major units (₹)
  currency: string
}

export interface PaymentResult {
  success: boolean
  transactionId: string
  method: string
  message: string
  /** Always true until a real gateway is integrated. */
  isMock: true
}

export interface PaymentGateway {
  readonly name: string
  readonly isLive: boolean
  createOrder(input: Omit<PaymentOrder, 'orderId'>): Promise<PaymentOrder>
  pay(order: PaymentOrder, method: string): Promise<PaymentResult>
  verify(transactionId: string): Promise<boolean>
}

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

export const mockGateway: PaymentGateway = {
  name: 'Mock Gateway (demo — no real money moves)',
  isLive: false,

  async createOrder(input) {
    await delay(400)
    return { ...input, orderId: `ORD-${Date.now().toString(36).toUpperCase()}` }
  },

  async pay(order, method) {
    // Simulate network + bank processing time.
    await delay(1400)
    return {
      success: true,
      transactionId: `MOCK-TXN-${Date.now().toString(36).toUpperCase()}`,
      method,
      message: `Demo payment of ${order.currency}${order.amount.toLocaleString('en-IN')} simulated successfully. No real transaction was made.`,
      isMock: true,
    }
  },

  async verify() {
    await delay(300)
    return true
  },
}

/** The gateway the UI uses. Swap this single line when integrating for real. */
export const paymentGateway: PaymentGateway = mockGateway
