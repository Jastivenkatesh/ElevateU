const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

let courses = [
  {
    id: 'course-1',
    title: 'Python Programming',
    description: 'Learn Python from fundamentals to OOP, modules, testing, and best practices.',
    instructor: 'Prof. David Kim',
    duration: '8 weeks',
    totalTopics: 12,
    topics: [
      { id: 'topic-1-1', title: 'Python Basics', description: '', completed: false },
      { id: 'topic-1-2', title: 'Control Flow', description: '', completed: false },
      { id: 'topic-1-3', title: 'Functions', description: '', completed: false },
      { id: 'topic-1-4', title: 'Modules & Packages', description: '', completed: false },
      { id: 'topic-1-5', title: 'Virtualenv & Pip', description: '', completed: false },
      { id: 'topic-1-6', title: 'File Handling', description: '', completed: false },
      { id: 'topic-1-7', title: 'Exceptions', description: '', completed: false },
      { id: 'topic-1-8', title: 'Object-Oriented Programming', description: '', completed: false },
      { id: 'topic-1-9', title: 'Iterators & Generators', description: '', completed: false },
      { id: 'topic-1-10', title: 'Standard Library', description: '', completed: false },
      { id: 'topic-1-11', title: 'Testing with pytest', description: '', completed: false },
      { id: 'topic-1-12', title: 'Final Project', description: '', completed: false }
    ]
  },
  {
    id: 'course-2',
    title: 'Web Development with React',
    description: 'Master modern web development using React, TypeScript, and foundational Java topics.',
    instructor: 'Prof. Michael Chen',
    duration: '10 weeks',
    totalTopics: 20,
    topics: [
      { id: 'topic-2-1', title: 'React Fundamentals', description: '', completed: false },
      { id: 'topic-2-2', title: 'State Management', description: '', completed: false },
      { id: 'topic-2-3', title: 'Props and Component Communication', description: '', completed: false },
      { id: 'topic-2-4', title: 'React Router', description: '', completed: false },
      { id: 'topic-2-5', title: 'Forms and Validation', description: '', completed: false },
      { id: 'topic-2-6', title: 'API Integration', description: '', completed: false },
      { id: 'topic-2-7', title: 'Context API', description: '', completed: false },
      { id: 'topic-2-8', title: 'Custom Hooks', description: '', completed: false },
      { id: 'topic-2-9', title: 'TypeScript with React', description: '', completed: false },
      { id: 'topic-2-10', title: 'Testing React Apps', description: '', completed: false },
      { id: 'topic-2-11', title: 'Performance Optimization', description: '', completed: false },
      { id: 'topic-2-12', title: 'Styling Solutions', description: '', completed: false },
      { id: 'topic-2-13', title: 'Authentication', description: '', completed: false },
      { id: 'topic-2-14', title: 'Deployment', description: '', completed: false },
      { id: 'topic-2-15', title: 'Capstone Project', description: '', completed: false },
      { id: 'topic-2-16', title: 'Java Basics', description: '', completed: false },
      { id: 'topic-2-17', title: 'OOP in Java', description: '', completed: false },
      { id: 'topic-2-18', title: 'Collections Framework', description: '', completed: false },
      { id: 'topic-2-19', title: 'Streams & Lambdas', description: '', completed: false },
      { id: 'topic-2-20', title: 'Spring Boot Fundamentals', description: '', completed: false }
    ]
  }
]

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/courses', (req, res) => {
  res.json(courses)
})

app.get('/api/courses/:id', (req, res) => {
  const course = courses.find(c => c.id === req.params.id)
  if (!course) return res.status(404).json({ error: 'Not found' })
  res.json(course)
})

app.post('/api/courses', (req, res) => {
  const { title, description, instructor, duration, topics } = req.body
  if (!title || !description) return res.status(400).json({ error: 'title and description required' })
  const id = `course-${Date.now()}`
  const list = Array.isArray(topics) ? topics : []
  const course = {
    id,
    title,
    description,
    instructor: instructor || 'TBA',
    duration: duration || 'TBA',
    totalTopics: list.length,
    topics: list.map((t, i) => ({ id: `topic-${Date.now()}-${i}`, title: String(t), description: '', completed: false }))
  }
  courses.push(course)
  res.status(201).json(course)
})

app.delete('/api/courses/:id', (req, res) => {
  const before = courses.length
  courses = courses.filter(c => c.id !== req.params.id)
  if (courses.length === before) return res.status(404).json({ error: 'Not found' })
  res.json({ deleted: req.params.id })
})

app.post('/submit-form', (req, res) => {
  const { name, email, course, message } = req.body || {}
  if (!name || !email) return res.status(400).json({ error: 'name and email required' })
  res.json({ ok: true, received: { name, email, course, message }, ts: Date.now() })
})

const port = process.env.PORT || 3001
app.listen(port, () => {})