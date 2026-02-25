## Lunch Buddies App

A lunch ordering web application where an admin publishes a daily menu (pantry) with dish quantities, and users browse, add to cart, and submit orders in real time.

### Tech Stack

- [Next.js 14](https://nextjs.org/) — App Router, server components, API routes
- [TypeScript](https://www.typescriptlang.org/) — Type-safe JavaScript
- [Prisma ORM 6](https://www.prisma.io/) — Database toolkit for MongoDB
- [MongoDB](https://www.mongodb.com/) — NoSQL document database
- [NextAuth.js 4](https://next-auth.js.org/) — Authentication
- [Socket.IO](https://socket.io/) — Real-time communication
- [Shadcn/ui](https://ui.shadcn.com/) — UI component library (Radix UI + Tailwind)
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS

### Architecture Notes

#### Custom Server & Real-Time Updates

The app uses a custom Node.js HTTP server (`server.ts`) that wraps Next.js to enable Socket.IO. This allows real-time dish availability updates across all connected clients:

1. A user submits an order successfully
2. The client fetches the latest menu data and emits a `fetch_menu_today` socket event
3. The server broadcasts `receive_menu_today` to all clients
4. Every client updates their displayed dish availability in real time

#### Ordering Flow & Concurrency

Order creation (`actions/order.actions.ts`) uses a Prisma interactive transaction with **throw-based error handling** (not return-based) so the transaction rolls back on any failure:

1. **Cutoff time check** — rejects orders past the configured cutoff
2. **Duplicate order check** — `checkIfUserOrdered` serves as a fast pre-check that prevents a user from submitting orders more than once per day. Since the `Order` model represents individual line items (one per dish), a `@@unique([userId, menuId, orderDate])` compound index provides a database-level safety net preventing duplicate line items for the same dish per user per day
3. **Atomic stock decrement** — for each menu item, `updateMany` with a `remainingQuantity >= orderQuantity` condition atomically decrements stock. If insufficient, the throw rolls back all prior decrements in the transaction. This is the critical guard against overselling under concurrent requests
4. **Order insertion** — creates order records with calculated prices, discounts, and the `orderDate` field

#### `remainingQuantity` on Menu

The `remainingQuantity` field on the `Menu` model is a **concurrency control mechanism** — it prevents overselling when multiple users submit orders simultaneously. It is **not** used for display; the UI derives availability from the actual sum of order quantities via `getMenuToday()`.

Every write path that affects orders keeps `remainingQuantity` in sync:

| Operation                                    | Effect on `remainingQuantity`                          |
| -------------------------------------------- | ------------------------------------------------------ |
| Menu creation (admin publishes pantry)       | Initialized to same value as `quantity`                |
| Order creation (user submits)                | Atomically decremented within a transaction            |
| Order deletion (user removes order)          | Incremented back within a transaction                  |
| Admin increases dish quantity                | Incremented by the delta (new quantity - old quantity) |
| Clear pantry (admin deletes menu for a date) | Menu documents cascade-deleted, no orphaned state      |

#### Admin Pantry Management

- Admin publishes a daily pantry with dishes and their quantities
- Once published, dish quantities can only be **incremented** (not decremented) to avoid conflicts with existing orders
- Clearing a pantry cascade-deletes all associated orders

#### Order Deletion

Order removal (`removeOrder`) is wrapped in a Prisma transaction. It handles discount reassignment (if the deleted order had a discount, it transfers to another order of the same dish type), deletes the order, and restores `remainingQuantity` — all atomically.

### Commands

```bash
# install dependencies
npm install

# run the server
npm run dev

# build codebase
npm run build

# start app prod mode
npm run start

# generate prisma client
npx prisma generate

# seed the database
npx prisma db seed

# push schema updates to database and also generates prisma client (npx prisma generate)
npx prisma db push

# view database locally or use gui like mongodb compass
npx prisma studio

# format schema file
npx prisma format
```
