import { getUncachableStripeClient } from './stripeClient';

async function createMembershipProducts() {
  const stripe = await getUncachableStripeClient();

  console.log('Creating ASSAPP membership products...');

  // Check if products already exist
  const existingProducts = await stripe.products.list({ limit: 100 });
  const vipExists = existingProducts.data.find(p => p.name === 'VIP Membership');
  const darkstarExists = existingProducts.data.find(p => p.name === 'DarkStar Membership');

  // Create VIP Membership
  let vipProduct;
  if (vipExists) {
    console.log('VIP Membership already exists:', vipExists.id);
    vipProduct = vipExists;
  } else {
    vipProduct = await stripe.products.create({
      name: 'VIP Membership',
      description: 'Unlock premium features: unlimited matches, advanced filters, and priority visibility',
      metadata: {
        tier: '2',
        features: 'unlimited_matches,advanced_filters,priority_visibility,no_ads',
      },
    });
    console.log('Created VIP Membership:', vipProduct.id);
  }

  // Create VIP monthly price
  const vipPrices = await stripe.prices.list({ product: vipProduct.id, active: true });
  if (vipPrices.data.length === 0) {
    const vipMonthly = await stripe.prices.create({
      product: vipProduct.id,
      unit_amount: 999, // $9.99
      currency: 'usd',
      recurring: { interval: 'month' },
      metadata: { plan: 'vip_monthly' },
    });
    console.log('Created VIP monthly price:', vipMonthly.id);
  } else {
    console.log('VIP prices already exist');
  }

  // Create DarkStar Membership
  let darkstarProduct;
  if (darkstarExists) {
    console.log('DarkStar Membership already exists:', darkstarExists.id);
    darkstarProduct = darkstarExists;
  } else {
    darkstarProduct = await stripe.products.create({
      name: 'DarkStar Membership',
      description: 'Elite verified membership: ID verification badge, exclusive access, DarkStar-only events, and all VIP features',
      metadata: {
        tier: '3',
        features: 'verified_badge,darkstar_events,exclusive_access,all_vip_features,priority_support',
      },
    });
    console.log('Created DarkStar Membership:', darkstarProduct.id);
  }

  // Create DarkStar monthly price
  const darkstarPrices = await stripe.prices.list({ product: darkstarProduct.id, active: true });
  if (darkstarPrices.data.length === 0) {
    const darkstarMonthly = await stripe.prices.create({
      product: darkstarProduct.id,
      unit_amount: 2999, // $29.99
      currency: 'usd',
      recurring: { interval: 'month' },
      metadata: { plan: 'darkstar_monthly' },
    });
    console.log('Created DarkStar monthly price:', darkstarMonthly.id);
  } else {
    console.log('DarkStar prices already exist');
  }

  console.log('Membership products setup complete!');
}

createMembershipProducts()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error creating products:', err);
    process.exit(1);
  });
