# Library Management System

The project is split into a patron-facing React application, librarian operations pages, a NestJS API backed by PostgreSQL and Prisma, and API request documentation. Patrons can browse the catalogue, manage a saved reading list, request books, and reserve library study spaces.

## Project layout

| Folder | Responsibility |
| --- | --- |
| `client/` | React/Vite patron experience and the separate `src/admin/` librarian workspace |
| `api/` | NestJS endpoints, authentication, validation, and Prisma database models |
| `docs/` | Postman collection for exercising the HTTP API |

Each folder has its own README with its local workflows and responsibilities.

## Run locally

Requirements: Node.js 20+, npm, and Docker Compose.

```powershell
cd api
Copy-Item .env.example .env
docker compose up -d database
npm install
npm run prisma:generate
npx prisma migrate dev
npm run db:seed
npm run start:dev
```

The API listens on `http://localhost:3000`. To use another database, edit `DATABASE_URL` in `api/.env`. Replace the development `JWT_SECRET` with a randomly generated secret of at least 32 characters before deploying; never commit `.env`.

The seed creates four genres, sixteen books with valid unique ISBN-13 values, and the library spaces. It is safe to rerun. Registration creates only `PATRON` accounts; assign librarian access through a trusted database/admin workflow, not through the public registration endpoint. For a local account, promote it after registration with the database or Prisma Studio, then log in again to issue a token with the new role:

```sql
UPDATE "User" SET role = 'LIBRARIAN' WHERE email = 'reader@example.com';
```

## Run the catalogue client

After starting the API, run the React client in a separate terminal:

```powershell
cd client
npm install
npm run dev
```

The client uses `VITE_API_URL` from `client/.env` (default: `http://localhost:3000`) to connect to the API.

## Use the library app

1. Start the API and client using the commands above.
2. Open `http://localhost:5173` in your browser.
3. Browse, search by title or author, filter by genre, and save books to your reading list.
4. Create an account or sign in to sync your guest reading list, submit a borrow request, or reserve a library space.
5. Select a book to see its genre, publication year, ISBN, and the number of copies held by the library.

The reading list is kept in this browser. Borrow requests and space bookings are stored by the API and tied to the signed-in account.

## API

| Method | Path | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/users/profile` | Authenticated |
| GET, PUT | `/users/me/reading-list` | Authenticated |
| POST | `/users/me/reading-list/merge` | Authenticated |
| POST | `/borrow-requests` | Authenticated patron |
| GET, PATCH | `/borrow-requests` and `/borrow-requests/:id` | `LIBRARIAN` |
| POST | `/space-bookings` or `/bookings` | Authenticated patron |
| GET | `/bookings/spaces` | Authenticated |
| GET | `/bookings` | `LIBRARIAN` |
| GET, POST | `/genres` | Public |
| GET, PATCH, DELETE | `/genres/:id` | Public |
| GET | `/books?genreId=&search=&page=&limit=` | Public |
| GET | `/books/:id` | Public |
| POST, PATCH, DELETE | `/books` and `/books/:id` | `LIBRARIAN` |

Book listing supports case-insensitive title/author search and genre filtering. Pagination defaults to page 1 and 20 results; `limit` is capped at 100. Create/update bodies are validated, and unknown fields are rejected.

Borrow requests accept a non-empty array of up to 20 book IDs and are created as pending requests. Space bookings accept a library space, date, and start/end time; overlapping bookings for the same space are rejected.

Borrow requests are due 14 days after creation. Librarians can move a request from pending to approved/rejected, approved to borrowed/rejected, and borrowed to returned. Returned loans are fined one currency unit per late day. The React staff workspace is isolated in `client/src/admin/`; librarians can access `/admin` to manage requests and view reservations.

Import [docs/postman_collection.json](./docs/postman_collection.json) into Postman for requests covering all API endpoints.

## Data model

`Book` references `Genre` through `genreId`, which avoids duplicated genre names and lets PostgreSQL enforce the relationship. ISBN values are unique, and the `(title, author)` pair is also unique.
