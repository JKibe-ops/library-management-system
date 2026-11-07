# Library Management System

## Database setup

The API uses PostgreSQL through Prisma. From the `api` directory, install dependencies, copy `.env.example` to `.env`, and set `DATABASE_URL` to the hosted PostgreSQL connection string without committing it.

```sh
npm install
npm run prisma:generate
npm run db:migrate
npm run db:seed
```

The seed is safe to rerun: genres are keyed by name, and books are keyed by title and author.

## Schema Decisions

`Book` references `Genre` through `genreId` instead of embedding genre details in each book. A genre is shared by many books, so storing its name once avoids duplicated data and inconsistent updates. The foreign-key relation lets PostgreSQL enforce that every book points to an existing genre, and Prisma makes the relation available for queries.

## Prisma and document databases

Modeling a shared genre as a relation and enforcing it with a foreign key felt different from a document database, where genre data might instead be embedded in each book document.
