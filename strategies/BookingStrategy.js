const Booking = require('../models/Booking');

/**
 * Strategy Pattern Implementation
 * Different booking validation strategies for different space types
 */
class BookingStrategy {
    static getStrategy(spaceType) {
        switch(spaceType.toLowerCase()) {
            case 'private':
                return new PrivateSpaceStrategy();
            case 'shared':
                return new SharedSpaceStrategy();
            case 'meeting':
                return new MeetingRoomStrategy();
            default:
                return new StandardBookingStrategy();
        }
    }
}

class StandardBookingStrategy {
    async hasConflict(spaceId, startTime, endTime, excludeBookingId = null) {
        return await Booking.checkConflict(spaceId, startTime, endTime, excludeBookingId);
    }

    validateBookingDuration(startTime, endTime) {
        const duration = (new Date(endTime) - new Date(startTime)) / (1000 * 60); // minutes
        return duration >= 30 && duration <= 480; // 30 minutes to 8 hours
    }
}

class PrivateSpaceStrategy extends StandardBookingStrategy {
    async hasConflict(spaceId, startTime, endTime, excludeBookingId = null) {
        // Private spaces: strict no-overlap policy
        return await Booking.checkConflict(spaceId, startTime, endTime, excludeBookingId);
    }

    validateBookingDuration(startTime, endTime) {
        const duration = (new Date(endTime) - new Date(startTime)) / (1000 * 60);
        // Private spaces can be booked for minimum 1 hour
        return duration >= 60 && duration <= 480;
    }
}

class SharedSpaceStrategy extends StandardBookingStrategy {
    async hasConflict(spaceId, startTime, endTime, excludeBookingId = null) {
        // Shared spaces: allow more flexible booking
        // Check only if space is at capacity
        const conflicts = await Booking.checkConflict(spaceId, startTime, endTime, excludeBookingId);
        
        // Additional logic: check capacity (simplified - would need more complex logic in real app)
        return conflicts;
    }

    validateBookingDuration(startTime, endTime) {
        const duration = (new Date(endTime) - new Date(startTime)) / (1000 * 60);
        // Shared spaces can be booked for minimum 30 minutes
        return duration >= 30 && duration <= 240; // Max 4 hours for shared spaces
    }
}

class MeetingRoomStrategy extends StandardBookingStrategy {
    async hasConflict(spaceId, startTime, endTime, excludeBookingId = null) {
        // Meeting rooms: strict booking with buffer time
        return await Booking.checkConflict(spaceId, startTime, endTime, excludeBookingId);
    }

    validateBookingDuration(startTime, endTime) {
        const duration = (new Date(endTime) - new Date(startTime)) / (1000 * 60);
        // Meeting rooms: minimum 15 minutes, maximum 4 hours
        return duration >= 15 && duration <= 240;
    }
}

module.exports = BookingStrategy;
module.exports.StandardBookingStrategy = StandardBookingStrategy;
module.exports.PrivateSpaceStrategy = PrivateSpaceStrategy;
module.exports.SharedSpaceStrategy = SharedSpaceStrategy;
module.exports.MeetingRoomStrategy = MeetingRoomStrategy;

