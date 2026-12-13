# GeoAssist

GeoAssist is a location-based technical service platform. Clients manage sites and
report maintenance interventions; technicians maintain their location and availability
and can find nearby work. The app is a React SPA backed by an Express API and MongoDB.

## Contents

- [Current features](#current-features)
- [Project structure](#project-structure)
- [Frontend](#frontend)
- [Backend API](#backend-api)
- [Run locally](#run-locally)
- [Docker deployment](#docker-deployment)
- [Nginx and HTTPS](#nginx-and-https)
- [GeoJSON and sectors](#geojson-and-sectors)
- [Security and limitations](#security-and-limitations)

## Current features

- Email/password registration and login, JWT-protected routes, refresh-token support,
  and role-based client and technician areas.
- Client site list, create, and edit pages. Site locations are selected with Leaflet;
  the selected point is checked against sector polygons before creation.
- Client intervention reporting, intervention details and notes, plus a map of the
  user's intervention locations.
- Technician profile details, location and availability controls, nearby intervention
  search, intervention claiming, status updates, and intervention notes.
- Shared statistics page for clients and technicians. The endpoint filters the result
  by the authenticated user's role and returns total interventions, locations,
  and counts grouped by status.
- Express/Mongoose endpoints for sectors, sites, technicians, interventions, profiles,
  and statistics.
- Docker Compose configuration for MongoDB, the API, frontend/Nginx, a sector seeder,
  and Certbot.

## Project structure

```text
backend/
  src/
    models/       Express routes, controllers, services, and Mongoose models
    middlewares/  Authentication, authorization, and error handling
    seed/         Sector data and seeder
    config/       Environment, MongoDB, and server setup
frontend/
  src/
    components/   Shared layout, guards, maps, and UI
    features/     Auth, intervention, profile, site, and statistics pages/services
    services/     Shared Axios client
  nginx/          Nginx configs for production and development examples
docs/              UML class and use-case diagrams
compose.yml        Local and server container orchestration
```

## Frontend

The frontend uses React 19, React Router, TanStack Query, Axios, Tailwind CSS, and
React Leaflet/Leaflet.

Current routes:

| Route | Role | Page |
| --- | --- | --- |
| `/login` | Public | Sign in |
| `/register` | Public | Create an account |
| `/sites` | Client | List owned sites and show their map |
| `/sites/new` | Client | Create a site and validate its point against a sector |
| `/sites/:id/edit` | Client | Edit a site |
| `/interventions/my` | Client or technician | List the user's interventions |
| `/interventions/new` | Client | Report a new intervention |
| `/interventions/nearby` | Technician | Find and claim nearby pending interventions |
| `/interventions/:id` | Client or technician | View intervention details, notes, and status actions |
| `/statistics` | Client or technician | View role-specific intervention totals, status counts, and map locations |
| `/profiles` | Client or technician | View profile details and manage technician location/availability |

`AuthProvider` restores the user and access token from `sessionStorage`. `AuthGuard`
requires a session, and `RoleGuard` checks the stored user's role. The shared Axios
client reads the stored token and attaches it as a Bearer token to API requests.
TanStack Query manages API request state and caching.

### Run the frontend locally

```sh
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`. For local Vite development, set
`VITE_BASE_URL=http://127.0.0.1:3000` and choose an available Vite `PORT` (for example
`5173`). Start the backend separately, then run:

```sh
npm run dev
```

Useful frontend commands:

```sh
npm run build
npm run lint
```

For production, Vite embeds `VITE_*` variables in the built JavaScript; setting them
only on the running Nginx container does not change an already-built frontend. The
production Nginx config proxies `/api/` to the backend, so the app can use the same
origin for API requests.

## Backend API

All API routes use the `/api` prefix. Protected routes require
`Authorization: Bearer <access-token>`. The API is implemented with Express and
Mongoose; request validation uses Zod.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register an account |
| `POST` | `/api/auth/login` | Public | Log in and receive user/token data |
| `POST` | `/api/auth/refresh` | Refresh token | Issue a new access token |
| `GET` | `/api/auth/logout` | Authenticated | Revoke the current session |
| `GET` | `/api/profiles/me` | Authenticated | Get the current user's profile |
| `GET` | `/api/secteurs` | Client | List sectors; optional `?active=true` or `false` |
| `POST` | `/api/secteurs/locate` | Client | Find the sector containing a GeoJSON point |
| `GET` | `/api/sites` | Client or technician | List sites (clients see their own sites) |
| `GET` | `/api/sites/:id` | Client or technician | Get a site |
| `POST` | `/api/sites` | Client | Create a site |
| `PATCH` | `/api/sites/:id` | Authenticated | Update a site |
| `PATCH` | `/api/technicians/me/location` | Technician | Set technician location |
| `PATCH` | `/api/technicians/me/availability` | Technician | Set availability |
| `GET` | `/api/interventions` | Authenticated | List interventions; clients receive their reports and technicians receive assigned work |
| `POST` | `/api/interventions/nearby` | Technician | Search nearby pending interventions; accepts `radius` in kilometers |
| `GET` | `/api/interventions/:id` | Authenticated | Get intervention details |
| `GET` | `/api/statistics` | Authenticated | Get role-specific totals, locations, and status counts |
| `POST` | `/api/interventions` | Client | Create an intervention |
| `POST` | `/api/interventions/:id/notes` | Authenticated | Add an intervention note |
| `PATCH` | `/api/interventions/:id/claim` | Technician | Claim an intervention |
| `PATCH` | `/api/interventions/:id/status` | Technician | Change intervention status |

The sector lookup request has this shape:

```json
{
  "location": {
    "type": "Point",
    "coordinates": [-2.93, 35.17]
  }
}
```

Coordinates are `[longitude, latitude]`. A matching sector is returned in `data`. A
point outside every sector returns HTTP 404 with `success: false`.

Site creation accepts `name`, `address`, and a GeoJSON `location`; the server derives
the sector and client from the point and authenticated session:

```json
{
  "name": "Main office",
  "address": "1 Example Street",
  "location": {
    "type": "Point",
    "coordinates": [-2.93, 35.17]
  }
}
```

## Intervention and statistics data

Interventions have the status values `pending`, `assigned`, `in_progress`, and
`completed`. Their history records lifecycle actions such as `created`, `claimed`,
`in_progress`, and `completed`, together with the acting user and timestamp.

The statistics endpoint returns a `data` array containing one result object:

```json
{
  "success": true,
  "data": [
    {
      "total": [{ "count": 3 }],
      "locations": [
        {
          "_id": "...",
          "location": {
            "type": "Point",
            "coordinates": [-2.9508828, 35.1758861]
          }
        }
      ],
      "byStatus": [
        { "total": 2, "status": "completed" },
        { "total": 1, "status": "pending" }
      ]
    }
  ]
}
```

For clients, statistics are scoped to interventions reported by the authenticated
client. For technicians, they are scoped to interventions assigned to the authenticated
technician. Both roles use the same response structure and Leaflet map view.

See the route, controller, service, and validation modules under `backend/src/models`
for the current request behavior.

## Run locally

### Requirements

- Node.js and npm
- Docker Engine or Docker Desktop with the Compose plugin (for MongoDB)

### Configure the environment

Create a root `.env` for Compose interpolation:

```dotenv
MONGO_ADMIN_USERNAME=replace_with_admin_username
MONGO_ADMIN_PASSWORD=replace_with_strong_password
DOMAIN_NAME=example.com
CERTBOT_EMAIL=admin@example.com
```

Create `backend/.docker.env` from `backend/.docker.env.example`. Use
`mongodb` as the MongoDB hostname when the API runs in Compose; use `127.0.0.1` for a
host-run API. The MongoDB application account referenced by `MONGO_URI` must already
exist. When the API runs inside Docker, set `HOST=0.0.0.0` so the frontend container
can connect to it; for host-only local development, `HOST=127.0.0.1` is suitable.

For Compose, also create `frontend/.docker.env` from
`frontend/.docker.env.example` and create `frontend/.certbot.env` (it may be empty;
Compose requires the file, while the domain and email used in the Certbot command
come from the root `.env`). These files are local configuration and should not be
committed.

To run MongoDB with Compose and the API on the host:

```sh
docker compose up -d mongodb
cd backend
npm install
npm run dev
```

In another terminal, configure `frontend/.env` and run the frontend commands above.
The backend listens on the configured `HOST` and `PORT`.

## Docker deployment

Compose defines:

- `mongodb`: MongoDB 7 with data persisted in the `mongodb_data` volume and its port
  bound to loopback.
- `backend`: Express API on the internal Compose network; host port 3000 is bound to
  loopback.
- `frontend`: Nginx serving the built React app on host ports 80 and 443.
- `seeder`: one-shot script that imports sector polygons from the provided GeoJSON
  file. It does not seed users, sites, or interventions.
- `certbot`: one-shot certificate issuance command using a shared webroot.

Build and start:

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

Stop containers without deleting MongoDB data:

```sh
docker compose down
```

Avoid `docker compose down -v` unless you intend to delete the database and certificate
volumes.

Compose reads its `${...}` substitutions from the shell environment or the root
`.env` file. Service `env_file` entries supply variables inside a container; they do
not provide Compose-file interpolation values.

## Nginx and HTTPS

The production image is built in two stages: Vite compiles the React app, then the
Nginx image serves the generated `dist` files. The active config is
`frontend/nginx/default.conf`. Before deployment, update its `server_name` and
certificate paths to match `DOMAIN_NAME` in the root `.env`; the checked-in active
config currently contains a specific project domain.

It configures:

- Port 80 to serve `/.well-known/acme-challenge/` from `/var/www/certbot`, and redirect
  other requests to HTTPS.
- Port 443 to serve the SPA. `try_files ... /index.html` lets React Router handle
  client-side routes such as `/sites/new`.
- `/api/` to proxy requests to `http://backend:3000` over the private Compose network.
- TLS certificate paths under `/etc/letsencrypt/live/<domain>/`. The certificate
  directory is shared with the Certbot container through the `certbot_conf` volume.

`frontend/nginx/default.example.conf` is a template; it is not the active config.
`frontend/nginx/default.dev.example.conf` is an HTTP-only example for local proxying.

### Certbot behavior and important first-run caveat

The `certbot` service runs Certbot's `certonly --webroot` command. It writes the HTTP
challenge under `/var/www/certbot` and stores certificates in `/etc/letsencrypt`;
both directories are shared with Nginx using Docker volumes. Set `DOMAIN_NAME` and
`CERTBOT_EMAIL` in the root `.env`, because Compose expands these values in
`compose.yml` before the container starts.

Certificate renewal is **not scheduled** by this Compose file. To renew when a
certificate is due, run `docker compose run --rm certbot renew`, then reload Nginx so
it reads the renewed certificate:

```sh
docker compose exec frontend nginx -s reload
```

Schedule those steps with the host's task scheduler or another deployment mechanism.

**A fresh deployment needs an HTTP-only bootstrap step.** The active production Nginx
config references certificate files at startup, but those files do not exist before
the first Certbot issuance. Consequently, the current config cannot reliably serve
the HTTP challenge on a clean certificate volume. First run a temporary HTTP-only
Nginx configuration that serves the shared ACME webroot, obtain the initial
certificate, then restore the TLS config and restart the frontend. Alternatively,
pre-populate the shared certificate volume before starting the production config.
The current Compose file does not automate this bootstrap or renewal/reload cycle.

## GeoJSON and sectors

Site, technician, and intervention points use GeoJSON `Point` objects:

```json
{
  "type": "Point",
  "coordinates": [-2.93, 35.17]
}
```

Coordinates must be in `[longitude, latitude]` order. Sector boundaries are GeoJSON
polygons. Mongoose `2dsphere` indexes are defined for sector areas, site locations,
and intervention locations. The sector lookup uses MongoDB `$geoIntersects` to find
the polygon containing a submitted point.

## Security and limitations

- Keep `.env`, `.docker.env`, and other local credential files private; never commit
  real secrets.
- Use a strong MongoDB root password and a separate least-privilege application
  database account.
- MongoDB and the backend host ports are bound to loopback by Compose; expose the app
  through the frontend Nginx service.
- Set a unique, long `JWT_SECRET`. Do not reuse example values in a deployment.
- Back up MongoDB data before removing volumes or changing database configuration.
- The frontend lint command should be run before releases. The backend `npm test`
  command remains a placeholder until an automated test suite is added. Statistics and
  nearby-intervention behavior should be covered by integration tests before release.
