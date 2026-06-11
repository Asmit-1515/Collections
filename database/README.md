# SBFC Digital Collections — Database & API Setup

## 1. Install PostgreSQL

Download and install PostgreSQL from: https://www.postgresql.org/download/windows/

During installation:
- Default port: **5432** (keep it)
- Set a password for the `postgres` user — **update `.env.local`** with that password

## 2. Create the Database

Open **pgAdmin** or **psql** terminal and run:

```sql
CREATE DATABASE sbfc_collections;
```

Or from the command line:
```bash
psql -U postgres -c "CREATE DATABASE sbfc_collections;"
```

## 3. Run the Schema

```bash
psql -U postgres -d sbfc_collections -f database/schema.sql
```

## 4. Run the Seed Data

```bash
psql -U postgres -d sbfc_collections -f database/seed.sql
```

## 5. Update Environment Variables

Edit `.env.local` with your PostgreSQL credentials:

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=sbfc_collections
PGUSER=postgres
PGPASSWORD=your_actual_password
```

## 6. Restart the Dev Server

```bash
npm run dev
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Dashboard stats & KPIs |
| GET | `/api/cases` | List cases (filters: `status`, `bucket`, `risk`, `search`, `page`, `limit`) |
| POST | `/api/cases` | Create a new case |
| GET | `/api/cases/:id` | Get case details + comms history |
| PATCH | `/api/cases/:id` | Update case status/assignment |
| GET | `/api/communication-logs` | List logs (filters: `channel`, `status`, `search`, `case_id`) |
| POST | `/api/communication-logs` | Log a new outbound message |
| GET | `/api/channel-config` | Get all channel configurations |
| PATCH | `/api/channel-config` | Update a channel config |
| GET | `/api/users` | List users (filters: `role`, `status`, `search`) |
| POST | `/api/users` | Create a new user |
| GET | `/api/strategies` | List strategies with steps (filters: `status`, `bucket`) |
| POST | `/api/strategies` | Create a new strategy with steps |
| GET | `/api/approvals` | List approvals (filter: `status`) |
| PATCH | `/api/approvals` | Approve or reject a request |
| GET | `/api/masters` | Get all master data (states, products, buckets, agencies, templates, rules) |

---

## Database Tables

| Table | Purpose |
|-------|---------|
| `states` | State master |
| `products` | Loan product master |
| `buckets` | DPD bucket master |
| `agencies` | Collection agency master |
| `communication_templates` | Message templates per channel |
| `allocation_rules` | Case assignment rules |
| `users` | Platform users |
| `collection_cases` | All loan delinquency cases |
| `communication_logs` | Log of every outbound communication |
| `strategies` | Collection strategy definitions |
| `strategy_steps` | Individual steps of each strategy |
| `approval_requests` | Pending/approved/rejected approvals |
| `channel_configurations` | API config for SMS, WhatsApp, etc. |
| `dashboard_stats_cache` | Pre-aggregated dashboard KPIs |
