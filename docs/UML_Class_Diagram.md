# UML Class Diagram - Co-Working Space Booking Application

## Overview
This document describes the class structure and relationships in the co-working space booking application.

## Diagram Description

```
┌─────────────────────────────────────────────────────────────────────────┐
│                             APPLICATION LAYER                            │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────┐
│   AuthController    │
├─────────────────────┤
│ + register()        │
│ + login()           │
│ + logout()          │
│ + getCurrentUser()  │
└─────────────────────┘
         │ uses
         ▼
┌─────────────────────┐
│   BookingController │
├─────────────────────┤
│ + createBooking()   │
│ + getUserBookings() │
│ + cancelBooking()   │
│ + getAllBookings()  │
│ + getBookingById()  │
└─────────────────────┘
         │ uses
         ▼
┌─────────────────────┐
│   SpaceController   │
├─────────────────────┤
│ + getAllSpaces()    │
│ + createSpace()     │
│ + updateSpace()     │
└─────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                             SERVICE LAYER                                │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────┐        ┌─────────────────────┐
│   AuthService       │        │   BookingService    │
├─────────────────────┤        ├─────────────────────┤
│ + hashPassword()    │        │ + createBooking()   │
│ + comparePassword() │        │ + getUserBookings() │
│ + register()        │◄───────┤ + cancelBooking()   │
│ + login()           │ uses   └─────────────────────┘
└─────────────────────┘                │
                                        │ uses
                                        ▼
                               ┌─────────────────────┐
                               │NotificationService  │
                               ├─────────────────────┤
                               │ + subscribe()       │
                               │ + unsubscribe()     │
                               │ + notify()          │
                               │ + notifyBooking     │
                               │   Confirmed()       │
                               │ + notifyBooking     │
                               │   Cancelled()       │
                               └─────────────────────┘
                                        ▲
                                        │ Observer
                                        │ Pattern
                                        │
                               ┌─────────────────────┐
                               │  BookingStrategy    │
                               ├─────────────────────┤
                               │ + getStrategy()     │
                               └─────────────────────┘
                                        ▲
                                        │ Strategy
                                        │ Pattern
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                   │                   │
         ┌──────────┴──────┐  ┌────────┴─────────┐  ┌─────┴──────────┐
         │StandardBooking  │  │  PrivateSpace    │  │  SharedSpace   │
         │   Strategy       │  │    Strategy      │  │   Strategy     │
         ├──────────────────┤  ├──────────────────┤  ├────────────────┤
         │+ hasConflict()   │  │+ hasConflict()   │  │+ hasConflict() │
         │+ validate        │  │+ validate        │  │+ validate      │
         │  Duration()      │  │  Duration()      │  │  Duration()   │
         └──────────────────┘  └──────────────────┘  └────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                             MODEL LAYER                                  │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│      User        │         │      Space       │         │     Booking      │
├──────────────────┤         ├──────────────────┤         ├──────────────────┤
│ - id             │         │ - id             │         │ - id             │
│ - username       │         │ - name           │         │ - user_id        │
│ - email          │         │ - description    │         │ - space_id       │
│ - password       │         │ - type           │         │ - start_time     │
│ - role           │         │ - capacity       │         │ - end_time       │
│ - created_at     │         │ - amenities      │         │ - status         │
├──────────────────┤         │ - price_per_hour │         │ - created_at     │
│ + findByUsername()│        │ - location       │         ├──────────────────┤
│ + findById()     │         │ - is_active      │         │ + findById()     │
│ + create()       │         ├──────────────────┤         │ + findByUserId() │
│ + toJSON()       │         │ + findById()     │         │ + create()       │
└──────────────────┘         │ + findAll()      │         │ + updateStatus() │
                             │ + create()       │         │ + checkConflict()│
                             │ + toJSON()       │         │ + toJSON()       │
                             └──────────────────┘         └──────────────────┘

┌──────────────────────┐
│   SpaceFactory       │
├──────────────────────┤
│ + createSpace()      │◄─── Factory Pattern
│ + createPrivate()    │
│ + createShared()     │
│ + createMeeting()    │
│ + validateSpace()   │
└──────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        DATABASE LAYER                                   │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│ DatabaseConnection   │
├──────────────────────┤
│ - db                 │◄─── Singleton Pattern
│ + getInstance()      │
│ + run()              │
│ + get()              │
│ + all()              │
│ + close()            │
└──────────────────────┘
         │
         ▼
┌──────────────────────┐
│   SQLite Database    │
└──────────────────────┘
```

## Design Patterns Implemented

### 1. **Singleton Pattern** - `DatabaseConnection`
- **Purpose**: Ensure only one database connection instance
- **Location**: `database/Connection.js`
- **Benefits**: Prevents resource overhead, ensures consistent state

### 2. **Factory Pattern** - `SpaceFactory`
- **Purpose**: Create different types of spaces
- **Location**: `models/SpaceFactory.js`
- **Classes**: `SpaceFactory`, creates `PrivateSpace`, `SharedSpace`, `MeetingSpace`

### 3. **Strategy Pattern** - `BookingStrategy`
- **Purpose**: Different booking validation rules for different space types
- **Location**: `strategies/BookingStrategy.js`
- **Classes**: `BookingStrategy`, `PrivateSpaceStrategy`, `SharedSpaceStrategy`, `MeetingRoomStrategy`

### 4. **Observer Pattern** - `NotificationService`
- **Purpose**: Notify users of booking events
- **Location**: `services/NotificationService.js`
- **Benefits**: Decoupled notification logic

### 5. **MVC Pattern** - Overall Architecture
- **Model**: `User`, `Space`, `Booking`
- **View**: HTML templates in `views/`
- **Controller**: `AuthController`, `BookingController`, `SpaceController`

## Relationships

- **Inheritance**: Strategy classes inherit from `StandardBookingStrategy`
- **Composition**: Controllers use Services, Services use Models
- **Association**: Models interact with Database through Singleton
- **Dependency**: Controllers depend on Services, Services depend on Models

