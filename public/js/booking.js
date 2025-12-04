// Booking functionality
// Stripe instance variables (global scope)
let stripe = null;
let cardElement = null;
let elements = null;

document.addEventListener('DOMContentLoaded', () => {
    const spacesContainer = document.getElementById('spacesContainer');
    const bookingModal = document.getElementById('bookingModal');
    const bookingForm = document.getElementById('bookingForm');
    const typeFilter = document.getElementById('typeFilter');

    // Load spaces
    async function loadSpaces(type = '') {
        try {
            const url = type ? `/spaces?type=${encodeURIComponent(type)}` : '/spaces';
            const spaces = await fetchAPI(url);

            spacesContainer.innerHTML = '';

            if (spaces.length === 0) {
                spacesContainer.innerHTML = '<p>No spaces available.</p>';
                return;
            }

            spaces.forEach(space => {
                const spaceCard = createSpaceCard(space);
                spacesContainer.appendChild(spaceCard);
            });
        } catch (error) {
            console.error('Error loading spaces:', error);
            spacesContainer.innerHTML = '<p>Error loading spaces.</p>';
        }
    }

    // Create space card
    function createSpaceCard(space) {
        const card = document.createElement('div');
        card.className = 'space-card';
        
        const badgeClass = `badge-${space.type}`;
        card.innerHTML = `
            <span class="badge ${badgeClass}">${space.type}</span>
            <h3>${space.name}</h3>
            <p class="space-info">${space.description}</p>
            <p class="space-info">📍 ${space.location}</p>
            <p class="space-info">👥 Capacity: ${space.capacity}</p>
            <p class="space-info">💰 $${space.price_per_hour}/hour</p>
            <button class="btn btn-primary" onclick="openBookingModal(${space.id}, '${space.name}')">Book Now</button>
        `;
        
        return card;
    }

    // Open booking modal
    window.openBookingModal = function(spaceId, spaceName) {
        document.getElementById('bookingSpaceId').value = spaceId;
        document.getElementById('bookingSpaceName').value = spaceName;
        bookingModal.style.display = 'block';
    };

    // Close modal
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            bookingModal.style.display = 'none';
        });
    }

    // Booking form submission
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const spaceId = document.getElementById('bookingSpaceId').value;
            const startTime = document.getElementById('startTime').value;
            const endTime = document.getElementById('endTime').value;
            const errorDiv = document.getElementById('bookingError');
            const submitBtn = bookingForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn ? submitBtn.textContent : 'Book';

            // Disable submit button
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Processing...';
            }

            try {
                const response = await fetchAPI('/bookings', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        space_id: parseInt(spaceId),
                        start_time: startTime,
                        end_time: endTime
                    })
                });

                console.log('Booking response:', response);
                
                // If payment is required, show payment form
                if (response.requires_payment && response.payment_intent) {
                    console.log('Payment required, showing payment modal');
                    await handlePayment(response.booking.id, response.payment_intent);
                } else if (response.requires_payment && !response.payment_intent) {
                    // Payment required but intent creation failed
                    alert('Booking created but payment setup failed. Please contact support.');
                    bookingModal.style.display = 'none';
                    bookingForm.reset();
                    loadSpaces();
                } else {
                    alert('Booking created successfully!');
                    bookingModal.style.display = 'none';
                    bookingForm.reset();
                    // Reload spaces to update availability
                    loadSpaces();
                }
            } catch (error) {
                errorDiv.textContent = error.message || 'Failed to create booking. Please try again.';
                errorDiv.style.display = 'block';
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
            }
        });
    }

    // Handle payment processing
    async function handlePayment(bookingId, paymentIntent) {
        console.log('Handling payment for booking:', bookingId, paymentIntent);
        
        // Show payment modal
        let paymentModal = document.getElementById('paymentModal');
        
        if (!paymentModal) {
            // Create payment modal if it doesn't exist
            createPaymentModal();
            paymentModal = document.getElementById('paymentModal');
        }

        if (!paymentModal) {
            console.error('Failed to create payment modal');
            alert('Payment modal could not be created. Please refresh the page and try again.');
            return;
        }

        // Set booking ID and amount
        const paymentBookingIdInput = document.getElementById('paymentBookingId');
        const paymentBookingIdDisplay = document.getElementById('paymentBookingIdDisplay');
        const paymentAmountDisplay = document.getElementById('paymentAmount');
        
        if (paymentBookingIdInput) {
            paymentBookingIdInput.value = bookingId;
            console.log('Set payment booking ID input:', bookingId);
        } else {
            console.error('Payment booking ID input not found');
        }
        
        if (paymentBookingIdDisplay) {
            paymentBookingIdDisplay.textContent = bookingId;
        } else {
            console.error('Payment booking ID display not found');
        }
        
        if (paymentAmountDisplay) {
            paymentAmountDisplay.textContent = `$${paymentIntent.amount.toFixed(2)}`;
            console.log('Set payment amount:', paymentIntent.amount);
        } else {
            console.error('Payment amount display not found');
        }
        
        // Store payment intent data for later use
        window.currentPaymentIntent = paymentIntent;
        
        // Always show simple form first, then try to upgrade to Stripe Elements if available
        setupSimpleCardForm();
        
        // Try to initialize Stripe Elements (will replace simple form if successful)
        try {
            await initializeStripeElements(paymentIntent.client_secret);
        } catch (error) {
            console.log('Using simple credit card form (Stripe not available)');
        }
        
        // Show payment modal
        paymentModal.style.display = 'block';
        console.log('Payment modal displayed');
    }

    // Initialize Stripe Elements for card input
    async function initializeStripeElements(clientSecret) {
        // Load Stripe.js if not already loaded
        if (typeof Stripe === 'undefined') {
            await loadStripeScript();
        }

        // Get publishable key (you'll need to pass this from backend or set it)
        // For now, we'll use a placeholder that works in test mode
        const publishableKey = await getStripePublishableKey();
        
        if (!publishableKey || publishableKey === 'pk_test_placeholder' || publishableKey === 'null') {
            console.log('Stripe not configured. Using simple credit card form.');
            // Create a simple form without Stripe Elements
            setupSimpleCardForm();
            return;
        }

        try {
            // Initialize Stripe
            stripe = Stripe(publishableKey);
            elements = stripe.elements();

            // Create card element
            const cardElementContainer = document.getElementById('card-element');
            if (!cardElementContainer) {
                console.error('Card element container not found');
                setupSimpleCardForm();
                return;
            }

            // Clear any existing content
            cardElementContainer.innerHTML = '';

            // Create and mount card element
            cardElement = elements.create('card', {
                style: {
                    base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                            color: '#aab7c4',
                        },
                    },
                    invalid: {
                        color: '#9e2146',
                    },
                },
            });

            cardElement.mount('#card-element');

            // Handle real-time validation errors
            cardElement.on('change', ({error}) => {
                const displayError = document.getElementById('card-errors');
                if (error) {
                    displayError.textContent = error.message;
                } else {
                    displayError.textContent = '';
                }
            });

            console.log('Stripe Elements initialized successfully');
        } catch (error) {
            console.error('Error initializing Stripe Elements:', error);
            // Fall back to simple form
            setupSimpleCardForm();
        }
    }

    // Alias for backward compatibility
    const setupTestPaymentForm = setupSimpleCardForm;

    // Load Stripe.js script
    function loadStripeScript() {
        return new Promise((resolve, reject) => {
            if (typeof Stripe !== 'undefined') {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://js.stripe.com/v3/';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load Stripe.js'));
            document.head.appendChild(script);
        });
    }

    // Get Stripe publishable key from backend or use placeholder
    async function getStripePublishableKey() {
        // Try to get from window variable (set by server)
        if (window.STRIPE_PUBLISHABLE_KEY) {
            return window.STRIPE_PUBLISHABLE_KEY;
        }

        // Try to fetch from backend
        try {
            const response = await fetch('/api/config/stripe-key', { credentials: 'include' });
            if (response.ok) {
                const data = await response.json();
                return data.publishable_key;
            }
        } catch (error) {
            console.warn('Could not fetch Stripe key from backend:', error);
        }

        // Return placeholder - will use simple form instead
        return null;
    }

    // Setup simple credit card form (when Stripe is not configured or as fallback)
    function setupSimpleCardForm() {
        const cardElementContainer = document.getElementById('card-element');
        if (!cardElementContainer) return;

        cardElementContainer.innerHTML = `
            <div class="credit-card-form">
                <div class="form-group">
                    <label for="cardholder-name">Cardholder Name *</label>
                    <input type="text" id="cardholder-name" name="cardholder_name" placeholder="John Doe" required>
                </div>
                <div class="form-group">
                    <label for="card-number">Card Number *</label>
                    <input type="text" id="card-number" name="card_number" placeholder="1234 5678 9012 3456" maxlength="19" required>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div class="form-group">
                        <label for="card-expiry">Expiry Date (MM/YY) *</label>
                        <input type="text" id="card-expiry" name="card_expiry" placeholder="12/25" maxlength="5" required>
                    </div>
                    <div class="form-group">
                        <label for="card-cvv">CVV *</label>
                        <input type="text" id="card-cvv" name="card_cvv" placeholder="123" maxlength="4" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="billing-address">Billing Address (Optional)</label>
                    <input type="text" id="billing-address" name="billing_address" placeholder="123 Main St, City, State">
                </div>
            </div>
        `;

        // Add formatting for card number
        const cardNumberInput = document.getElementById('card-number');
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s/g, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }

        // Add formatting for expiry date
        const expiryInput = document.getElementById('card-expiry');
        if (expiryInput) {
            expiryInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
            });
        }

        // Only allow numbers for CVV
        const cvvInput = document.getElementById('card-cvv');
        if (cvvInput) {
            cvvInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
    }

    // Create payment modal
    function createPaymentModal() {
        const modal = document.createElement('div');
        modal.id = 'paymentModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <span class="close-payment">&times;</span>
                <h3>Complete Payment</h3>
                <div style="margin-bottom: 15px;">
                    <p><strong>Booking ID:</strong> <span id="paymentBookingIdDisplay"></span></p>
                    <p><strong>Amount:</strong> <span id="paymentAmount" style="font-size: 1.2em; color: #28a745;"></span></p>
                </div>
                <form id="paymentForm">
                    <input type="hidden" id="paymentBookingId" name="booking_id">
                    <div class="form-group">
                        <label for="card-element">Card Details</label>
                        <div id="card-element" style="padding: 10px; border: 1px solid #ddd; border-radius: 4px; background: white;">
                            <!-- Stripe Elements will be mounted here -->
                        </div>
                        <div id="card-errors" role="alert" style="color: #dc3545; margin-top: 5px; min-height: 20px;"></div>
                    </div>
                    <div style="background: #fff3cd; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
                        <p style="margin: 0; font-size: 0.9em;"><strong>Test Card:</strong> 4242 4242 4242 4242</p>
                        <p style="margin: 5px 0 0 0; font-size: 0.9em;">Any future expiry date, any 3-digit CVC</p>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block" id="payButton">Pay Now</button>
                    <button type="button" class="btn btn-secondary btn-block" onclick="closePaymentModal()">Cancel</button>
                </form>
                <div id="paymentError" style="display: none; color: red; margin-top: 10px; padding: 10px; background: #f8d7da; border-radius: 4px;"></div>
            </div>
        `;
        document.body.appendChild(modal);

        // Close payment modal
        window.closePaymentModal = function() {
            document.getElementById('paymentModal').style.display = 'none';
        };

        const closeBtn = modal.querySelector('.close-payment');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                document.getElementById('paymentModal').style.display = 'none';
            });
        }

        // Handle payment form submission
        const form = modal.querySelector('#paymentForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await processPayment();
            });
        }
    }

    // Process payment with Stripe
    async function processPayment() {
        const bookingIdInput = document.getElementById('paymentBookingId');
        if (!bookingIdInput) {
            console.error('Payment booking ID input not found');
            return;
        }
        
        const bookingId = bookingIdInput.value;
        if (!bookingId) {
            alert('Booking ID not found. Please try booking again.');
            return;
        }

        const paymentForm = document.getElementById('paymentForm');
        const errorDiv = document.getElementById('paymentError');
        const cardErrors = document.getElementById('card-errors');
        const submitBtn = paymentForm ? paymentForm.querySelector('#payButton') : null;
        const originalBtnText = submitBtn ? submitBtn.textContent : 'Pay Now';

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Processing Payment...';
        }

        if (errorDiv) {
            errorDiv.style.display = 'none';
            errorDiv.textContent = '';
        }

        if (cardErrors) {
            cardErrors.textContent = '';
        }

        try {
            console.log('Processing payment for booking:', bookingId);
            
            // First, get the payment intent ID from the booking
            const booking = await fetchAPI(`/bookings/${bookingId}`, {
                credentials: 'include'
            });

            console.log('Booking data:', booking);

            if (!booking || !booking.payment_intent_id) {
                throw new Error('Payment intent not found. Please try booking again.');
            }

            console.log('Payment intent ID:', booking.payment_intent_id);

            // If Stripe Elements is set up, use it to confirm payment
            if (stripe && cardElement && window.currentPaymentIntent) {
                try {
                    const clientSecret = window.currentPaymentIntent.client_secret;
                    
                    // Confirm payment with Stripe using client secret
                    const {error: stripeError, paymentIntent} = await stripe.confirmCardPayment(
                        clientSecret,
                        {
                            payment_method: {
                                card: cardElement,
                                billing_details: {
                                    // You can add user details here if available
                                }
                            }
                        }
                    );

                    if (stripeError) {
                        // Show error from Stripe
                        if (cardErrors) {
                            cardErrors.textContent = stripeError.message;
                        }
                        throw new Error(stripeError.message);
                    }

                    if (paymentIntent && paymentIntent.status === 'succeeded') {
                        console.log('Stripe payment succeeded:', paymentIntent);
                        // Payment succeeded, confirm on backend
                        await confirmPaymentOnBackend(bookingId, booking.payment_intent_id);
                        return;
                    } else if (paymentIntent) {
                        throw new Error(`Payment status: ${paymentIntent.status}`);
                    }
                } catch (stripeError) {
                    console.error('Stripe payment error:', stripeError);
                    // If it's a real Stripe error (not test mode), show it
                    if (stripeError.message && !stripeError.message.includes('test')) {
                        if (cardErrors) {
                            cardErrors.textContent = stripeError.message;
                        }
                        throw stripeError;
                    }
                    // Fall through to simple form processing
                }
            }

            // If using simple credit card form, collect and validate card details
            const cardholderName = document.getElementById('cardholder-name');
            const cardNumber = document.getElementById('card-number');
            const cardExpiry = document.getElementById('card-expiry');
            const cardCvv = document.getElementById('card-cvv');
            const billingAddress = document.getElementById('billing-address');

            if (cardholderName && cardNumber && cardExpiry && cardCvv) {
                // Validate simple form
                const cardData = {
                    cardholder_name: cardholderName.value.trim(),
                    card_number: cardNumber.value.replace(/\s/g, ''),
                    card_expiry: cardExpiry.value,
                    card_cvv: cardCvv.value,
                    billing_address: billingAddress ? billingAddress.value.trim() : ''
                };

                // Validate card details
                if (!cardData.cardholder_name) {
                    throw new Error('Please enter cardholder name');
                }
                if (!cardData.card_number || cardData.card_number.length < 13) {
                    throw new Error('Please enter a valid card number');
                }
                if (!cardData.card_expiry || !/^\d{2}\/\d{2}$/.test(cardData.card_expiry)) {
                    throw new Error('Please enter a valid expiry date (MM/YY)');
                }
                if (!cardData.card_cvv || cardData.card_cvv.length < 3) {
                    throw new Error('Please enter a valid CVV');
                }

                // Process payment with card details
                await processPaymentWithCardDetails(bookingId, booking.payment_intent_id, cardData);
                return;
            }

            // Fallback: Confirm payment via backend (for test mode)
            await confirmPaymentOnBackend(bookingId, booking.payment_intent_id);

        } catch (error) {
            console.error('Payment processing error:', error);
            if (errorDiv) {
                errorDiv.textContent = error.message || 'Payment failed. Please try again.';
                errorDiv.style.display = 'block';
            } else {
                alert(error.message || 'Payment failed. Please try again.');
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        }
    }

    // Process payment with card details (simple form)
    async function processPaymentWithCardDetails(bookingId, paymentIntentId, cardData) {
        console.log('Processing payment with card details');
        
        // Send card details to backend for processing
        const result = await fetchAPI('/bookings/confirm-payment', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                booking_id: parseInt(bookingId),
                payment_intent_id: paymentIntentId,
                card_details: {
                    cardholder_name: cardData.cardholder_name,
                    card_number: cardData.card_number,
                    card_expiry: cardData.card_expiry,
                    card_cvv: cardData.card_cvv,
                    billing_address: cardData.billing_address
                }
            })
        });

        console.log('Payment result:', result);
        showPaymentSuccess();
    }

    // Confirm payment on backend
    async function confirmPaymentOnBackend(bookingId, paymentIntentId) {
        const result = await fetchAPI('/bookings/confirm-payment', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                booking_id: parseInt(bookingId),
                payment_intent_id: paymentIntentId
            })
        });

        console.log('Payment result:', result);
        showPaymentSuccess();
    }

    // Show payment success and cleanup
    function showPaymentSuccess() {
        alert('Payment successful! Your booking is confirmed.');
        const paymentModal = document.getElementById('paymentModal');
        const bookingModal = document.getElementById('bookingModal');
        const bookingForm = document.getElementById('bookingForm');
        
        if (paymentModal) paymentModal.style.display = 'none';
        if (bookingModal) bookingModal.style.display = 'none';
        if (bookingForm) bookingForm.reset();
        
        // Clear card element if it exists
        if (cardElement) {
            try {
                cardElement.unmount();
                cardElement = null;
            } catch (e) {
                console.warn('Error unmounting card element:', e);
            }
        }
        
        // Reload spaces to update availability
        loadSpaces();
    }

    // Filter button
    const filterBtn = document.getElementById('filterBtn');
    if (filterBtn) {
        filterBtn.addEventListener('click', () => {
            const type = typeFilter.value;
            loadSpaces(type);
        });
    }

    // Initial load
    loadSpaces();

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            bookingModal.style.display = 'none';
        }
    });
});

