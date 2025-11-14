RAG-based Learning Progress Tracker - MVP Todo List
Project Overview
A comprehensive learning management system with User and Admin dashboards, AI tutor integration, and progress tracking.

Core Files to Create (8 files max - HARD LIMIT)
1. Authentication & Landing Pages
src/pages/Landing.tsx - Landing page with login/signup UI
src/pages/Login.tsx - Login page with role-based redirect simulation
2. User Dashboard
src/pages/UserDashboard.tsx - Main user dashboard with course enrollment and My Courses
src/pages/AITutor.tsx - AI Tutor chat interface with RAG simulation
3. Admin Dashboard
src/pages/AdminDashboard.tsx - Admin dashboard with course management
src/pages/StudentDetails.tsx - Individual student progress and verification
4. Shared Components & Data
src/lib/mockData.ts - Mock data for courses, users, progress, topics
src/components/ProgressBar.tsx - Reusable progress bar component
Key Features to Implement
Authentication (Mock)
Login form with Google/GitHub/Email options
Forgot password flow UI
Role-based redirect (User vs Admin)
User Dashboard
Course catalog with self-enrollment
My Courses section
AI Tutor chat with topic recommendations
Daily study update submission
Progress tracking visualization
Admin Dashboard
Course management (add/edit/delete courses and topics)
Student list with enrolled courses
Individual student progress view
Study update verification UI
Progress percentage display
Data Structure
Course: { id, title, description, topics[], totalTopics }
Topic: { id, title, description, completed }
User: { id, name, email, role, enrolledCourses[] }
Progress: { userId, courseId, coveredTopics, totalTopics, percentage }
StudyUpdate: { userId, courseId, date, content, verified }
Implementation Strategy
Create mock data structure
Build reusable components (ProgressBar)
Create authentication pages (Landing, Login)
Build User Dashboard pages
Build Admin Dashboard pages
Add routing and navigation
Style with Tailwind and Shadcn-UI components
Test all flows
Design Principles
Clean, modern UI with Shadcn-UI components
Responsive design for all screen sizes
Clear navigation between User and Admin views
Interactive elements (buttons, forms, chat)
Visual feedback for all actions