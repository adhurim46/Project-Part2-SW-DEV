/**
 * Factory Pattern Implementation
 * Creates different types of co-working spaces based on type parameter
 */
class SpaceFactory {
    static createSpace(type, data) {
        switch(type.toLowerCase()) {
            case 'private':
                return SpaceFactory.createPrivateSpace(data);
            case 'shared':
                return SpaceFactory.createSharedSpace(data);
            case 'meeting':
                return SpaceFactory.createMeetingSpace(data);
            default:
                throw new Error(`Unknown space type: ${type}`);
        }
    }

    static createPrivateSpace(data) {
        return {
            ...data,
            type: 'private',
            typicalCapacity: data.capacity || 1,
            typicalAmenities: data.amenities || 'WiFi, Desk, Chair, Power Outlets',
            typicalPriceRange: data.price_per_hour || 25.00
        };
    }

    static createSharedSpace(data) {
        return {
            ...data,
            type: 'shared',
            typicalCapacity: data.capacity || 8,
            typicalAmenities: data.amenities || 'WiFi, Multiple Desks, Community Area',
            typicalPriceRange: data.price_per_hour || 15.00
        };
    }

    static createMeetingSpace(data) {
        return {
            ...data,
            type: 'meeting',
            typicalCapacity: data.capacity || 10,
            typicalAmenities: data.amenities || 'WiFi, Projector, Whiteboard, Conference Table',
            typicalPriceRange: data.price_per_hour || 50.00
        };
    }

    static validateSpaceType(type) {
        const validTypes = ['private', 'shared', 'meeting'];
        return validTypes.includes(type.toLowerCase());
    }

    static getSpaceTypeInfo(type) {
        const spaceInfo = {
            private: {
                description: 'Private office for individual work',
                minCapacity: 1,
                maxCapacity: 4,
                features: ['Privacy', 'Desk', 'Chair', 'WiFi']
            },
            shared: {
                description: 'Shared workspace for collaborative work',
                minCapacity: 5,
                maxCapacity: 20,
                features: ['Hot Desks', 'Community Area', 'Networking']
            },
            meeting: {
                description: 'Conference room for meetings',
                minCapacity: 4,
                maxCapacity: 30,
                features: ['Projector', 'Whiteboard', 'Conference Equipment']
            }
        };

        return spaceInfo[type.toLowerCase()] || null;
    }
}

module.exports = SpaceFactory;

