// Stripe service for ASSAPP - connection:conn_stripe_01KCF5XEX2C8H08640BPGQTC7F
import { storage } from './storage';
import { getUncachableStripeClient } from './stripeClient';

export class StripeService {
  async createCustomer(email: string, userId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.customers.create({
      email,
      metadata: { userId },
    });
  }

  async createCheckoutSession(customerId: string, priceId: string, successUrl: string, cancelUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
  }

  async createCustomerPortalSession(customerId: string, returnUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  }

  async createIdentityVerificationSession(userId: string, customerId: string, returnUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.identity.verificationSessions.create({
      type: 'document',
      metadata: { userId, customerId },
      options: {
        document: {
          require_id_number: false,
          require_live_capture: true,
          require_matching_selfie: true,
        },
      },
      return_url: returnUrl,
    });
  }

  async getVerificationSession(sessionId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.identity.verificationSessions.retrieve(sessionId);
  }
}

export const stripeService = new StripeService();
