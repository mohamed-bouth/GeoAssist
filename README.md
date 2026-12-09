# GeoAssist

## API endpoints

All API routes use the `/api` base path.

| Method | Endpoint | Authentication | Authorization | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | — | Register a new user |
| `POST` | `/api/auth/login` | Public | — | Log in and receive authentication tokens |
| `POST` | `/api/auth/refresh` | Bearer refresh token | — | Refresh an access token |
| `GET` | `/api/auth/logout` | Bearer access token | — | Revoke the current session |
| `GET` | `/api/profiles/me` | Bearer access token | — | Get the authenticated user's profile |
| `PATCH` | `/api/profiles/update/location` | Bearer access token | Technician | Update a technician's location |
| `GET` | `/api/secteurs` | Bearer access token | Client | List all secteurs; optionally filter with `?active=true` or `?active=false` |
| `GET` | `/api/sites` | Bearer access token | Client or technician | List accessible sites |
| `GET` | `/api/sites/:id` | Bearer access token | Client or technician | Get a site by ID |
| `POST` | `/api/sites` | Bearer access token | Client | Create a site |
| `PATCH` | `/api/sites/:id` | Bearer access token | — | Update a site |

## Latest API feature: Secteur management

GeoAssist now exposes a read endpoint for application sectors (`Secteurs`). Secteurs represent geographic polygons used by site management.

### List secteurs

```http
GET /api/secteurs
Authorization: Bearer <access-token>
```

This endpoint requires authentication and the `client` role. It accepts an optional `active` query parameter:

```http
GET /api/secteurs?active=true
GET /api/secteurs?active=false
```

- No `active` parameter: returns all secteurs.
- `active=true`: returns only active secteurs.
- `active=false`: returns only inactive secteurs.

Example success response:

```json
{
  "success": true,
  "data": [
    {
      "_id": "67abc123...",
      "code": "NORTH",
      "label": "Northern sector",
      "active": true,
      "area": {
        "type": "Polygon",
        "coordinates": [...]
      },
      "createdAt": "2026-12-09T16:37:14.835Z",
      "updatedAt": "2026-12-09T16:37:14.835Z"
    }
  ]
}
```

The `active` query parameter is strict: only `true` or `false` are accepted.

This README documents GeoAssist setup and backend features. MongoDB Compose configuration, application environment variables, and the MongoDB URI should be checked against the deployment files before using the example commands below.

## Prerequisites

- Docker Engine or Docker Desktop with the Compose plugin (`docker compose`)
- A terminal opened at the directory containing the project's Compose file
- A MongoDB image and Compose service definition in that file

Check Docker is available:

```sh
docker --version
docker compose version
```

## Environment variables

The names below are from the GeoAssist configuration discussed in the prior conversation. The real app may instead expect `MONGODB_URI`; check the application's config and use one consistent name. Avoid spaces around `=` in dotenv files.

```dotenv
# MongoDB connection used by the application
MONGO_URI=mongodb://geoassist_app:REPLACE_WITH_APP_PASSWORD@127.0.0.1:27017/GeoAssist?authSource=GeoAssist

# Used only to initialize or administer MongoDB; never use these in app requests
MONGO_ADMIN_USERNAME=REPLACE_WITH_ADMIN_USERNAME
MONGO_ADMIN_PASSWORD=REPLACE_WITH_STRONG_ADMIN_PASSWORD

# Restricted application account
MONGO_APPLICATION_USERNAME=geoassist_app
MONGO_APPLICATION_PASSWORD=REPLACE_WITH_STRONG_APP_PASSWORD

# GeoAssist server settings from the discussed example
PORT=3000
HOST=127.0.0.1
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
JWT_EXPIRES_IN=1d
REFRESH_TOKEN_EXPIRES_IN=7d
```

Put the real values in the env file actually referenced by Compose or the application. That path is not available to verify in this checkout. Keep real credentials out of version control; commit only a placeholder-only `.env.example` if the project uses one.

### What the MongoDB values mean

- `MONGO_ADMIN_USERNAME` and `MONGO_ADMIN_PASSWORD` are privileged bootstrap/admin credentials. The prior example describes this account as `root`. Reserve it for setup and administration.
- `MONGO_APPLICATION_USERNAME` and `MONGO_APPLICATION_PASSWORD` belong to the backend. Give this user only `readWrite` on `GeoAssist`.
- In the URI, `GeoAssist` is the database the app uses. `authSource=GeoAssist` means the application user was created in that database. If it was created in `admin` instead, set `authSource=admin`; it must match the database where the user was created.
- Do not leave placeholder values in a real environment. If a username or password contains URI-reserved characters, percent-encode them in the URI or construct the URI with a MongoDB driver that safely handles credentials.

## Docker hostname versus localhost

Use the Compose **service name** as the MongoDB hostname when the backend also runs in the same Compose network. The conversation used `mongodb` as an example service name, so the URI in that case would look like:

```dotenv
MONGO_URI=mongodb://geoassist_app:REPLACE_WITH_APP_PASSWORD@mongodb:27017/GeoAssist?authSource=GeoAssist
```

That hostname is valid only if the actual Compose service key is `mongodb`. Use the service key found under `services:` in the real Compose file.

Use `127.0.0.1` (or `localhost`) when the backend runs directly on your computer, and only if Compose publishes MongoDB's container port to the host. The previous example used host port `27017`; the actual port mapping could not be checked. A container should not use `localhost` to reach a different container: inside a container, `localhost` refers to that same container.

## Start, stop, and restart Compose

Run these commands from the directory containing the Compose file. They use Compose's default file discovery. If the project uses a non-default filename or location, pass it with `-f path/to/file`.

Start services in the background:

```sh
docker compose up -d
```

See service status and logs:

```sh
docker compose ps
docker compose logs -f
```

Stop and remove the Compose containers and network while retaining named volumes:

```sh
docker compose down
```

Restart services:

```sh
docker compose restart
```

To recreate containers after changing Compose configuration or environment values:

```sh
docker compose up -d --force-recreate
```

Do not use `docker compose down -v` for routine shutdown: `-v` removes named volumes and can delete the database data.

## Verify MongoDB

First inspect the actual service name (shown here as `<mongo-service>`):

```sh
docker compose ps
docker compose logs <mongo-service>
```

If the MongoDB image includes `mongosh`, check server readiness inside its container:

```sh
docker compose exec <mongo-service> mongosh \
  --username REPLACE_WITH_ADMIN_USERNAME \
  --password \
  --authenticationDatabase admin \
  --eval 'db.adminCommand({ ping: 1 })'
```

This command assumes the root account is stored in MongoDB's `admin` authentication database, as is typical for the official MongoDB image's root initialization variables. Check the actual Compose initialization settings; if they differ, adjust `--authenticationDatabase`. A successful ping returns `ok: 1`.

To check the application account, connect using its own credentials and the configured auth source. For example, from the host if port `27017` is published:

```sh
mongosh 'mongodb://geoassist_app:REPLACE_WITH_APP_PASSWORD@127.0.0.1:27017/GeoAssist?authSource=GeoAssist' \
  --eval 'db.runCommand({ connectionStatus: 1 })'
```

Replace the host, port, credentials, and `authSource` with the actual values. Avoid putting production passwords directly in shell history.

## Create or update the application user

Connect to MongoDB with the admin account. For a standard Compose setup using the official MongoDB image, this may be done with:

```sh
docker compose exec <mongo-service> mongosh \
  --username REPLACE_WITH_ADMIN_USERNAME \
  --password \
  --authenticationDatabase admin
```

In the Mongo shell, create the application user in `GeoAssist` with only `readWrite` on that database. `passwordPrompt()` asks for the password without embedding it in the command:

```javascript
use GeoAssist

db.createUser({
  user: "geoassist_app",
  pwd: passwordPrompt(),
  roles: [{ role: "readWrite", db: "GeoAssist" }]
})
```

If the account already exists, update its password and ensure its role is limited to the required database:

```javascript
use GeoAssist

db.updateUser("geoassist_app", {
  pwd: passwordPrompt(),
  roles: [{ role: "readWrite", db: "GeoAssist" }]
})
```

Because this creates the account in `GeoAssist`, set `authSource=GeoAssist` in the connection URI. If you intentionally create the user in `admin`, use `authSource=admin` while retaining the `readWrite` role on `GeoAssist`.

Updating a user's password does not necessarily change an already-initialized database volume's root credentials. For the official MongoDB image, initialization variables generally apply when the data directory is first initialized; changing those values later is not a substitute for changing the database user's password. Admin credential recovery or rotation should be performed against the existing database deliberately.

## MongoDB data volume

The actual Compose file was unavailable, so this README cannot name or confirm the MongoDB volume. Inspect its `volumes:` configuration before removing or renaming volumes. If Compose reports an error such as `service ... refers to undefined volume mongodb_data`, the service references that named volume but the top-level `volumes:` declaration is missing. Add the matching top-level declaration to the Compose file, for example:

```yaml
services:
  # Keep the existing MongoDB service configuration here.
  # Its data mount must reference mongodb_data, for example:
  #   volumes:
  #     - mongodb_data:/data/db

volumes:
  mongodb_data:
```

Use this exact volume name only if the MongoDB service already refers to `mongodb_data`. Otherwise, declare the name the service actually uses. This correction defines the named volume; it does not require deleting existing data.

## Security notes

- Keep `.env` and all real credentials out of Git. Check `.gitignore` and repository history before sharing a repository.
- Use a unique, long admin password and a separate application password. Never expose the root/admin credentials to the backend.
- Grant the application account only the roles and database it needs (`readWrite` on `GeoAssist` for the described setup).
- Do not publish MongoDB's port publicly unless there is a specific need. Prefer a private Compose network; if host access is needed for local development, bind to loopback where possible.
- Use a strong, random `JWT_SECRET`; do not reuse MongoDB credentials.
- Rotate credentials if they are exposed, and update the MongoDB user and the relevant environment configuration together.
- Back up MongoDB data before changing volume configuration or removing volumes.

## Project-specific values to confirm

Before treating these instructions as exact for the repository, inspect the project configuration and fill in the actual values:

1. Compose filename and directory.
2. MongoDB service key (the hostname containers must use).
3. Volume name and MongoDB data mount.
4. Published host port, if any.
5. Compose and application env-file paths.
6. Whether the backend expects `MONGO_URI` or `MONGODB_URI`.
7. MongoDB initialization method and the admin user's authentication database.
