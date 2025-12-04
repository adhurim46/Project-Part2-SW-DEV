# Payment Setup Guide

## Current Implementation

The payment system is now integrated into the booking flow. Here's how it works:

### Flow:
1. User creates a booking
2. If space has a price, booking status is set to `pending_payment`
3. Payment intent is automatically created
4. Payment modal appears
5. User clicks "Pay Now" to confirm payment
6. Payment is processed and booking is confirmed

### Test Mode

If Stripe is not configured (no `STRIPE_SECRET_KEY` in `.env`), the system runs in **test mode**:
- Mock payment intents are created
- Payments are automatically approved
- No actual Stripe API calls are made

This allows you to test the booking flow without Stripe credentials.

### Production Setup

To enable real Stripe payments:

1. **Get Stripe Keys**:
   - Sign up at https://stripe.com
   - Get your API keys from https://dashboard.stripe.com/apikeys
   - Use test keys (`sk_test_...` and `pk_test_...`) for development

2. **Add to `.env`**:
   ```env
   STRIPE_SECRET_KEY=sk_test_your_secret_key_here
   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
   ```

3. **Test Cards**:
   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`
   - Use any future expiry date and any 3-digit CVC

### Troubleshooting

**Payment modal doesn't appear:**
- Check browser console for errors
- Verify booking was created with `pending_payment` status
- Check that `response.requires_payment` is `true` in console

**Payment fails:**
- Check server logs for Stripe errors
- Verify Stripe keys are correct
- In test mode, payments should always succeed

**Booking not confirming:**
- Check that payment intent ID is saved in booking
- Verify payment confirmation endpoint is working
- Check database for booking status updates

### Debugging

Enable console logging:
- Open browser DevTools (F12)
- Check Console tab for payment flow logs
- Check Network tab for API requests/responses

### Next Steps for Full Stripe Integration

For production, you should:
1. Integrate Stripe Elements for card input
2. Use Stripe.js on frontend to collect payment method
3. Confirm payment intent with payment method
4. Handle 3D Secure authentication if required

Current implementation uses server-side confirmation which works for testing but may need frontend integration for production.

