# Visual Presentation Aids

## Diagrams for Slide Deck

### Diagram 1: Application Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │    Login    │  │   Spaces    │  │  Bookings   │     │
│  │    Page     │  │    Page     │  │    Page     │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    API ROUTES LAYER                     │
│  /api/auth  │  /api/bookings  │  /api/spaces  │  ...    │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                   CONTROLLER LAYER                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │    Auth     │  │  Booking    │  │    Space    │     │
│  │  Controller │  │ Controller  │  │ Controller  │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    SERVICE LAYER                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │    Auth     │  │  Booking     │  │ Notification│     │
│  │   Service   │  │   Service    │  │   Service   │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│                                                          │
│  ┌────────────────────────────────────────────┐         │
│  │            Strategy Pattern                 │         │
│  │  Booking Validation Strategies              │         │
│  └────────────────────────────────────────────┘         │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                     MODEL LAYER                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │    User     │  │    Space    │  │  Booking    │     │
│  │   Model     │  │   Model     │  │   Model     │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│                                                          │
│  ┌────────────────────────────────────────────┐         │
│  │         SpaceFactory (Factory)            │         │
│  │    Creates: Private, Shared, Meeting       │         │
│  └────────────────────────────────────────────┘         │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                  DATABASE LAYER                         │
│  ┌─────────────────────────────────────────────┐        │
│  │   DatabaseConnection (Singleton)            │        │
│  │   • getInstance()                           │        │
│  │   • run(query)                              │        │
│  │   • get(query)                              │        │
│  └─────────────────────────────────────────────┘        │
│                         │                                │
│                         ▼                                │
│              ┌─────────────────────┐                     │
│              │  SQLite Database    │                     │
│              │  coworking.db       │                     │
│              └─────────────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

---

## Diagram 2: Design Patterns at a Glance

```
┌──────────────────────────────────────────────────────┐
│  Design Patterns in Our Application                 │
└──────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  PATTERN 1: SINGLETON                                    │
│  ┌────────────────────────────────────────────────┐     │
│  │ DatabaseConnection                              │     │
│  │ • Ensures only ONE database connection        │     │
│  │ • Prevents connection overhead                 │     │
│  │ • Location: database/Connection.js             │     │
│  └────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  PATTERN 2: FACTORY                                      │
│  ┌────────────────────────────────────────────────┐     │
│  │ SpaceFactory                                    │     │
│  │ • Creates: Private, Shared, Meeting spaces    │     │
│  │ • Centralizes creation logic                   │     │
│  │ • Location: models/SpaceFactory.js             │     │
│  └────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  PATTERN 3: STRATEGY                                      │
│  ┌────────────────────────────────────────────────┐     │
│  │ BookingStrategy                                │     │
│  │ • Different rules per space type               │     │
│  │ • Private: 1 hour minimum                     │     │
│  │ • Shared: 30 min minimum                      │     │
│  │ • Meeting: 15 min minimum                     │     │
│  │ • Location: strategies/BookingStrategy.js      │     │
│  └────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  PATTERN 4: OBSERVER                                      │
│  ┌────────────────────────────────────────────────┐     │
│  │ NotificationService                            │     │
│  │ • Notifies when bookings confirmed/cancelled   │     │
│  │ • Decoupled from booking logic                 │     │
│  │ • Easy to add: email, SMS, push notifications │     │
│  │ • Location: services/NotificationService.js    │     │
│  └────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  PATTERN 5: MVC (Model-View-Controller)                  │
│  ┌────────────────────────────────────────────────┐     │
│  │ • Model: Data layer (User, Space, Booking)   │     │
│  │ • View: Frontend (HTML pages)                 │     │
│  │ • Controller: Request handlers                │     │
│  │ • Location: Entire project architecture       │     │
│  └────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘
```

---

## Diagram 3: Booking Flow Sequence

```
USER JOURNEY FOR CREATING A BOOKING

1. User browses spaces
   └─> GET /api/spaces
   
2. User clicks "Book Now"
   └─> Opens booking modal
   
3. User selects time
   └─> Fills form (start_time, end_time)
   
4. Submit booking
   └─> POST /api/bookings
       │
       ▼
   BookingController.createBooking()
       │
       ▼
   BookingService.createBooking()
       │
       ├─> Get space details
       ├─> Check for conflicts (Strategy Pattern)
       ├─> Validate time range
       ├─> Create booking
       └─> Notify user (Observer Pattern)
       │
       ▼
   ✓ Booking confirmed
```

---

## Diagram 4: Solving Concurrent Booking Problem

```
PROBLEM: Two users try to book the same space at the same time

User A                    Database              User B
  │                         │                     │
  │  POST /bookings         │                     │
  │─────────────────────────>│                     │
  │                         │                     │
  │         Check conflicts │                     │
  │     ←───────────────────│                     │
  │                         │                     │
  │      Booking created    │                     │
  │─────────────────────────>│                     │
  │                         │                     │
  │     ✓ Success           │                     │
  │←────────────────────────│                     │
  │                         │                     │
  │                         │  POST /bookings     │
  │                         │<────────────────────│
  │                         │                     │
  │                         │  Check conflicts    │
  │                         │────────────────────>│
  │                         │  ✗ Already booked  │
  │                         │<────────────────────│
  │                         │                     │
  │                         │  ✗ Error           │
  │                         │────────────────────>│
  │                         │                     │

SOLUTION: Database-level conflict checking ensures atomicity
```

---

## Diagram 5: Pattern Interaction

```
How Patterns Work Together:

USER MAKES REQUEST
       │
       ▼
┌─────────────┐
│ Controller  │ ◄─── MVC Pattern
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Service    │
└──────┬──────┘
       │
       ├──────────► ┌─────────────┐
       │            │  Strategy   │ ◄─── Strategy Pattern
       │            │  Validation │
       │            └─────────────┘
       │
       ├──────────► ┌─────────────┐
       │            │  Observer  │ ◄─── Observer Pattern
       │            │  Notify    │
       │            └─────────────┘
       │
       ▼
┌─────────────┐
│   Model     │
└──────┬──────┘
       │
       ├──────────► ┌─────────────┐
       │            │  Factory    │ ◄─── Factory Pattern
       │            │  Create     │
       │            └─────────────┘
       │
       ▼
┌─────────────┐
│  Database   │ ◄─── Singleton Pattern
│  (Singleton)│
└─────────────┘
```

---

## Slide Layout Suggestions

### Slide 1: Title Slide
- Project name
- Your name
- Date

### Slide 2: Problem Statement
- Use Diagram 1 (Architecture Overview)

### Slide 3: Design Challenges
- Use Diagram 4 (Solving Concurrent Booking)

### Slide 4: Design Patterns
- Use Diagram 2 (Patterns at a Glance)

### Slide 5: Pattern Interaction
- Use Diagram 5 (How Patterns Work Together)

### Slide 6: Booking Flow
- Use Diagram 3 (Booking Flow Sequence)

### Slide 7: Conclusion
- Summary
- Future work
- Q&A

---

## Quick Reference for Q&A

**Q: Why Singleton for database?**
→ Prevents multiple connections, ensures consistency, resource efficient

**Q: What's the benefit of Strategy Pattern here?**
→ Different booking rules for different space types without changing existing code

**Q: How does Observer help?**
→ Decouples notifications from booking logic, easy to add new notification types

**Q: Is this scalable?**
→ Yes! Indexes, efficient queries, pattern-based architecture, ready for caching

**Q: Can you add new features easily?**
→ Yes! Factory for new space types, Strategy for new booking rules, Observer for new notifications

