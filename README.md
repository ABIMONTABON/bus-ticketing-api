# Public Bus Ticketing and Route Management System (Backend)

ITEC 116 final project: a REST backend for booking bus tickets, built from my
Laboratory Activities 03-06.

**Tech stack:** NestJS, TypeORM, MySQL, JWT (Passport), bcrypt, class-validator, Postman

## Features
- Register and log in; JWT access token (15 min) plus a revocable refresh token (7 days)
- Passwords hashed with bcrypt; account lockout and login rate limiting
- Role-based access control: Passenger, Operator, Admin (deny by default)
- Routes, buses (with GPS location), schedules, seats, tickets and payments
- Double booking prevented by `UNIQUE(ScheduleID, SeatID)` on the ticket table
- 21 endpoints under `/api/v1` (16 from Lab 05, 5 auth from Lab 06) plus 2 admin setup endpoints

## Run it locally
1. Install Node.js 20+ and MySQL (for example through XAMPP).
2. Create the database: `CREATE DATABASE bus_ticketing;` (or import `database/schema.sql`).
3. Install packages: `npm install`
4. Copy `.env.example` to `.env` and fill in your own MySQL password and a long random `JWT_SECRET`.
5. Start the API: `npm run start:dev` (runs at http://localhost:3000/api/v1).

On first start the API creates the tables and the demo Admin and Operator
accounts from your `.env`. Passengers register through `POST /api/v1/auth/register`.

## Testing
Import `postman/bus-ticketing-api.postman_collection.json` into Postman and run
the folders from top to bottom. Folder 0 logs in the seeded accounts and the
later requests reuse the saved tokens and IDs.

## Project structure
```
src/
  auth/         login, register, refresh, logout, JWT strategy, guards, roles
  passengers/   routes/   buses/   schedules/   seats/   tickets/   payments/
  common/       error filter, pagination, helpers
database/schema.sql
postman/
```
Each module follows Controller -> Service -> Repository (TypeORM) -> MySQL.

## Notes
- `synchronize: true` builds the tables automatically; this is for a prototype only.
- `.env` is git-ignored. Never commit real passwords or secrets.
