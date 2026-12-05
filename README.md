# Library Management System API

The backend is a NestJS API backed by PostgreSQL and Prisma. It provides public genre and book reads, CRUD for genres, librarian-only book writes, and JWT-based account authentication.

## Run locally

Requirements: Node.js 20+, npm, and Docker Compose.

```powershell
cd api
Copy-Item .env.example .env
docker compose up -d database
npm install
npm run prisma:generate
npm run db:migrate
npm run db:seed
npm run start:dev
```

The API listens on `http://localhost:3000`. To use another database, edit `DATABASE_URL` in `api/.env`. Replace the development `JWT_SECRET` with a randomly generated secret of at least 32 characters before deploying; never commit `.env`.

The seed creates four genres and sixteen books with valid, unique ISBN-13 values. It is safe to rerun. Registration creates only `PATRON` accounts; assign librarian access through a trusted database/admin workflow, not through the public registration endpoint. For a local account, promote it after registration with the database or Prisma Studio, then log in again to issue a token with the new role:

```sql
UPDATE "User" SET role = 'LIBRARIAN' WHERE email = 'reader@example.com';
```

## API

| Method | Path | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/users/profile` | Authenticated |
| GET, POST | `/genres` | Public |
| GET, PATCH, DELETE | `/genres/:id` | Public |
| GET | `/books?genreId=&search=&page=&limit=` | Public |
| GET | `/books/:id` | Public |
| POST, PATCH, DELETE | `/books` and `/books/:id` | `LIBRARIAN` |

Book listing supports case-insensitive title/author search and genre filtering. Pagination defaults to page 1 and 20 results; `limit` is capped at 100. Create/update bodies are validated, and unknown fields are rejected.

Import [docs/postman_collection.json](./docs/postman_collection.json) into Postman for requests covering all API endpoints.

## Data model

`Book` references `Genre` through `genreId`, which avoids duplicated genre names and lets PostgreSQL enforce the relationship. ISBN values are unique, and the `(title, author)` pair is also unique.
