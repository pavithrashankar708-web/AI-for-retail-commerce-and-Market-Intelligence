# Online Store Full-Stack App

A basic e-commerce application with product catalog, cart, checkout, user authentication, and order tracking.

## Backend

1. Open `p1/backend`
2. Create `.env` from `.env.example`
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```
5. Default API base: `http://localhost:4000/api`

## Frontend

1. Open `p1/frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend:
   ```bash
   npm start
   ```
4. Open `http://localhost:5173`

## Notes

- Admin seed user is created automatically on first backend startup.
- Default admin credentials are taken from `.env` or:
  - Email: `admin@store.local`
  - Password: `Admin@123`
- The backend is configured for MongoDB by default.
