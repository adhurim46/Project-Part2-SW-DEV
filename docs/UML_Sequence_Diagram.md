# UML Sequence Diagram - Co-Working Space Booking Application

## 1. User Registration Sequence

```
┌──────┐    ┌──────────────┐    ┌─────────────┐    ┌──────────────┐    ┌──────────┐
│ User │    │AuthController│    │AuthService │    │Validation   │    │Database  │
│      │    │              │    │            │    │  Service   │    │Connection│
└──┬───┘    └──────┬───────┘    └─────┬───────┘    └─────┬──────┘    └────┬─────┘
   │              │                  │                   │               │
   │  POST /auth/ │                  │                   │               │
   │  register    │                  │                   │               │
   │─────────────>│                  │                   │               │
   │              │                  │                   │               │
   │              │  validate()     │                   │               │
   │              │─────────────────>│                   │               │
   │              │                  │                   │               │
   │              │                  │  validateUsername │               │
   │              │                  │───────────────────>│               │
   │              │                  │                   │               │
   │              │                  │  validateEmail    │               │
   │              │                  │───────────────────>│               │
   │              │                  │                   │               │
   │              │  hashPassword()  │                   │               │
   │              │─────────────────>│                   │               │
   │              │                  │                   │               │
   │              │  User.create()   │                   │               │
   │              │──────────────────────────────────────────────────────>│
   │              │                  │                   │               │
   │              │                  │                   │               │
   │ 201 Created  │                  │                   │               │
   │<─────────────│                  │                   │               │
```

## 2. Create Booking Sequence

```
┌──────┐    ┌──────────────┐    ┌─────────────┐    ┌────────────┐    ┌───────────────┐
│ User │    │Booking       │    │Booking      │    │Booking     │    │Database      │
│      │    │Controller    │    │Service      │    │Strategy    │    │Connection    │
└──┬───┘    └──────┬───────┘    └─────┬───────┘    └─────┬──────┘    └──────┬────────┘
   │              │                   │                  │                  │
   │ POST /bookings                   │                  │                  │
   │─────────────>│                   │                  │                  │
   │              │                   │                  │                  │
   │              │  createBooking()  │                  │                  │
   │              │──────────────────>│                  │                  │
   │              │                   │                  │                  │
   │              │      Space.findById()                │                  │
   │              │───────────────────────────────────────────────────────>│
   │              │                   │                  │                  │
   │              │                   │  Space found     │                  │
   │              │<───────────────────────────────────────────────────────│
   │              │                   │                  │                  │
   │              │                   │  getStrategy()  │                  │
   │              │                   │─────────────────>│                  │
   │              │                   │                  │                  │
   │              │                   │  hasConflict()   │                  │
   │              │                   │─────────────────>│                  │
   │              │                   │                  │                  │
   │              │                   │  checkConflict() │                  │
   │              │                   │──────────────────────────────────>│
   │              │                   │                  │                  │
   │              │                   │  No conflict    │                  │
   │              │                   │<──────────────────────────────────│
   │              │                   │                  │                  │
   │              │         Booking.create()             │                  │
   │              │───────────────────────────────────────────────────────>│
   │              │                   │                  │                  │
   │              │         notifyBookingConfirmed()     │                  │
   │              │──────────────────>│                  │                  │
   │              │                   │                  │                  │
   │ 201 Created  │                   │                  │                  │
   │<─────────────│                   │                  │                  │
```

## 3. Notification Observer Sequence (Booking Confirmation)

```
┌──────────────┐    ┌──────────────┐    ┌────────────┐
│Booking       │    │Notification  │    │  Observer  │
│Service       │    │  Service     │    │  (Console) │
└──────┬───────┘    └──────┬───────┘    └─────┬──────┘
       │                   │                   │
       │  notifyBooking    │                   │
       │  Confirmed()      │                   │
       │──────────────────>│                   │
       │                   │                   │
       │                   │  notify()         │
       │                   │───────────────────>│
       │                   │                   │
       │                   │                   │  update()
       │                   │                   │──────────────────>│
       │                   │                   │                   │
       │                   │                   │  ✓ Notification  │
       │                   │                   │    logged         │
       │                   │                   │<──────────────────│
       │                   │                   │                   │
       │                   │  Notified         │                   │
       │                   │<──────────────────│                   │
       │                   │                   │                   │
       │  Done             │                   │                   │
       │<──────────────────│                   │                   │
```

## 4. Space Creation with Factory Pattern

```
┌──────┐    ┌──────────────┐    ┌────────────┐    ┌──────────────┐    ┌──────────┐
│Admin │    │Space         │    │Space       │    │SpaceFactory  │    │Database  │
│User  │    │Controller    │    │Model       │    │              │    │Connection│
└──┬───┘    └──────┬───────┘    └─────┬──────┘    └──────┬───────┘    └────┬─────┘
   │               │                  │                   │               │
   │ POST /spaces  │                  │                   │               │
   │──────────────>│                  │                   │               │
   │               │                  │                   │               │
   │               │  createSpace()   │                   │               │
   │               │─────────────────>│                  │               │
   │               │                  │                   │               │
   │               │                  │  SpaceFactory     │               │
   │               │                  │  .createSpace()   │               │
   │               │                  │──────────────────>│               │
   │               │                  │                   │               │
   │               │                  │  switch(type)    │               │
   │               │                  │  ┌─────────────┐  │               │
   │               │                  │  │ private     │  │               │
   │               │                  │  │ shared      │  │               │
   │               │                  │  │ meeting     │  │               │
   │               │                  │  └─────────────┘  │               │
   │               │                  │                   │               │
   │               │                  │  Space object     │               │
   │               │                  │<──────────────────│               │
   │               │                  │                   │               │
   │               │      Space.create()                  │               │
   │               │────────────────────────────────────────────────────>│
   │               │                  │                   │               │
   │               │                  │  Space created    │               │
   │               │<────────────────────────────────────────────────────│
   │               │                  │                   │               │
   │ 201 Created   │                  │                   │               │
   │<──────────────│                  │                   │               │
```

## 5. Strategy Pattern Usage in Booking Validation

```
┌──────────────┐    ┌─────────────┐    ┌──────────────┐    ┌────────────┐
│Booking       │    │Booking     │    │Booking       │    │Strategies  │
│Controller    │    │Service      │    │Strategy      │    │            │
└──────┬───────┘    └─────┬───────┘    └──────┬───────┘    └─────┬──────┘
       │                  │                   │                  │
       │  createBooking() │                   │                  │
       │─────────────────>│                  │                  │
       │                  │                   │                  │
       │       getStrategy(spaceType)         │                  │
       │─────────────────────────────────────>│                  │
       │                  │                   │                  │
       │                  │      Strategy Selection              │
       │                  │      ┌────────────┐                 │
       │                  │      │Private     │                 │
       │                  │      │Shared      │                 │
       │                  │      │Meeting     │                 │
       │                  │      └────────────┘                 │
       │                  │                   │                  │
       │        Strategy instance             │                  │
       │<──────────────────────────────────────│                  │
       │                  │                   │                  │
       │       hasConflict()                  │                  │
       │────────────────────────────────────────────────────────>│
       │                  │                   │                  │
       │       true/false │                   │                  │
       │<────────────────────────────────────────────────────────│
       │                  │                   │                  │
       │                  │                   │                  │
```

## Key Interactions Summary

1. **Authentication Flow**: User → Controller → Service → Database
2. **Booking Creation**: User → Controller → Service → Strategy → Database
3. **Notification**: Service → Observer (loosely coupled)
4. **Space Creation**: Admin → Controller → Factory → Database
5. **Strategy Selection**: Service dynamically selects appropriate validation strategy

## Design Benefits

- **Separation of Concerns**: Each layer has a specific responsibility
- **Loose Coupling**: Services and models are independent
- **Extensibility**: Easy to add new space types or booking strategies
- **Testability**: Each component can be tested independently
- **Maintainability**: Clear structure makes code easy to maintain

