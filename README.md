# TaskFlow - Team Task Management App

A full-stack team task management application built with Next.js, SQLite, and TypeScript. TaskFlow helps teams organize daily tasks with priority-based organization, team collaboration, and Excel export capabilities.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation & Setup

1. **Clone and install dependencies:**
\`\`\`bash
git clone <your-repo-url>
cd taskflow-app
npm install
\`\`\`

2. **Start the development server:**
\`\`\`bash
npm run dev
\`\`\`

3. **Open your browser:**
Navigate to `http://localhost:3000`

4. **Create your first account:**
- Click "Sign Up" 
- Enter your email and password
- Create a new team or join an existing one
- Start managing tasks!

## 🗄️ Database Setup

TaskFlow uses SQLite and automatically creates the database on first run. The database file will be created at `./data/tasks.db`.

### Add Demo Data (Optional)

To populate the app with sample data for testing:

1. The demo data script is already included in the project
2. Demo users (password: `password123`):
   - john@example.com (Engineering Team)
   - jane@example.com (Engineering Team) 
   - mike@example.com (Marketing Team)
   - sarah@example.com (Design Team)

## 📋 Features

- **Team-based task management** - Organize tasks by team
- **Priority system** - Red (urgent), Amber (important), Green (normal)
- **User assignment** - Assign tasks to specific team members
- **Status tracking** - Not Started, In Progress, Done
- **Date-based organization** - View tasks by specific dates
- **Carry-forward logic** - Incomplete tasks automatically move to next day
- **Excel export** - Export task reports to Excel files
- **Responsive design** - Works on desktop and mobile

## 🔧 Troubleshooting

### Database Issues
- **Error: "Cannot create database directory"**
  - Ensure the app has write permissions in the project directory
  - The app will create a `./data/` folder automatically

### Authentication Issues  
- **Sessions not persisting**
  - Clear browser cookies and try again
  - Check browser console for errors

### API Issues
- **500 Internal Server Error**
  - Check the terminal/console for detailed error logs
  - Ensure database is properly initialized

### Development Issues
- **Module not found errors**
  - Run `npm install` to ensure all dependencies are installed
  - Delete `node_modules` and `package-lock.json`, then run `npm install`

## 🏗️ Project Structure

\`\`\`
taskflow-app/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Main dashboard
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── auth/              # Auth-related components
│   ├── dashboard/         # Dashboard components
│   └── ui/                # Reusable UI components
├── lib/                   # Utility libraries
│   ├── database.ts        # Database manager
│   └── auth.ts            # Authentication utilities
├── scripts/               # Database scripts
└── data/                  # SQLite database (auto-created)
\`\`\`

## 🔐 Security Notes

- Passwords are hashed using bcrypt with 12 rounds
- Sessions are stored in memory (consider Redis for production)
- CSRF protection via SameSite cookies
- SQL injection protection via prepared statements

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically

### Other Platforms
- Ensure the platform supports file system writes for SQLite
- Set `NODE_ENV=production` environment variable

## 📝 API Endpoints

- `POST /api/auth/signin` - User sign in
- `POST /api/auth/signup` - User registration  
- `GET /api/auth/me` - Get current user
- `POST /api/auth/signout` - Sign out
- `GET /api/tasks` - Get tasks (with filters)
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/[id]/status` - Update task status
- `POST /api/tasks/carry-forward` - Carry forward incomplete tasks
- `GET /api/export/excel` - Export tasks to Excel

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

*Built with [v0.app](https://v0.app) - Continue building at [https://v0.app/chat/projects/ZnqRyHIvHx7](https://v0.app/chat/projects/ZnqRyHIvHx7)*
