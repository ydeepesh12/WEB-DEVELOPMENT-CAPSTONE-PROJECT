# GigHub – Freelance Marketplace (MERN Stack)

A full-stack freelance marketplace where clients post projects, freelancers submit proposals (one per project), and both track work from `open` -> `in_progress` -> `completed` with post-completion reviews and MongoDB aggregation reports.

## Tech Stack

- **Backend**: Express, Mongoose, dotenv, bcrypt, jsonwebtoken, cors
- **Frontend**: React, react-router-dom, Fetch API, Context API (Vite)
- **Database**: MongoDB (`User`, `Project`, `Proposal`, `Review` collections)

## Features

- **User Roles**: `client`, `freelancer`, `admin` with JWT authentication & role-based route protection
- **Project Posting**: Clients post projects with budget, required skills, category, and deadline
- **Freelancer Profiles & Proposals**: Freelancers manage their profile (title, bio, skills, hourly rate, portfolio) and submit **one proposal per project** (enforced via compound unique index + API check)
- **Project Status Flow**: Client accepts a proposal -> project moves `open` -> `in_progress` (other proposals auto-rejected) -> client marks `completed`
- **Reviews**: Clients leave ratings & comments after project completion
- **Aggregation Reports**:
  - Top-rated freelancers leaderboard (`$lookup`, `$avg`, `$sum`, `$sort`)
  - Freelancer monthly & total earnings report
  - Client spending summary & Admin platform overview

## Getting Started

1. **Install dependencies** (already installed if setup ran):
   ```bash
   npm run install:all
   ```
2. **Seed sample data** (requires MongoDB running on `127.0.0.1:27017`):
   ```bash
   npm run seed
   ```
3. **Run Backend & Frontend**:
   ```bash
   # Terminal 1
   npm run server

   # Terminal 2
   npm run client
   ```
   Frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5001`.

## Demo Accounts (Password: `password123`)

- **Client**: `client@gighub.dev`
- **Freelancer**: `freelancer@gighub.dev`
- **Admin**: `admin@gighub.dev`
