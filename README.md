# Task Board Application

A minimal, full-stack Task Board application built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Tech Stack

| Layer        | Technology                        |
|-------------|-----------------------------------|
| Framework   | Next.js 15 (App Router)          |
| Language    | TypeScript                        |
| Database    | PostgreSQL (Neon)                 |
| ORM         | Prisma 5                          |
| Styling     | Tailwind CSS 4                    |
| Auth        | JWT (jose) + bcrypt              |
| Deployment  | Vercel                            |

## Database Schema

```
┌─────────────────┐       ┌─────────────────┐
│      User       │       │      Task       │
├─────────────────┤       ├─────────────────┤
│ id       (PK)   │──────<│ id       (PK)   │
│ email    (UQ)   │       │ title           │
│ name            │       │ status          │
│ password (hash) │       │ userId   (FK)   │
│ createdAt       │       │ createdAt       │
└─────────────────┘       │ updatedAt       │
                          └─────────────────┘

Relationship: User (1) ──> (N) Task
Status enum: TODO | IN_PROGRESS | DONE
```

## Authentication Flow

1. **Signup** (`POST /api/auth/signup`):
   - Validates email, name, and password (min 6 chars)
   - Checks for duplicate email
   - Hashes password using bcrypt (10 salt rounds)
   - Creates user in database
   - Signs JWT token and sets it as an httpOnly cookie

2. **Login** (`POST /api/auth/login`):
   - Validates email and password
   - Looks up user by email
   - Compares password against stored bcrypt hash
   - Signs JWT token and sets it as an httpOnly cookie

3. **Route Protection**:
   - Next.js middleware checks JWT cookie on every request
   - Protected routes (`/dashboard`) redirect to `/login` if no valid token
   - Auth pages (`/login`, `/signup`) redirect to `/dashboard` if already authenticated

4. **Logout** (`POST /api/auth/logout`):
   - Clears the JWT cookie

## API Routes

| Method | Endpoint              | Description                     | Auth Required |
|--------|----------------------|----------------------------------|---------------|
| POST   | `/api/auth/signup`   | Register a new user             | No            |
| POST   | `/api/auth/login`    | Log in an existing user         | No            |
| POST   | `/api/auth/logout`   | Log out the current user        | No            |
| GET    | `/api/auth/me`       | Get current user info           | Yes           |
| GET    | `/api/tasks`         | Get all tasks for current user  | Yes           |
| POST   | `/api/tasks`         | Create a new task               | Yes           |
| PATCH  | `/api/tasks/:id`     | Update task status              | Yes           |

## Steps to Run Locally

### Prerequisites
- Node.js 18+ installed
- npm

### Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd DigitallyNext
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root:
   ```env
   DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
   JWT_SECRET="your-secret-key-here"
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Deployment (Vercel)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Task Board application"
git remote add origin <your-github-repo-url>
git push -u origin main
```

### Step 2: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"**
3. Import your GitHub repository
4. In the **Environment Variables** section, add:
   - `DATABASE_URL` = your Neon PostgreSQL connection string
   - `JWT_SECRET` = your JWT secret key
5. Click **Deploy**

Vercel will automatically run the `vercel-build` script which handles Prisma generation, DB push, and the Next.js build.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   ├── me/route.ts
│   │   │   └── signup/route.ts
│   │   └── tasks/
│   │       ├── [id]/route.ts
│   │       └── route.ts
│   ├── dashboard/page.tsx
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── auth.ts
│   └── db.ts
└── middleware.ts
prisma/
└── schema.prisma
```
