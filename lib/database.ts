import Database from "better-sqlite3"
import { join } from "path"
import { mkdirSync, existsSync } from "fs"

// Database types
export interface Team {
  id: number
  name: string
  created_at: string
  updated_at: string
}

export interface User {
  id: number
  email: string
  password_hash: string
  team_id: number
  created_at: string
  updated_at: string
}

export interface Task {
  id: number
  name: string
  description?: string
  priority: "Red" | "Amber" | "Green"
  status: "Not Started" | "In Progress" | "Done"
  due_date: string
  team_id: number
  created_by: number
  created_at: string
  updated_at: string
}

export interface TaskAssignee {
  id: number
  task_id: number
  user_id: number
  assigned_at: string
}

export interface StatusHistory {
  id: number
  task_id: number
  old_status?: string
  new_status: string
  changed_by: number
  changed_at: string
}

export interface Session {
  id: string
  user_id: number
  expires_at: number
  created_at: string
}

// Extended types for queries
export interface TaskWithAssignees extends Task {
  assignees: User[]
  created_by_user: User
}

export interface UserWithTasks extends User {
  tasks: TaskWithAssignees[]
}

class DatabaseManager {
  private db: Database.Database

  constructor() {
    const dataDir = join(process.cwd(), "data")

    // Ensure data directory exists
    if (!existsSync(dataDir)) {
      try {
        mkdirSync(dataDir, { recursive: true })
        console.log("Created data directory:", dataDir)
      } catch (error) {
        console.error("Failed to create data directory:", error)
        throw new Error("Cannot create database directory")
      }
    }

    // Initialize SQLite database
    const dbPath = join(dataDir, "tasks.db")
    console.log("Initializing database at:", dbPath)

    try {
      this.db = new Database(dbPath)
      this.db.pragma("foreign_keys = ON")
      this.db.pragma("journal_mode = WAL") // Better performance
      console.log("Database connected successfully")
    } catch (error) {
      console.error("Failed to connect to database:", error)
      throw new Error("Database connection failed")
    }

    // Initialize schema
    this.initializeSchema()
  }

  private initializeSchema() {
    try {
      const schema = `
        -- Teams table
        CREATE TABLE IF NOT EXISTS teams (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Users table
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            team_id INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
        );

        -- Sessions table
        CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            expires_at INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        -- Tasks table
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            priority TEXT NOT NULL CHECK (priority IN ('Red', 'Amber', 'Green')),
            status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'Done')),
            due_date DATE NOT NULL,
            team_id INTEGER NOT NULL,
            created_by INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
            FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
        );

        -- Task assignees table
        CREATE TABLE IF NOT EXISTS task_assignees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(task_id, user_id)
        );

        -- Status history table
        CREATE TABLE IF NOT EXISTS status_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER NOT NULL,
            old_status TEXT,
            new_status TEXT NOT NULL,
            changed_by INTEGER NOT NULL,
            changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
            FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE CASCADE
        );

        -- Indexes
        CREATE INDEX IF NOT EXISTS idx_users_team_id ON users(team_id);
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
        CREATE INDEX IF NOT EXISTS idx_tasks_team_id ON tasks(team_id);
        CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
        CREATE INDEX IF NOT EXISTS idx_task_assignees_task_id ON task_assignees(task_id);
        CREATE INDEX IF NOT EXISTS idx_task_assignees_user_id ON task_assignees(user_id);
      `

      // Split by semicolon and execute each statement
      const statements = schema.split(";").filter((stmt) => stmt.trim())

      for (const statement of statements) {
        if (statement.trim()) {
          this.db.exec(statement.trim())
        }
      }

      console.log("Database schema initialized successfully")
    } catch (error) {
      console.error("Error initializing database schema:", error)
      throw error
    }
  }

  createSession(sessionId: string, userId: number, expiresAt: number): void {
    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)
    `)
    stmt.run(sessionId, userId, expiresAt)
  }

  getSession(sessionId: string): Session | null {
    const stmt = this.db.prepare("SELECT * FROM sessions WHERE id = ?")
    return stmt.get(sessionId) as Session | null
  }

  deleteSession(sessionId: string): void {
    const stmt = this.db.prepare("DELETE FROM sessions WHERE id = ?")
    stmt.run(sessionId)
  }

  cleanupExpiredSessions(): number {
    const stmt = this.db.prepare("DELETE FROM sessions WHERE expires_at < ?")
    const result = stmt.run(Date.now())
    return result.changes
  }

  // Team operations
  createTeam(name: string): Team {
    const stmt = this.db.prepare(`
      INSERT INTO teams (name) VALUES (?)
    `)
    const result = stmt.run(name)
    return this.getTeamById(result.lastInsertRowid as number)!
  }

  getTeamById(id: number): Team | null {
    const stmt = this.db.prepare("SELECT * FROM teams WHERE id = ?")
    return stmt.get(id) as Team | null
  }

  getTeamByName(name: string): Team | null {
    const stmt = this.db.prepare("SELECT * FROM teams WHERE name = ?")
    return stmt.get(name) as Team | null
  }

  getAllTeams(): Team[] {
    const stmt = this.db.prepare("SELECT * FROM teams ORDER BY name")
    return stmt.all() as Team[]
  }

  // User operations
  createUser(email: string, passwordHash: string, teamId: number): User {
    const stmt = this.db.prepare(`
      INSERT INTO users (email, password_hash, team_id) VALUES (?, ?, ?)
    `)
    const result = stmt.run(email, passwordHash, teamId)
    return this.getUserById(result.lastInsertRowid as number)!
  }

  getUserById(id: number): User | null {
    const stmt = this.db.prepare("SELECT * FROM users WHERE id = ?")
    return stmt.get(id) as User | null
  }

  getUserByEmail(email: string): User | null {
    const stmt = this.db.prepare("SELECT * FROM users WHERE email = ?")
    return stmt.get(email) as User | null
  }

  getUsersByTeamId(teamId: number): User[] {
    const stmt = this.db.prepare("SELECT * FROM users WHERE team_id = ? ORDER BY email")
    return stmt.all(teamId) as User[]
  }

// Task operations
async createTask(
  name: string,
  description: string | null,
  priority: "Red" | "Amber" | "Green",
  dueDate: string,
  teamId: number,
  createdBy: number,
  assigneeIds: number[],
): Promise<TaskWithAssignees> {
  const transaction = this.db.transaction(() => {
    // Create task
    const taskStmt = this.db.prepare(`
      INSERT INTO tasks (name, description, priority, due_date, team_id, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    const taskResult = taskStmt.run(name, description, priority, dueDate, teamId, createdBy)
    const taskId = taskResult.lastInsertRowid as number

    // Assign to users
    const assignStmt = this.db.prepare(`
      INSERT INTO task_assignees (task_id, user_id) VALUES (?, ?)
    `)
    for (const userId of assigneeIds) {
      assignStmt.run(taskId, userId)
    }

    // Create initial status history
    const historyStmt = this.db.prepare(`
      INSERT INTO status_history (task_id, old_status, new_status, changed_by)
      VALUES (?, ?, ?, ?)
    `)
    historyStmt.run(taskId, null, "Not Started", createdBy)

    return taskId
  })

  const taskId = transaction()
  const task = this.getTaskWithAssignees(taskId)!

  // 🔔 Send webhook to n8n
  try {
    await fetch("http://localhost:5678/webhook/new_task", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    })
  } catch (err) {
    console.error("Failed to send webhook:", err)
  }

  return task
}


  getTaskWithAssignees(taskId: number): TaskWithAssignees | null {
    const taskStmt = this.db.prepare(`
      SELECT t.*, u.email as created_by_email
      FROM tasks t
      JOIN users u ON t.created_by = u.id
      WHERE t.id = ?
    `)
    const task = taskStmt.get(taskId) as any

    if (!task) return null

    const assigneesStmt = this.db.prepare(`
      SELECT u.*
      FROM users u
      JOIN task_assignees ta ON u.id = ta.user_id
      WHERE ta.task_id = ?
    `)
    const assignees = assigneesStmt.all(taskId) as User[]

    const createdByStmt = this.db.prepare("SELECT * FROM users WHERE id = ?")
    const createdByUser = createdByStmt.get(task.created_by) as User

    return {
      ...task,
      assignees,
      created_by_user: createdByUser,
    }
  }

  getTasksByTeamAndDate(teamId: number, date: string): TaskWithAssignees[] {
  const stmt = this.db.prepare(`
    SELECT t.*, u.email as created_by_email
    FROM tasks t
    JOIN users u ON t.created_by = u.id
    WHERE t.team_id = ? 
      AND (t.due_date = ? OR (t.due_date < ? AND t.status != 'Done'))
    ORDER BY 
      CASE t.status
        WHEN 'Done' THEN 2
        ELSE 1
      END,
      t.priority,
      t.created_at
  `)

  const tasks = stmt.all(teamId, date, date) as any[]

  return tasks.map((task) => {
    const assigneesStmt = this.db.prepare(`
      SELECT u.*
      FROM users u
      JOIN task_assignees ta ON u.id = ta.user_id
      WHERE ta.task_id = ?
    `)
    const assignees = assigneesStmt.all(task.id) as User[]

    const createdByStmt = this.db.prepare("SELECT * FROM users WHERE id = ?")
    const createdByUser = createdByStmt.get(task.created_by) as User

    return {
      ...task,
      assignees,
      created_by_user: createdByUser,
    }
  })
}



  updateTaskStatus(taskId: number, newStatus: "Not Started" | "In Progress" | "Done", changedBy: number): boolean {
    const transaction = this.db.transaction(() => {
      // Get current status
      const currentStmt = this.db.prepare("SELECT status FROM tasks WHERE id = ?")
      const current = currentStmt.get(taskId) as { status: string } | null

      if (!current) return false

      // Update task status
      const updateStmt = this.db.prepare(`
        UPDATE tasks SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `)
      updateStmt.run(newStatus, taskId)

      // Add to status history
      const historyStmt = this.db.prepare(`
        INSERT INTO status_history (task_id, old_status, new_status, changed_by)
        VALUES (?, ?, ?, ?)
      `)
      historyStmt.run(taskId, current.status, newStatus, changedBy)

      return true
    })

    return transaction()
  }

  // Carry forward incomplete tasks
  carryForwardTasks(fromDate: string, toDate: string, teamId: number): number {
    const stmt = this.db.prepare(`
      UPDATE tasks 
      SET due_date = ?, updated_at = CURRENT_TIMESTAMP
      WHERE team_id = ? AND due_date = ? AND status != 'Done'
    `)
    const result = stmt.run(toDate, teamId, fromDate)
    return result.changes
  }

  close() {
    this.db.close()
  }
}

// Singleton instance
let dbInstance: DatabaseManager | null = null

export function getDatabase(): DatabaseManager {
  if (!dbInstance) {
    dbInstance = new DatabaseManager()
  }
  return dbInstance
}

export default DatabaseManager
