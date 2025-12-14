// Update Stripe prices for ASSAPP subscription tiers
// Run with: npx tsx server/update-prices.ts
// connection:conn_stripe_01KCF5XEX2C8H08640BPGQTC7F

import { getUncachableStripeClient } from './stripeClient';

async function updatePrices() {
  console.log('Updating ASSAPP subscription prices in Stripe...');
  
  const stripe = await getUncachableStripeClient();

  // Find existing products
  const existingProducts = await stripe.products.search({ 
    query: "metadata['app']:'assapp'" 
  });
  
  if (existingProducts.data.length === 0) {
    console.log('No products found. Run seed-products.ts first.');
    return;
  }

  console.log('Found products:', existingProducts.data.map(p => `${p.name} (${p.id})`));

  // Archive old prices and create new ones
  for (const product of existingProducts.data) {
    // Get all active prices for this product
    const prices = await stripe.prices.list({ product: product.id, active: true });
    
    // Archive old prices
    for (const price of prices.data) {
      console.log(`Archiving old price: ${price.id}`);
      await stripe.prices.update(price.id, { active: false });
    }

    // Determine new pricing based on product
    if (product.name === 'Just The Taint') {
      console.log('Creating new prices for "Just The Taint"...');
      
      const monthly = await stripe.prices.create({
        product: product.id,
        unit_amount: 1099, // $10.99/month
        currency: 'usd',
        recurring: { interval: 'month' },
        metadata: { tier: '2' },
      });

      const yearly = await stripe.prices.create({
        product: product.id,
        unit_amount: 10999, // $109.99/year (save ~$22)
        currency: 'usd',
        recurring: { interval: 'year' },
        metadata: { tier: '2' },
      });

      console.log(`  Monthly: ${monthly.id} ($10.99/month)`);
      console.log(`  Yearly: ${yearly.id} ($109.99/year)`);
    }

    if (product.name === 'Just The Tip') {
      console.log('Creating new prices for "Just The Tip"...');
      
      const monthly = await stripe.prices.create({
        product: product.id,
        unit_amount: 1599, // $15.99/month
        currency: 'usd',
        recurring: { interval: 'month' },
        metadata: { tier: '3' },
      });

      const yearly = await stripe.prices.create({
        product: product.id,
        unit_amount: 15999, // $159.99/year (save ~$32)
        currency: 'usd',
        recurring: { interval: 'year' },
        metadata: { tier: '3' },
      });

      console.log(`  Monthly: ${monthly.id} ($15.99/month)`);
      console.log(`  Yearly: ${yearly.id} ($159.99/year)`);
    }
  }

  // Check if DarkStarVerified product exists
  const darkstarSearch = await stripe.products.search({
    query: "name~'DarkStarVerified'"
  });

  if (darkstarSearch.data.length === 0) {
    console.log('\nCreating "DarkStarVerified" product...');
    
    const darkstar = await stripe.products.create({
      name: 'DarkStarVerified',
      description: 'Elite invite-only membership: Full ID verification, exclusive access to all premium features, private events, and concierge matching. Payment held until verification complete.',
      metadata: {
        app: 'assapp',
        tier: '4',
        tierName: 'darkstarVerified',
        inviteOnly: 'true',
        requiresVerification: 'true',
      },
    });

    const darkstarMonthly = await stripe.prices.create({
      product: darkstar.id,
      unit_amount: 1999, // $19.99/month
      currency: 'usd',
      recurring: { interval: 'month' },
      metadata: { tier: '4' },
    });

    const darkstarYearly = await stripe.prices.create({
      product: darkstar.id,
      unit_amount: 19999, // $199.99/year
      currency: 'usd',
      recurring: { interval: 'year' },
      metadata: { tier: '4' },
    });

    console.log(`Created "DarkStarVerified": ${darkstar.id}`);
    console.log(`  Monthly: ${darkstarMonthly.id} ($19.99/month)`);
    console.log(`  Yearly: ${darkstarYearly.id} ($199.99/year)`);
  } else {
    console.log('\nDarkStarVerified product already exists.');
  }

  console.log('\nPrice update complete!');
  console.log('\nNew pricing summary:');
  console.log('- Guest (Tier 1): Free');
  console.log('- Just The Taint (Tier 2): $10.99/month or $109.99/year');
  console.log('- Just The Tip (Tier 3): $15.99/month or $159.99/year');
  console.log('- DarkStarVerified (Tier 4): $19.99/month or $199.99/year (invite-only, requires verification)');
}

updatePrices().catch(console.error);
