# Dispatch — delivery dispatch & route-planning dashboard

A full-stack demo of a last-mile dispatch console: see orders and drivers on a live map, assign orders to drivers, and optimize a driver's multi-stop route.

**Live app:** _add Vercel URL_ · **API:** _add Render URL_ · **Walkthrough:** _add Loom link_

![Optimized route](docs/optimize.png)

## Features

- **Live map** (Leaflet + OpenStreetMap) showing drivers, pickups and dropoffs around Nashville, TN
- **Order lifecycle**: `pending → assigned → delivered`, with color-coded status badges
- **Assign flow**: pick an order, and drivers are ranked by distance to the pickup. Assigning draws the driver → pickup → dropoff line
- **Route optimization**: reorders a driver's stops with a nearest-neighbor heuristic. Pickup-before-dropoff constraints are enforced. The map shows the original route (dashed) next to the optimized one (numbered) and reports the distance before and after
- **Stats row**: open orders, available drivers, average delivery distance
- Responsive layout. Use **Reset demo** to restore the seed data

## How the routing works

`server/src/routing.ts` uses a greedy nearest-neighbor heuristic. From the current position it computes the [Haversine](https://en.wikipedia.org/wiki/Haversine_formula) distance to every remaining stop, moves to the closest *eligible* one, and repeats until no stops are left. A stop is eligible only when every stop it depends on has been visited, so a package is never dropped off before it is picked up. It runs in O(n²), which is plenty fast at the scale of one driver's route.

## Tech stack

| Layer    | Choice |
|----------|--------|
| Frontend | React 19 + TypeScript (Vite), Redux Toolkit, react-leaflet |
| Backend  | Node + Express + TypeScript, REST API, in-memory store |
| Tests    | Jest + ts-jest (routing unit tests), Supertest (API) |
| Deploy   | Vercel (client) + Render (server) |

## API

| Method | Path | Body | Description |
|--------|------|------|-------------|
| GET  | `/api/orders` | | List orders |
| GET  | `/api/drivers` | | List drivers |
| POST | `/api/assign` | `{ orderId, driverId }` | Assign a pending order, which marks the driver busy |
| POST | `/api/deliver` | `{ orderId }` | Mark an order delivered and move the driver to the dropoff |
| POST | `/api/route/optimize` | `{ driverId, stops? }` | Reorder stops by nearest neighbor. If `stops` is omitted, the driver's active orders are used |
| POST | `/api/reset` | | Restore the seed data |

## Run locally

```bash
cd server && npm install && npm run dev      # API on http://localhost:4000
cd client && npm install && npm run dev      # app on http://localhost:5173
cd server && npm test                        # unit + API tests
```

The client reads `VITE_API_URL` (see `client/.env.example`) and defaults to `http://localhost:4000`.

## Deploy

- **Backend → Render**: New → Blueprint, then point it at this repo (it uses `render.yaml`). You can also create a Web Service by hand with root `server`, build `npm install --include=dev && npm run build`, and start `node dist/index.js`.
- **Frontend → Vercel**: import the repo, set the root directory to `client`, and add `VITE_API_URL=<your Render URL>`.

Note: the Render free tier sleeps when idle, so the first request can take about 30 s.

## Ideas for next steps

WebSockets for live driver movement · ETA prediction · 2-opt refinement on top of nearest neighbor · persistence with MongoDB
