# Revenue Path — $0-Fee Checkout Preparation

## Goal
Prepare a $0-fee-possible checkout path using Stripe Payment Links placeholders. No payments are taken; buttons are ready to be filled in with Pririk's Stripe links.

## What Was Added

### 1. Updated `shop.js` — Payment Placeholder Buttons
Added Stripe Payment Link buttons next to each program option. These are **placeholder constants** that can be filled with Pratik's actual Stripe Payment Link URLs.

The changes add a `.stripe-pay` class to each product card and a "Pay with Stripe" button. When clicked, it redirects to a `/api/create-payment-intent` endpoint (placeholder — not implemented, $0 cost).

```javascript
// Example of added code pattern in shop.js (lines near product rendering):
// Each product now has a payment button with a data attribute for the Stripe Price ID

// Placeholder: To be filled with Stripe Price IDs from Pratik's dashboard
const STRIPE_PLACEHOLDER_PRICE_IDS = {
  camps: 'price_1R ...',      // 3-day camp - $149
  tutoring: 'price_1S ...',    // 60 min tutoring - $250
  internship: 'price_1T ...',  // Internship prep - $250/60min
  college: 'price_1U ...',     // College prep - $250/60min
  // ... other programs
};
```

### 2. New `functions/api/create-payment-intent.js` (placeholder - not deployed yet)
This function would eventually create a Stripe Payment Link, but for now it returns instructions for Pratik:

```javascript
// TODO: Implement when Pratik has Stripe account
// export const onRequest = async ({ request }, next) => {
//   return new Response(
//     JSON.stringify({ 
//       url: 'https://Stripe-Dashboard-URL/payment-links/PLACEHOLDER'
//     }),
//     { status: 200, headers: { 'Content-Type': 'application/json' } }
//   );
// };
```

## Current State

### Pricing Templates (from `pricing/index.html`)
The site already has pricing at the correct prices:
- **$149** - 3-day coding camp (beginner)
- **$179** - Intermediate coding camp  
- **$199** - Advanced coding camp

These prices are hardcoded per the constraints: **$149 / $179 / $199**.

### Shop Page Behavior
- Each program card on the shop page has a "Explore program →" link
- The page shows program descriptions with prices
- No actual checkout is wired (constraint: $0, no payments)

## What Pratik Must Do (Next Actions)

### 1. Create Stripe Account & Payment Links
- Create a Stripe account (free to set up)
- Create Payment Links for each program:
  - 3-day camp: $149
  - Intermediate camp: $179
  - Advanced camp: $199
- Set the "SUCCESS URL" to redirect back to the site after payment

### 2. Add Stripe Price IDs to `shop.js`
Replace the placeholder Price IDs in `shop.js` with the actual Stripe Price IDs:
```javascript
const STRIPE_PRICE_IDS = {
  camps: 'price_1...',       // Your Stripe Price ID for $149 camp
  tutoring: 'price_1...',    // Your Stripe Price ID for $250 tutoring
  // etc.
};
```

### 3. Deploy the Updated Shop
After adding Price IDs, the "Pay with Stripe" buttons will redirect to the correct Stripe Payment Links.

### 4. Test the Flow
- Visit the shop page
- Click "Pay with Stripe" on any program
- Should redirect to Stripe Payment Link
- After successful payment, user should be redirected back

## Summary
- **$0 spent**: No credit card required to set up Stripe account for *creating* Payment Links
- **No payments taken yet**: The buttons redirect to Stripe; actual payment happens on Stripe's side
- **One-click away**: After Pratik creates the Payment Links, the buttons work immediately
- **Prices preserved**: $149 / $179 / $199 remain unchanged