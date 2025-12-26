# TaskFlow

A modern, full-stack task management application built with React, TypeScript, and Supabase. Features real-time updates, user authentication, and a beautiful UI.

## 🚀 Features

- **User Authentication**: Secure signup and login with email/password
- **Task Management**: Create, read, update, and delete tasks
- **Real-time Updates**: Changes sync instantly across all devices
- **Task Organization**: Filter by status (To Do, In Progress, Done)
- **Priority Levels**: Mark tasks as Low, Medium, or High priority
- **Due Dates**: Set and track task deadlines
- **Responsive Design**: Beautiful UI that works on all devices
- **Type Safety**: Built with TypeScript for better developer experience
- **Comprehensive Testing**: Unit tests with Vitest and E2E tests with Playwright

## 🛠️ Tech Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router

**Backend:**
- Supabase (PostgreSQL database)
- Supabase Auth
- Row-level security policies

**Testing:**
- Vitest (unit tests)
- React Testing Library
- Playwright (E2E tests)

**CI/CD:**
- GitHub Actions
- GitHub Pages

## 📋 Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works great!)
- Git

## 🔧 Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/claude-experiment.git
cd claude-experiment
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

#### 3.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in your project details
4. Wait for the database to be set up (takes ~2 minutes)

#### 3.2 Create the Tasks Table

1. In your Supabase project dashboard, go to the **SQL Editor**
2. Run this SQL to create the tasks table:

```sql
-- Create tasks table
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own tasks"
  ON tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
  ON tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
  ON tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

#### 3.3 Enable Realtime (Optional but Recommended)

1. In Supabase dashboard, go to **Database** → **Replication**
2. Enable replication for the `tasks` table

#### 3.4 Configure Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure email templates if desired (optional)

#### 3.5 Get Your API Keys

1. Go to **Settings** → **API**
2. Copy your **Project URL** and **anon/public** key

### 4. Configure Environment Variables

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Edit `.env` and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:5173/claude-experiment](http://localhost:5173/claude-experiment) in your browser.

## 🧪 Testing

### Run Unit Tests

```bash
npm run test
```

### Run Unit Tests with UI

```bash
npm run test:ui
```

### Run E2E Tests

```bash
npm run test:e2e
```

### Run E2E Tests with UI

```bash
npm run test:e2e:ui
```

## 🚢 Deployment

### Deploy to GitHub Pages

#### 1. Enable GitHub Pages

1. Go to your repository **Settings** → **Pages**
2. Under "Build and deployment":
   - Source: **GitHub Actions**

#### 2. Add Secrets

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Add two repository secrets:
   - `VITE_SUPABASE_URL`: Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase anon key

#### 3. Deploy

The app will automatically deploy to GitHub Pages when you push to the `main` branch!

Your app will be available at: `https://YOUR_USERNAME.github.io/claude-experiment/`

## 📁 Project Structure

```
claude-experiment/
├── .github/
│   └── workflows/
│       ├── ci.yml          # CI workflow (tests on PRs)
│       └── deploy.yml      # Deploy to GitHub Pages
├── e2e/                    # Playwright E2E tests
│   ├── auth.spec.ts
│   └── navigation.spec.ts
├── src/
│   ├── components/         # React components
│   │   ├── __tests__/      # Component tests
│   │   ├── LoadingSpinner.tsx
│   │   ├── TaskCard.tsx
│   │   ├── TaskForm.tsx
│   │   └── TaskList.tsx
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── __tests__/      # Hook tests
│   │   ├── useAuth.ts
│   │   └── useTasks.ts
│   ├── lib/                # Libraries and utilities
│   │   └── supabase.ts     # Supabase client
│   ├── pages/              # Page components
│   │   ├── DashboardPage.tsx
│   │   ├── LoginPage.tsx
│   │   └── SignupPage.tsx
│   ├── test/               # Test setup
│   │   └── setup.ts
│   ├── App.tsx             # Main app component
│   ├── index.css           # Global styles
│   └── main.tsx            # Entry point
├── .env.example            # Example environment variables
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── playwright.config.ts    # Playwright configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
└── README.md               # This file
```

## 🔒 Security

- **Row-Level Security (RLS)**: Users can only access their own tasks
- **Authentication**: Secure email/password authentication via Supabase
- **Environment Variables**: Sensitive data stored in environment variables
- **HTTPS**: GitHub Pages serves content over HTTPS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`npm run test && npm run test:e2e`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run unit tests
- `npm run test:ui` - Run unit tests with UI
- `npm run test:e2e` - Run E2E tests
- `npm run test:e2e:ui` - Run E2E tests with UI
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## 🐛 Troubleshooting

### Supabase Connection Issues

- Verify your environment variables are correct
- Check that your Supabase project is running
- Ensure your API keys haven't been revoked

### Build Failures

- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check that all environment variables are set correctly
- Verify Node.js version (18+ required)

### Authentication Not Working

- Check Supabase Auth settings
- Verify email provider is enabled
- Check browser console for errors
- Ensure RLS policies are set up correctly

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- Powered by [Supabase](https://supabase.com)
- Styled with [Tailwind CSS](https://tailwindcss.com)
- Deployed on [GitHub Pages](https://pages.github.com)

---

Made with ❤️ using Claude Code Mobile
