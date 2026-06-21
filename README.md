# StudentHub+

StudentHub+ is a full-stack Next.js platform for student planning, coursework management, well-being tracking, and role-based collaboration.

## Features

- Authentication with role-aware protected pages
- Semesters, subjects, materials, reminders, and tasks
- Student, lecturer, counselor, and admin workflows
- Journaling, coping strategies, feedback, and support sessions
- AI study support powered by an OpenAI API key
- MongoDB persistence with Mongoose

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- NextAuth
- MongoDB / Mongoose

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file from the example:

```bash
cp .env.example .env.local
```

Fill in the required values in `.env.local`:

```env
MONGODB_URI=
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=
OPENAI_API_KEY=
APP_URL=http://localhost:3000
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts

- `npm run dev` starts the development server
- `npm run build` creates a production build
- `npm run start` starts the production server
- `npm run lint` runs the Next.js lint command
