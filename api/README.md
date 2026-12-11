# API service

This folder contains the NestJS REST API and its Prisma/PostgreSQL data layer.

## Responsibilities

- `src/auth/`: patron registration and login; returns a JWT bearer token.
- `src/books/` and `src/genres/`: public catalogue reads and librarian book management.
- `src/borrow-requests/`: authenticated patrons submit a request containing saved book IDs.
- `src/reading-lists/`: authenticated reading-list retrieval, guest-list merge, and account-list updates.
- `src/space-bookings/`: authenticated patrons reserve a study space and time slot.
- `src/users/`: authenticated account profile.
- `prisma/`: schema and seed data for the database.

## Run and initialize

From the repository root, follow the database and API steps in [the project README](../README.md#run-locally). `npm run db:migrate` applies the Prisma schema, and `npm run db:seed` adds the sample genres and books.

The API listens on `http://localhost:3000`. Copy `.env.example` to `.env` before starting it. Never commit the API `.env` file or use the development JWT secret in production.

## Patron submission endpoints

- `POST /borrow-requests` requires `Authorization: Bearer <token>` and a JSON body such as `{ "bookIds": ["book-id"] }`. It creates a pending request and includes the selected books in its response.
- `POST /space-bookings` requires the same bearer token and a JSON body such as `{ "space": "QUIET_ROOM", "date": "2027-01-20", "startTime": "09:00", "endTime": "10:00" }`.
- `GET /users/me/reading-list` returns the signed-in patron's saved books. `POST /users/me/reading-list/merge` adds guest book IDs without removing existing account entries, and `PUT /users/me/reading-list` replaces the account list.

The API rejects invalid dates/times, overlapping reservations, unknown books, and duplicate pending requests.
