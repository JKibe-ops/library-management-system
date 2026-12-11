# Patron client

This folder contains the React/Vite patron-facing library application.

## Run

From this folder:

```powershell
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` to the NestJS API base URL. The included development value is `http://localhost:3000`. Start the API and database first; see the [repository setup guide](../README.md#run-locally).

## Main areas

- `src/App.jsx`: application routes and shared providers.
- `src/context/`: persisted reading-list state and signed-in session state.
- `src/components/`: navigation, reusable catalogue cards, and protected-route handling.
- `src/pages/`: catalogue, account forms, reading list, borrow request, and space booking screens.
- `src/admin/`: librarian-only operations pages for borrow-request management and booking review.
- `src/styles.css`: responsive layout and form styling.

Visitors may browse and save books locally. On sign-in, guest books are merged into the account reading list; later changes sync to the API. Signing in is required to submit a borrow request or space booking, and those submissions use the account's bearer token.

Users with the `LIBRARIAN` role see the Staff link and can manage request statuses or view bookings at `/admin`. The API independently enforces that role for staff data, so hiding the client routes is not the security boundary.
