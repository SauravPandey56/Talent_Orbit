# Job Portal Backend (Node + Express + MongoDB)

## Start (local)
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and set `MONGO_URI` + `JWT_SECRET`
4. `npm run dev`

For MongoDB Compass running on this computer, use `MONGO_URI=mongodb://127.0.0.1:27017/job_portal_saas`. For Atlas, copy its full `mongodb+srv://` URI from **Connect → Drivers** and keep the cluster hostname unchanged. If startup reports an SRV DNS lookup error, check the DNS records on the same computer with `nslookup -type=SRV _mongodb._tcp.<cluster-host>` and `nslookup -type=TXT <cluster-host>`. A DNS resolver refusal is a network setting issue; changing the URI to a made-up host or IP does not fix SRV discovery.

Admin login uses a 30-minute HttpOnly cookie and a separate `ADMIN_JWT_SECRET`; logout revokes the server-side session. Keep `ADMIN_COOKIE_SAME_SITE=strict` for same-site deployments. For a frontend hosted on a different site, set it to `none` only over HTTPS and keep `CLIENT_ORIGINS` restricted to trusted origins. `ADMIN_IP_ALLOWLIST` may contain comma-separated IPv4 addresses or CIDR ranges; leave it empty to allow any IP subject to admin authentication.

## API
- `GET /api/health`
- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/me`
- **Users**
  - `PUT /api/users/me`
  - `POST /api/users/me/resume` (candidate; form-data `resume`)
- **Jobs**
  - `GET /api/jobs` (search/filter/pagination)
  - `GET /api/jobs/:id`
  - `GET /api/jobs/mine` (recruiter)
  - `POST /api/jobs` (recruiter/admin)
  - `PUT /api/jobs/:id` (recruiter/admin)
  - `DELETE /api/jobs/:id` (recruiter/admin)
- **Applications**
  - `POST /api/applications/apply/:jobId` (candidate)
  - `GET /api/applications/me` (candidate)
  - `GET /api/applications/job/:jobId` (recruiter/admin)
  - `PUT /api/applications/:id/status` (recruiter/admin)
- **Admin**
  - `GET /api/admin/analytics`
  - `GET /api/admin/users?role=recruiter|candidate|admin`
  - `POST /api/admin/users/:id/block`
  - `POST /api/admin/users/:id/unblock`
  - `POST /api/admin/jobs/:id/remove` (deactivate)

