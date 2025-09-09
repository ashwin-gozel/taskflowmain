-- Demo data for TaskFlow
-- Run this to populate the database with sample data for testing

-- Insert demo teams
INSERT OR IGNORE INTO teams (name) VALUES 
('Engineering Team'),
('Marketing Team'),
('Design Team');

-- Insert demo users (password is 'password123' for all)
INSERT OR IGNORE INTO users (email, password_hash, team_id) VALUES 
('john@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3QJgusgqSu', 1),
('jane@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3QJgusgqSu', 1),
('mike@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3QJgusgqSu', 2),
('sarah@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3QJgusgqSu', 3);

-- Insert demo tasks for today
INSERT OR IGNORE INTO tasks (name, description, priority, due_date, team_id, created_by) VALUES 
('Fix login bug', 'Users cannot sign in with special characters in password', 'Red', date('now'), 1, 1),
('Update homepage design', 'Refresh the landing page with new branding', 'Amber', date('now'), 1, 1),
('Write blog post', 'Create content about our new features', 'Green', date('now'), 2, 3),
('Design new icons', 'Create icon set for mobile app', 'Amber', date('now'), 3, 4),
('Code review', 'Review pull requests from last week', 'Green', date('now'), 1, 2);

-- Assign tasks to users
INSERT OR IGNORE INTO task_assignees (task_id, user_id) VALUES 
(1, 1), -- Fix login bug -> John
(2, 2), -- Update homepage -> Jane  
(3, 3), -- Write blog post -> Mike
(4, 4), -- Design icons -> Sarah
(5, 1), -- Code review -> John
(5, 2); -- Code review -> Jane (shared task)

-- Add some status history
INSERT OR IGNORE INTO status_history (task_id, old_status, new_status, changed_by) VALUES 
(1, NULL, 'Not Started', 1),
(2, NULL, 'Not Started', 1),
(3, NULL, 'Not Started', 3),
(4, NULL, 'Not Started', 4),
(5, NULL, 'Not Started', 1),
(2, 'Not Started', 'In Progress', 2),
(3, 'Not Started', 'Done', 3);
