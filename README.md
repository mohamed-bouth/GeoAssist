# GeoAssist

GeoAssist is a location-based service for reporting and managing technical interventions.
The backend is an Express API backed by MongoDB.

## Contents

- [API](#api)
- [Setup](#setup)
- [Security](#security)

## API

All API routes use the `/api` prefix except `GET /`, which returns a welcome message.
Protected endpoints require an access token in the HTTP authorization header. The
refresh endpoint uses a refresh token instead.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Return the welcome message |
| `POST` | `/api/auth/register` | Public | Register an account |
| `POST` | `/api/auth/login` | Public | Log in and receive tokens |
| `POST` | `/api/auth/refresh` | Refresh token | Get a new access token |
| `GET` | `/api/auth/logout` | Access token | Revoke the current session |
| `GET` | `/api/profiles/me` | Authenticated | Get the current user's profile |
| `GET` | `/api/secteurs` | Client | List sectors |
| `POST` | `/api/secteurs/locate` | Client | Find the sector containing a point |
| `GET` | `/api/sites` | Client or technician | List sites |
| `GET` | `/api/sites/:id` | Client or technician | Get a site |
| `POST` | `/api/sites` | Client | Create a site |
| `PATCH` | `/api/sites/:id` | Authenticated; site owner | Update a site |
| `PATCH` | `/api/technicians/me/location` | Technician | Update technician location |
| `PATCH` | `/api/technicians/me/availability` | Technician | Set technician availability |
| `GET` | `/api/interventions` | Authenticated | List interventions |
| `GET` | `/api/interventions/nearby` | Technician | Find nearby pending interventions |
| `GET` | `/api/interventions/:id` | Authenticated | Get an intervention |
| `POST` | `/api/interventions` | Client | Report an intervention |
| `POST` | `/api/interventions/:id/notes` | Authenticated | Add an intervention note |
| `PATCH` | `/api/interventions/:id/claim` | Technician | Claim an intervention |
| `PATCH` | `/api/interventions/:id/status` | Technician | Advance an intervention's status |

### Request details

Send JSON request bodies with `Content-Type: application/json`.

- `GET /api/secteurs` accepts `?active=true` or `?active=false` to filter by sector state.
- `POST /api/secteurs/locate` accepts a GeoJSON point in a `location` property:

  ```json
  {
    "location": {
      "type": "Point",
      "coordinates": [-2.93, 35.17]
    }
  }
  ```

- `POST /api/sites` requires `name`, `address`, and a GeoJSON `location`. For example:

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

- `PATCH /api/technicians/me/location` accepts a GeoJSON point in a `location` property:

  ```json
  {
    "location": {
      "type": "Point",
      "coordinates": [-2.93, 35.17]
    }
  }
  ```

- `PATCH /api/technicians/me/availability` accepts a boolean `availability` property.
- `POST /api/interventions` requires `title`, `description`, and a `site` ID.
- `GET /api/interventions/nearby` reads a `radius` in kilometers from its JSON request
  body.
- `POST /api/interventions/:id/notes` accepts a `content` string.
- `PATCH /api/interventions/:id/status` currently requires no request body.

Successful requests generally return JSON with a `success` field and response data.
Registration, site creation, intervention creation, and note creation return `201`.
Logout returns `204` with no response body.

### List sectors

`GET /api/secteurs` is available to authenticated clients. It returns sectors, including
their codes, labels, active state, and geographic area. The optional `active` query
parameter accepts only `true` or `false`.

```http
GET /api/secteurs?active=true
```

### Locate a sector

`POST /api/secteurs/locate` is available to authenticated clients. It returns the
matching sector in `data`. If the point is outside every sector, it returns `404` with
`success: false` and the message `This location is outside all sectors!`.

## Setup

### Requirements

- Node.js and npm
- Docker Engine or Docker Desktop with the Compose plugin

### Configure environment

The Compose file is `compose.yml` at the repository root. It runs MongoDB as the
`mongodb` service, stores database files in the `mongodb_data` volume, and publishes
MongoDB at `127.0.0.1:27017`.

Create a root `.env` file for the values Compose interpolates:

```dotenv
MONGO_ADMIN_USERNAME=REPLACE_WITH_ADMIN_USERNAME
MONGO_ADMIN_PASSWORD=REPLACE_WITH_STRONG_ADMIN_PASSWORD
HOST=127.0.0.1
PORT=3000
```

Create `backend/.docker.env` for the backend and seeder. Start from
`backend/.env.example`; provide `MONGO_URI`, `PORT`, `HOST`, `JWT_SECRET`,
`JWT_EXPIRES_IN`, and `REFRESH_TOKEN_EXPIRES_IN`. The backend expects `MONGO_URI`.
When running in Compose, use `mongodb` as the MongoDB hostname; when running the backend
on the host, use `127.0.0.1`. The URI's `authSource` must match the database where the
MongoDB application user is created. Compose initializes the MongoDB root account, not
the application account.

Keep actual credentials in local environment files and never commit them.

### Run with Docker Compose

Run these commands from the repository root:

```sh
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

Stop the services while retaining the database volume:

```sh
docker compose down
```

Avoid `docker compose down -v` unless you intend to delete the MongoDB data volume.

### Run the backend locally

Start MongoDB with Compose, configure `backend/.env` with a host-accessible `MONGO_URI`,
then run:

```sh
cd backend
npm install
npm run dev
```

The server uses the configured `HOST` and `PORT`.

## Security

- Never commit `.env`, `.docker.env`, or real credentials.
- Use a unique, strong MongoDB root password and a separate least-privilege application
  database account.
- Keep MongoDB private; the Compose configuration binds its published port to loopback.
- Use a long, random `JWT_SECRET` and rotate credentials if they are exposed.
- Back up MongoDB data before changing or removing volumes.
