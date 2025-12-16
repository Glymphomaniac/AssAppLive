// Seed Stripe products for ASSAPP subscription tiers
// Run with: npx tsx server/seed-products.ts
// connection:conn_stripe_01KCF5XEX2C8H08640BPGQTC7F

import { getUncachableStripeClient } from './stripeClient';

async function createProducts() {
  console.log('Creating ASSAPP subscription products in Stripe...');
  
  const stripe = await getUncachableStripeClient();

  // Check if products already exist
  const existingProducts = await stripe.products.search({ 
    query: "metadata['app']:'assapp'" 
  });
  
  if (existingProducts.data.length > 0) {
    console.log('Products already exist. Skipping creation.');
    console.log('Existing products:', existingProducts.data.map(p => p.name));
    return;
  }

  // Tier 2: Just The Taint (VIP membership)
  console.log('Creating "Just The Taint" product...');
  const theTaint = await stripe.products.create({
    name: 'Just The Taint',
    description: 'VIP membership with enhanced features: priority matching, extra votes in BootyVote, access to exclusive Theater rooms, and Pool Party perks.',
    metadata: {
      app: 'assapp',
      tier: '2',
      tierName: 'theTaint',
    },
  });

  const theTaintMonthly = await stripe.prices.create({
    product: theTaint.id,
    unit_amount: 999, // $9.99/month
    currency: 'usd',
    recurring: { interval: 'month' },
    metadata: {
      tier: '2',
    },
  });

  const theTaintYearly = await stripe.prices.create({
    product: theTaint.id,
    unit_amount: 9999, // $99.99/year (save ~$20)
    currency: 'usd',
    recurring: { interval: 'year' },
    metadata: {
      tier: '2',
    },
  });

  console.log(`Created "Just The Taint": ${theTaint.id}`);
  console.log(`  Monthly price: ${theTaintMonthly.id} ($9.99/month)`);
  console.log(`  Yearly price: ${theTaintYearly.id} ($99.99/year)`);

  // Tier 3: Just The Tip (DarkStar Verified - premium)
  console.log('Creating "Just The Tip" product...');
  const theTip = await stripe.products.create({
    name: 'Just The Tip',
    description: 'DarkStar Verified premium membership: ID-verified badge, double votes in BootyVote, access to DarkStar Drift, priority customer support, and all VIP features.',
    metadata: {
      app: 'assapp',
      tier: '3',
      tierName: 'theTip',
    },
  });

  const theTipMonthly = await stripe.prices.create({
    product: theTip.id,
    unit_amount: 1999, // $19.99/month
    currency: 'usd',
    recurring: { interval: 'month' },
    metadata: {
      tier: '3',
    },
  });

  const theTipYearly = await stripe.prices.create({
    product: theTip.id,
    unit_amount: 19999, // $199.99/year (save ~$40)
    currency: 'usd',
    recurring: { interval: 'year' },
    metadata: {
      tier: '3',
    },
  });

  console.log(`Created "Just The Tip": ${theTip.id}`);
  console.log(`  Monthly price: ${theTipMonthly.id} ($19.99/month)`);
  console.log(`  Yearly price: ${theTipYearly.id} ($199.99/year)`);

  console.log('\nAll products created successfully!');
  console.log('\nProduct summary:');
  console.log('- Guest (Tier 1): Free - no subscription needed');
  console.log('- Just The Taint (Tier 2): $9.99/month or $99.99/year');
  console.log('- Just The Tip (Tier 3): $19.99/month or $199.99/year');
}

createProducts().catch(console.error);
