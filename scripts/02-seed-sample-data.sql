-- Sample data for TaskFlow demonstration
-- This script creates sample teams, users, and tasks for testing

-- Insert sample teams
INSERT OR IGNORE INTO teams (name) VALUES 
('Development Team'),
('Marketing Team'),
('Design Team');

-- Insert sample users (passwords are hashed version of 'password123')
INSERT OR IGNORE INTO users (email, password_hash, team_id) VALUES 
('john.doe@company.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Txjx/W', 1),
('jane.smith@company.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Txjx/W', 1),
('mike.wilson@company.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Txjx/W', 1),
('sarah.johnson@company.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Txjx/W', 2),
('alex.brown@company.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Txjx/W', 3);

-- Insert sample tasks for today's date
INSERT OR IGNORE INTO tasks (name, description, priority, status, due_date, team_id, created_by) VALUES 
('Fix login bug', 'Users are unable to login with special characters in password', 'Red', 'In Progress', date('now'), 1, 1),
('Update user documentation', 'Add new features to user guide', 'Amber', 'Not Started', date('now'), 1, 1),
('Code review for API endpoints', 'Review new REST API implementation', 'Green', 'Not Started', date('now'), 1, 2),
('Design new landing page', 'Create mockups for product landing page', 'Red', 'In Progress', date('now'), 3, 5),
('Social media campaign', 'Launch Q1 marketing campaign', 'Amber', 'Done', date('now'), 2, 4);

-- Insert task assignments
INSERT OR IGNORE INTO task_assignees (task_id, user_id) VALUES 
(1, 1), -- Fix login bug assigned to john.doe
(1, 2), -- Fix login bug also assigned to jane.smith
(2, 3), -- Update documentation assigned to mike.wilson
(3, 2), -- Code review assigned to jane.smith
(4, 5), -- Design landing page assigned to alex.brown
(5, 4); -- Social media campaign assigned to sarah.johnson

-- Insert status history
INSERT OR IGNORE INTO status_history (task_id, old_status, new_status, changed_by) VALUES 
(1, NULL, 'Not Started', 1),
(1, 'Not Started', 'In Progress', 1),
(2, NULL, 'Not Started', 1),
(3, NULL, 'Not Started', 2),
(4, NULL, 'Not Started', 5),
(4, 'Not Started', 'In Progress', 5),
(5, NULL, 'Not Started', 4),
(5, 'Not Started', 'In Progress', 4),
(5, 'In Progress', 'Done', 4);
