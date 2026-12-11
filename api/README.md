# API service

This folder contains the NestJS REST API and its Prisma/PostgreSQL data layer.

## Responsibilities

- `src/auth/`: patron registration and login; returns a JWT bearer token.
- `src/books/` and `src/genres/`: public catalogue reads and librarian book management.
- `src/borrow-requests/`: patron requests, librarian status changes, and late-return fine calculation.
- `src/bookings/`: authenticated space reservations, overlap checks, and librarian booking views.
- `src/reading-lists/`: authenticated reading-list retrieval, guest-list merge, and account-list updates.
- `src/space-bookings/`: compatibility endpoint for the patron space-booking form.
- `client/src/admin/`: librarian-only React pages for requests and bookings.
- `src/users/`: authenticated account profile.
- `prisma/`: schema and seed data for the database.

## Run and initialize

From the repository root, follow the database and API steps in [the project README](../README.md#run-locally). Run `npx prisma migrate dev` from this folder to apply committed migrations, then `npm run db:seed` to add sample genres, books, and library spaces.

The API listens on `http://localhost:3000`. Copy `.env.example` to `.env` before starting it. Never commit the API `.env` file or use the development JWT secret in production.

## Patron endpoints

- `POST /borrow-requests` requires `Authorization: Bearer <token>` and a JSON body such as `{ "bookIds": ["book-id"] }`. It creates a pending request and includes the selected books in its response.
- `POST /space-bookings` requires the same bearer token and a JSON body such as `{ "space": "QUIET_ROOM", "date": "2027-01-20", "startTime": "09:00", "endTime": "10:00" }`.
- `POST /bookings` creates a reservation using a `spaceId`, date, and start/end time. Overlapping active bookings for a space are rejected transactionally.
- `GET /bookings/spaces` returns the available library spaces to signed-in patrons.
- `GET /users/me/reading-list` returns the signed-in patron's saved books. `POST /users/me/reading-list/merge` adds guest book IDs without removing existing account entries, and `PUT /users/me/reading-list` replaces the account list.

The API rejects invalid dates/times, overlapping reservations, unknown books, and duplicate pending requests.

## Librarian endpoints

- `GET /borrow-requests` lists requests with patron, book, due-date, and fine details.
- `PATCH /borrow-requests/:id` updates a request status. Allowed transitions are pending to approved/rejected, approved to borrowed/rejected, and borrowed to returned.
- `GET /bookings` lists reservations with space and patron details.

These routes require a JWT for a `LIBRARIAN` account. New loan requests are due 14 days after creation. Returning a borrowed request late sets `fineAmount` at one currency unit per late day; `calculateFine` is a pure function in `src/borrow-requests/fine-calculator.ts`. The daily rate is a named service constant and can be changed to match local policy.

Run the calculator unit test with `npm test`. The librarian interface is in the separate `client/src/admin/` folder and is available at `/admin` to librarian accounts.
