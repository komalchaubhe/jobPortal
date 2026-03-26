# Job Portal MVP

A modern job portal built with Next.js 14, Tailwind CSS, ShadCN UI, and TanStack Table to display and manage scraped LinkedIn job data.

## Features

- 🏠 **Landing Page** - Hero section with search functionality
- 📋 **Jobs Listing** - Table and Card view toggle with sorting and pagination
- 🔍 **Advanced Search** - Search by skills, location, and keywords
- 📊 **Admin Dashboard** - Manage jobs, view statistics, and export data
- 📥 **Excel Export** - Download all jobs as Excel file
- 🎨 **Modern UI** - Clean, professional design with smooth animations
- 📱 **Responsive** - Works seamlessly on mobile, tablet, and desktop

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, ShadCN UI
- **Table**: TanStack Table v8
- **Animations**: Framer Motion
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL
- **Export**: ExcelJS

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

Create a PostgreSQL database and run the schema:

```bash
# Connect to your PostgreSQL database
psql -U your_username -d your_database

# Run the schema file
\i database/schema.sql
```

Or manually create the table using the SQL in `database/schema.sql`.

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/jobportal
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
job-portal-website/
├── app/
│   ├── api/jobs/          # API routes
│   ├── jobs/              # Jobs listing page
│   ├── job/[id]/          # Job detail page
│   ├── admin/             # Admin dashboard
│   └── page.tsx           # Landing page
├── components/
│   ├── ui/                # ShadCN UI components
│   ├── jobs/              # Job-related components
│   ├── landing/           # Landing page components
│   └── admin/             # Admin components
├── lib/
│   ├── db.ts              # Database connection
│   ├── excel-export.ts    # Excel export functionality
│   └── utils.ts           # Utility functions
├── types/
│   └── job.ts             # TypeScript types
└── database/
    └── schema.sql         # Database schema
```

## API Endpoints

- `GET /api/jobs` - List jobs with filters (search, location, skills, pagination)
- `GET /api/jobs/:id` - Get single job by ID
- `DELETE /api/jobs/:id` - Delete a job
- `GET /api/jobs/export` - Export all jobs as Excel file

## Pages

- `/` - Landing page with hero and search
- `/jobs` - Jobs listing with table/card view toggle
- `/job/[id]` - Job detail page
- `/admin` - Admin dashboard

## Data Model

```typescript
interface Job {
  id: number
  company: string
  job_title: string
  location: string
  experience: string
  skills: string[] | string
  responsibility: string
  source_url: string
  created_at: string | Date
}
```

## Color Theme

- Primary: #2563EB (Blue)
- Secondary: #9333EA (Purple)
- Accent: #22C55E (Green)
- Background: #F8FAFC
- Text: #0F172A

## Building for Production

```bash
npm run build
npm start
```

## Notes

- The app expects job data to be populated from your Chrome extension backend
- Admin route has no authentication (as per requirements)
- Skills can be stored as PostgreSQL array or comma-separated string
- All API routes include proper error handling

## License

MIT

