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

  async createCheckoutSession(customerId: string, priceId: string, successUrl: string, cancelUrl: string, options?: { requiresVerification?: boolean }) {
    const stripe = await getUncachableStripeClient();
    
    const sessionParams: any = {
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
    };

    if (options?.requiresVerification) {
      sessionParams.payment_intent_data = {
        capture_method: 'manual',
      };
      sessionParams.metadata = {
        requiresVerification: 'true',
      };
    }

    return await stripe.checkout.sessions.create(sessionParams);
  }

  async capturePaymentIntent(paymentIntentId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.paymentIntents.capture(paymentIntentId);
  }

  async cancelPaymentIntent(paymentIntentId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.paymentIntents.cancel(paymentIntentId);
  }

  async getPaymentIntent(paymentIntentId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.paymentIntents.retrieve(paymentIntentId);
  }

  async getSubscription(subscriptionId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.subscriptions.retrieve(subscriptionId);
  }

  async cancelSubscription(subscriptionId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.subscriptions.cancel(subscriptionId);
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
