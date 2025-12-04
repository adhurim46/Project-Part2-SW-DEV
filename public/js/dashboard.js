// Dashboard functionality
document.addEventListener('DOMContentLoaded', () => {
    const recentBookingsDiv = document.getElementById('recentBookings');

    async function loadRecentBookings() {
        try {
            const bookings = await fetchAPI('/bookings/my', { credentials: 'include' });

            if (bookings.length === 0) {
                recentBookingsDiv.innerHTML = '<p>No recent bookings.</p>';
                return;
            }

            const recentBookings = bookings.slice(0, 3);
            let html = '';

            recentBookings.forEach(booking => {
                const startDate = new Date(booking.start_time).toLocaleString();
                html += `
                    <div class="booking-item">
                        <h4>${booking.space_name || 'Unknown'}</h4>
                        <p>📅 ${startDate}</p>
                        <p>Status: ${booking.status}</p>
                    </div>
                `;
            });

            recentBookingsDiv.innerHTML = html;
        } catch (error) {
            console.error('Error loading recent bookings:', error);
            recentBookingsDiv.innerHTML = '<p>Error loading recent bookings.</p>';
        }
    }

    loadRecentBookings();
});

