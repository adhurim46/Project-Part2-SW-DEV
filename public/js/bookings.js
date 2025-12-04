// My Bookings page
document.addEventListener('DOMContentLoaded', () => {
    const bookingsContainer = document.getElementById('bookingsContainer');

    async function loadBookings() {
        try {
            const bookings = await fetchAPI('/bookings/my', { credentials: 'include' });

            bookingsContainer.innerHTML = '';

            if (bookings.length === 0) {
                bookingsContainer.innerHTML = '<p>You have no bookings yet.</p>';
                return;
            }

            bookings.forEach(booking => {
                const bookingItem = createBookingItem(booking);
                bookingsContainer.appendChild(bookingItem);
            });
        } catch (error) {
            console.error('Error loading bookings:', error);
            bookingsContainer.innerHTML = '<p>Error loading bookings.</p>';
        }
    }

    function createBookingItem(booking) {
        const item = document.createElement('div');
        item.className = 'booking-item';
        
        const startDate = new Date(booking.start_time).toLocaleString();
        const endDate = new Date(booking.end_time).toLocaleString();
        const status = booking.status || 'confirmed';
        
        item.innerHTML = `
            <h4>${booking.space_name || 'Unknown Space'}</h4>
            <p>📍 Location: ${booking.location || 'N/A'}</p>
            <p>📅 Start: ${startDate}</p>
            <p>📅 End: ${endDate}</p>
            <p>Status: ${status}</p>
            ${status === 'confirmed' ? `<button class="btn btn-secondary" onclick="cancelBooking(${booking.id})">Cancel</button>` : ''}
        `;
        
        return item;
    }

    window.cancelBooking = async function(bookingId) {
        if (!confirm('Are you sure you want to cancel this booking?')) {
            return;
        }

        try {
            await fetchAPI(`/bookings/${bookingId}/cancel`, {
                method: 'PUT',
                credentials: 'include'
            });

            alert('Booking cancelled successfully!');
            loadBookings();
        } catch (error) {
            alert(error.message || 'Failed to cancel booking. Please try again.');
        }
    };

    loadBookings();
});

