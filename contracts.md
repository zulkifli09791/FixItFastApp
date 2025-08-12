# FixitFast API Contracts (v0.1)

Scope (MVP backend to replace current frontend mocks):
- Jobs: create, list with filters, get by id
- Applications: apply to a job (simple record)
- Saved jobs: toggle save (stateless w.r.t. auth: requires user_id param)
- Notifications: list, create
- Messages (mock in-app chat): list by thread_id, post message

Base URL
- All routes are prefixed with /api

Shared Types
- Timestamp: ISO8601 string (UTC)
- ID: UUIDv4 string generated server-side unless provided

Models
- Job
  {
    id: string,
    title: string,
    category: string,
    budget: number,
    urgency: "Rendah" | "Sedang" | "Tinggi",
    distance_km: number,
    rating: number,
    poster: { name: string, avatar?: string },
    provider?: { name?: string, phone?: string, avatar?: string },
    location?: string,
    created_at: Timestamp
  }

- Notification
  { id: string, title: string, body?: string, type?: string, meta?: object, time: Timestamp }

- Message
  { id: string, thread_id: string, from_user: string, text: string, time: Timestamp }

- Application
  { id: string, job_id: string, applicant_name: string, phone?: string, created_at: Timestamp }

Endpoints
- Health
  GET /api/ -> { message: "Hello World" }

- Jobs
  POST /api/jobs
    body: { title, category, budget, urgency?, location?, whatsapp? (mapped to provider.phone), poster? }
    resp: Job

  GET /api/jobs
    query: q?, category?, urgency?, min_rating? (number), max_distance? (number), limit? (int, default 50), offset? (int)
    resp: Job[]

  GET /api/jobs/{id}
    resp: Job

- Applications
  POST /api/jobs/{id}/apply
    body: { applicant_name: string, phone?: string }
    resp: Application

- Saved Jobs
  POST /api/jobs/{id}/save
    body: { user_id: string }
    resp: { saved: boolean }

- Notifications
  GET /api/notifications -> Notification[]
  POST /api/notifications -> Notification

- Messages
  GET /api/messages/{thread_id} -> Message[]
  POST /api/messages/{thread_id} body: { from_user: string, text: string } -> Message

Frontend → Backend mapping (what is mocked now in mock.js)
- Jobs: Mock.getJobs, addJob -> will use GET /api/jobs, POST /api/jobs
- Saved jobs: Mock.toggleSave -> will use POST /api/jobs/:id/save
- Applied: Mock.applyToJob -> will use POST /api/jobs/:id/apply
- Notifications: Mock.getNotifs, pushNotif -> will use GET/POST /api/notifications
- Messages: Mock.getMessages, sendMessage(threadId, msg) -> will use GET/POST /api/messages/:thread_id

Backend Implementation Plan
1) Add pydantic models and motor collections; seed 3 demo jobs on startup when empty
2) Implement endpoints above with validation and simple query filters
3) Ensure all routes under /api and CORS enabled
4) Testing (backend first):
   - GET /api (health)
   - GET /api/jobs (should return seeds)
   - POST /api/jobs (create)
   - GET /api/jobs?q=AC&min_rating=4&max_distance=10
   - POST /api/jobs/{id}/apply
   - POST /api/jobs/{id}/save with user_id
   - GET/POST /api/notifications
   - GET/POST /api/messages/{thread_id}

Frontend Integration Plan
- Create api client using REACT_APP_BACKEND_URL and prefix /api as base
- Replace mock.js calls with API calls (keep UI/UX the same). Remove seed/localStorage usage.
- Phase 1 integrate Jobs + Notifications; Phase 2 integrate Chat + Save/Apply

Notes
- No auth yet; user_id for save is a client-provided string (later to be replaced with real auth)
- Distance/rating are numeric fields on Job; in real-world distance will come from geo queries