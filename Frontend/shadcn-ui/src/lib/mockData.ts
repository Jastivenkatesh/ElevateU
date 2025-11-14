// Mock data for the RAG-based Learning Progress Tracker

export interface Topic {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  topics: Topic[];
  totalTopics: number;
  instructor: string;
  duration: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  enrolledCourses: string[];
  avatar?: string;
}

export interface Progress {
  userId: string;
  courseId: string;
  coveredTopics: number;
  totalTopics: number;
  percentage: number;
  lastUpdated: string;
}

export interface StudyUpdate {
  id: string;
  userId: string;
  courseId: string;
  date: string;
  content: string;
  verified: boolean;
  verificationNote?: string;
}

export const mockCourses: Course[] = [
  {
    id: 'course-1',
    title: 'Introduction to Machine Learning',
    description: 'Learn the fundamentals of machine learning, including supervised and unsupervised learning algorithms.',
    instructor: 'Dr. Sarah Johnson',
    duration: '8 weeks',
    totalTopics: 12,
    topics: [
      { id: 'topic-1-1', title: 'What is Machine Learning?', description: 'Introduction to ML concepts', completed: false },
      { id: 'topic-1-2', title: 'Linear Regression', description: 'Understanding linear models', completed: false },
      { id: 'topic-1-3', title: 'Logistic Regression', description: 'Classification algorithms', completed: false },
      { id: 'topic-1-4', title: 'Decision Trees', description: 'Tree-based models', completed: false },
      { id: 'topic-1-5', title: 'Random Forests', description: 'Ensemble methods', completed: false },
      { id: 'topic-1-6', title: 'Support Vector Machines', description: 'SVM algorithms', completed: false },
      { id: 'topic-1-7', title: 'K-Means Clustering', description: 'Unsupervised learning', completed: false },
      { id: 'topic-1-8', title: 'Neural Networks Basics', description: 'Introduction to deep learning', completed: false },
      { id: 'topic-1-9', title: 'Model Evaluation', description: 'Metrics and validation', completed: false },
      { id: 'topic-1-10', title: 'Feature Engineering', description: 'Data preprocessing', completed: false },
      { id: 'topic-1-11', title: 'Overfitting and Regularization', description: 'Model optimization', completed: false },
      { id: 'topic-1-12', title: 'Final Project', description: 'Apply ML to real-world problem', completed: false },
    ],
  },
  {
    id: 'course-2',
    title: 'Web Development with React',
    description: 'Master modern web development using React, TypeScript, and related technologies.',
    instructor: 'Prof. Michael Chen',
    duration: '10 weeks',
    totalTopics: 15,
    topics: [
      { id: 'topic-2-1', title: 'React Fundamentals', description: 'Components and JSX', completed: false },
      { id: 'topic-2-2', title: 'State Management', description: 'useState and useEffect', completed: false },
      { id: 'topic-2-3', title: 'Props and Component Communication', description: 'Data flow in React', completed: false },
      { id: 'topic-2-4', title: 'React Router', description: 'Navigation and routing', completed: false },
      { id: 'topic-2-5', title: 'Forms and Validation', description: 'Handling user input', completed: false },
      { id: 'topic-2-6', title: 'API Integration', description: 'Fetching data from APIs', completed: false },
      { id: 'topic-2-7', title: 'Context API', description: 'Global state management', completed: false },
      { id: 'topic-2-8', title: 'Custom Hooks', description: 'Reusable logic', completed: false },
      { id: 'topic-2-9', title: 'TypeScript with React', description: 'Type-safe development', completed: false },
      { id: 'topic-2-10', title: 'Testing React Apps', description: 'Jest and React Testing Library', completed: false },
      { id: 'topic-2-11', title: 'Performance Optimization', description: 'Memoization and lazy loading', completed: false },
      { id: 'topic-2-12', title: 'Styling Solutions', description: 'CSS-in-JS and Tailwind', completed: false },
      { id: 'topic-2-13', title: 'Authentication', description: 'User login and security', completed: false },
      { id: 'topic-2-14', title: 'Deployment', description: 'Publishing your app', completed: false },
      { id: 'topic-2-15', title: 'Capstone Project', description: 'Build a complete application', completed: false },
    ],
  },
  {
    id: 'course-3',
    title: 'Data Structures and Algorithms',
    description: 'Essential computer science concepts for problem-solving and coding interviews.',
    instructor: 'Dr. Emily Rodriguez',
    duration: '12 weeks',
    totalTopics: 18,
    topics: [
      { id: 'topic-3-1', title: 'Arrays and Strings', description: 'Basic data structures', completed: false },
      { id: 'topic-3-2', title: 'Linked Lists', description: 'Dynamic data structures', completed: false },
      { id: 'topic-3-3', title: 'Stacks and Queues', description: 'LIFO and FIFO structures', completed: false },
      { id: 'topic-3-4', title: 'Hash Tables', description: 'Key-value storage', completed: false },
      { id: 'topic-3-5', title: 'Trees and Binary Trees', description: 'Hierarchical structures', completed: false },
      { id: 'topic-3-6', title: 'Binary Search Trees', description: 'Ordered tree structures', completed: false },
      { id: 'topic-3-7', title: 'Heaps', description: 'Priority queues', completed: false },
      { id: 'topic-3-8', title: 'Graphs', description: 'Network structures', completed: false },
      { id: 'topic-3-9', title: 'Sorting Algorithms', description: 'Bubble, merge, quick sort', completed: false },
      { id: 'topic-3-10', title: 'Searching Algorithms', description: 'Binary search and variations', completed: false },
      { id: 'topic-3-11', title: 'Recursion', description: 'Recursive problem solving', completed: false },
      { id: 'topic-3-12', title: 'Dynamic Programming', description: 'Optimization techniques', completed: false },
      { id: 'topic-3-13', title: 'Greedy Algorithms', description: 'Local optimization', completed: false },
      { id: 'topic-3-14', title: 'Backtracking', description: 'Constraint satisfaction', completed: false },
      { id: 'topic-3-15', title: 'Graph Algorithms', description: 'DFS, BFS, shortest path', completed: false },
      { id: 'topic-3-16', title: 'Time Complexity', description: 'Big O notation', completed: false },
      { id: 'topic-3-17', title: 'Space Complexity', description: 'Memory optimization', completed: false },
      { id: 'topic-3-18', title: 'Interview Preparation', description: 'Practice problems', completed: false },
    ],
  },
  {
    id: 'course-4',
    title: 'Python for Data Science',
    description: 'Learn Python programming with focus on data analysis and visualization.',
    instructor: 'Prof. David Kim',
    duration: '6 weeks',
    totalTopics: 10,
    topics: [
      { id: 'topic-4-1', title: 'Python Basics', description: 'Syntax and fundamentals', completed: false },
      { id: 'topic-4-2', title: 'NumPy', description: 'Numerical computing', completed: false },
      { id: 'topic-4-3', title: 'Pandas', description: 'Data manipulation', completed: false },
      { id: 'topic-4-4', title: 'Data Cleaning', description: 'Preprocessing techniques', completed: false },
      { id: 'topic-4-5', title: 'Matplotlib', description: 'Data visualization', completed: false },
      { id: 'topic-4-6', title: 'Seaborn', description: 'Statistical plots', completed: false },
      { id: 'topic-4-7', title: 'Statistical Analysis', description: 'Descriptive statistics', completed: false },
      { id: 'topic-4-8', title: 'Data Exploration', description: 'EDA techniques', completed: false },
      { id: 'topic-4-9', title: 'Working with APIs', description: 'Data collection', completed: false },
      { id: 'topic-4-10', title: 'Final Data Project', description: 'Complete analysis', completed: false },
    ],
  },
];

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'user',
    enrolledCourses: ['course-1', 'course-2'],
    avatar: 'JD',
  },
  {
    id: 'user-2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'user',
    enrolledCourses: ['course-2', 'course-3'],
    avatar: 'JS',
  },
  {
    id: 'user-3',
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    role: 'user',
    enrolledCourses: ['course-1', 'course-3', 'course-4'],
    avatar: 'MJ',
  },
  {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    enrolledCourses: [],
    avatar: 'AD',
  },
];

export const mockProgress: Progress[] = [
  {
    userId: 'user-1',
    courseId: 'course-1',
    coveredTopics: 7,
    totalTopics: 12,
    percentage: 58,
    lastUpdated: '2025-01-05',
  },
  {
    userId: 'user-1',
    courseId: 'course-2',
    coveredTopics: 3,
    totalTopics: 15,
    percentage: 20,
    lastUpdated: '2025-01-04',
  },
  {
    userId: 'user-2',
    courseId: 'course-2',
    coveredTopics: 10,
    totalTopics: 15,
    percentage: 67,
    lastUpdated: '2025-01-05',
  },
  {
    userId: 'user-2',
    courseId: 'course-3',
    coveredTopics: 5,
    totalTopics: 18,
    percentage: 28,
    lastUpdated: '2025-01-03',
  },
  {
    userId: 'user-3',
    courseId: 'course-1',
    coveredTopics: 12,
    totalTopics: 12,
    percentage: 100,
    lastUpdated: '2025-01-02',
  },
  {
    userId: 'user-3',
    courseId: 'course-3',
    coveredTopics: 14,
    totalTopics: 18,
    percentage: 78,
    lastUpdated: '2025-01-05',
  },
  {
    userId: 'user-3',
    courseId: 'course-4',
    coveredTopics: 6,
    totalTopics: 10,
    percentage: 60,
    lastUpdated: '2025-01-04',
  },
];

export const mockStudyUpdates: StudyUpdate[] = [
  {
    id: 'update-1',
    userId: 'user-1',
    courseId: 'course-1',
    date: '2025-01-05',
    content: 'Completed studying Decision Trees and started Random Forests. Implemented a basic decision tree classifier using scikit-learn.',
    verified: true,
    verificationNote: 'Good progress, showing practical implementation.',
  },
  {
    id: 'update-2',
    userId: 'user-1',
    courseId: 'course-2',
    date: '2025-01-04',
    content: 'Learned about React Router and implemented navigation in my practice project.',
    verified: true,
  },
  {
    id: 'update-3',
    userId: 'user-2',
    courseId: 'course-2',
    date: '2025-01-05',
    content: 'Studied TypeScript with React and converted my existing components to TypeScript.',
    verified: false,
  },
  {
    id: 'update-4',
    userId: 'user-3',
    courseId: 'course-3',
    date: '2025-01-05',
    content: 'Practiced graph algorithms including DFS and BFS. Solved 5 LeetCode problems on graph traversal.',
    verified: true,
    verificationNote: 'Excellent problem-solving practice.',
  },
];

// AI Tutor mock responses
export const mockAIResponses = [
  "Based on your progress in Machine Learning, I recommend focusing on Support Vector Machines next. This will build upon your understanding of classification algorithms.",
  "Great work on completing Decision Trees! To deepen your understanding, I suggest exploring Random Forests and understanding how ensemble methods improve model performance.",
  "You've covered the basics well. Now would be a good time to dive into Neural Networks Basics to understand the foundation of deep learning.",
  "I notice you haven't updated your progress recently. Would you like to review the topics you've covered or move on to new material?",
  "For your React course, I recommend practicing with the Context API next. It will help you understand global state management before moving to more complex solutions.",
];

// Helper function to calculate progress
export const calculateProgress = (coveredTopics: number, totalTopics: number): number => {
  return Math.round((coveredTopics / totalTopics) * 100);
};

// Helper function to get user's enrolled courses
export const getUserCourses = (userId: string): Course[] => {
  const user = mockUsers.find(u => u.id === userId);
  if (!user) return [];
  return mockCourses.filter(course => user.enrolledCourses.includes(course.id));
};

// Helper function to get course progress for a user
export const getCourseProgress = (userId: string, courseId: string): Progress | undefined => {
  return mockProgress.find(p => p.userId === userId && p.courseId === courseId);
};