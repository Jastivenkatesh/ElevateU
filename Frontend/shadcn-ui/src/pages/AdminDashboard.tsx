import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { BookOpen, LogOut, Plus, Users, Edit, Trash2, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useClerk, useUser } from '@clerk/clerk-react';
import { mockCourses, mockUsers, mockProgress, Course, type User } from '@/lib/mockData';
import ProgressBar from '@/components/ProgressBar';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { signOut } = useClerk();
  const { user, isSignedIn } = useUser();
  const [adminUser] = useState(mockUsers[3]); // Fallback display
  const [courses, setCourses] = useState(mockCourses);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [showEditCourse, setShowEditCourse] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    instructor: '',
    duration: '',
    topics: '',
  });
  const [editCourse, setEditCourse] = useState({
    title: '',
    description: '',
    instructor: '',
    duration: '',
    topics: '',
  });

  const loadDynamicStudents = (): User[] => {
    if (typeof window === 'undefined') return [] as User[];
    const out: User[] = [] as User[];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || '';
      if (!key.startsWith('profile_')) continue;
      try {
        const p = JSON.parse(localStorage.getItem(key) || '{}');
        if (p && p.id) {
          const ids: string[] = JSON.parse(localStorage.getItem(`enroll_${p.id}`) || '[]');
          out.push({ id: p.id, name: p.name || p.email, email: p.email, role: 'user', enrolledCourses: ids, avatar: p.avatar || 'U' });
        }
      } catch (_e) { void 0; }
    }
    return out;
  };

  const students: User[] = [...mockUsers.filter(u => u.role === 'user'), ...loadDynamicStudents()];

  const handleAddCourse = () => {
    if (!newCourse.title || !newCourse.description) {
      toast.error('Please fill in required fields');
      return;
    }

    const topicsArray = newCourse.topics.split('\n').filter(t => t.trim());
    const course: Course = {
      id: `course-${Date.now()}`,
      title: newCourse.title,
      description: newCourse.description,
      instructor: newCourse.instructor || 'TBA',
      duration: newCourse.duration || 'TBA',
      totalTopics: topicsArray.length,
      topics: topicsArray.map((topic, index) => ({
        id: `topic-${Date.now()}-${index}`,
        title: topic.trim(),
        description: '',
        completed: false,
      })),
    };

    setCourses([...courses, course]);
    setNewCourse({ title: '', description: '', instructor: '', duration: '', topics: '' });
    setShowAddCourse(false);
    toast.success('Course added successfully!');
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses(courses.filter(c => c.id !== courseId));
    toast.success('Course deleted successfully');
  };

  const openEditCourse = (course: Course) => {
    setEditingCourseId(course.id);
    setEditCourse({
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      duration: course.duration,
      topics: course.topics.map(t => t.title).join('\n'),
    });
    setShowEditCourse(true);
  };

  const handleUpdateCourse = () => {
    if (!editingCourseId || !editCourse.title || !editCourse.description) {
      toast.error('Please fill in required fields');
      return;
    }

    const topicsArray = editCourse.topics.split('\n').filter(t => t.trim());
    const updatedCourses = courses.map(c => {
      if (c.id !== editingCourseId) return c;
      return {
        ...c,
        title: editCourse.title,
        description: editCourse.description,
        instructor: editCourse.instructor || c.instructor,
        duration: editCourse.duration || c.duration,
        totalTopics: topicsArray.length,
        topics: topicsArray.map((topic, index) => ({
          id: `topic-${Date.now()}-${index}`,
          title: topic.trim(),
          description: '',
          completed: false,
        })),
      };
    });

    setCourses(updatedCourses);
    setShowEditCourse(false);
    setEditingCourseId(null);
    toast.success('Course updated successfully');
  };

  const handleLogout = async () => {
    try {
      if (isSignedIn) await signOut({ redirectUrl: '/' });
    } finally {
      localStorage.removeItem('demo_logged_in');
      localStorage.removeItem('demo_role');
      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    }
  };

  const getStudentProgress = (userId: string) => {
    const base = mockProgress.filter(p => p.userId === userId);
    if (typeof window === 'undefined') return base;
    // read any local progress overrides for this user
    type LocalProg = { userId: string; courseId: string; coveredTopics: number; totalTopics: number; percentage: number; lastUpdated: string };
    const overrides: Record<string, LocalProg> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || '';
      if (!key.startsWith(`progress_${userId}_`)) continue;
      try {
        const p: LocalProg = JSON.parse(localStorage.getItem(key) || '{}');
        if (p && p.courseId) overrides[p.courseId] = p;
      } catch { /* noop */ }
    }
    const merged = base.map(p => (overrides[p.courseId] ? overrides[p.courseId] : p));
    // add any courses that exist only in local overrides
    Object.values(overrides).forEach((p) => {
      if (!merged.find(m => m.courseId === p.courseId)) merged.push(p as unknown as typeof base[number]);
    });
    return merged;
  };

  

  useEffect(() => {
    if (!isSignedIn) return;
    const adminEmail = import.meta.env.VITE_DEV_ADMIN_EMAIL as string | undefined;
    const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
    const isAdmin = (user?.publicMetadata?.role as string) === 'admin' || (!!adminEmail && email === adminEmail?.toLowerCase());
    if (!isAdmin) {
      navigate('/dashboard', { replace: true });
    }
  }, [isSignedIn, user, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-purple-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar>
                {user?.imageUrl ? (
                  <img src={user.imageUrl} alt={user.fullName || 'Admin'} className="aspect-square h-full w-full" />
                ) : (
                  <AvatarFallback className="bg-purple-600 text-white">{adminUser.avatar}</AvatarFallback>
                )}
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium">{user?.fullName || adminUser.name}</p>
                <p className="text-xs text-muted-foreground">Administrator</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Courses</CardDescription>
              <CardTitle className="text-3xl">{courses.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Active Students</CardDescription>
              <CardTitle className="text-3xl">{students.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Enrollments</CardDescription>
              <CardTitle className="text-3xl">
                {students.reduce((acc, s) => acc + s.enrolledCourses.length, 0)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Avg. Completion</CardDescription>
              <CardTitle className="text-3xl">
                {Math.round(mockProgress.reduce((acc, p) => acc + p.percentage, 0) / mockProgress.length)}%
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="courses">Course Management</TabsTrigger>
            <TabsTrigger value="students">Student Monitoring</TabsTrigger>
          </TabsList>

          {/* Course Management Tab */}
          <TabsContent value="courses" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Manage Courses</h2>
              <Button onClick={() => setShowAddCourse(!showAddCourse)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Course
              </Button>
            </div>

            {showAddCourse && (
              <Card className="border-2 border-purple-200">
                <CardHeader>
                  <CardTitle>Add New Course</CardTitle>
                  <CardDescription>Create a new course with topics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Course Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Introduction to Python"
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Course description..."
                      value={newCourse.description}
                      onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="instructor">Instructor</Label>
                      <Input
                        id="instructor"
                        placeholder="Instructor name"
                        value={newCourse.instructor}
                        onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration</Label>
                      <Input
                        id="duration"
                        placeholder="e.g., 8 weeks"
                        value={newCourse.duration}
                        onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="topics">Topics (one per line)</Label>
                    <Textarea
                      id="topics"
                      placeholder="Python Basics&#10;Variables and Data Types&#10;Control Flow"
                      rows={5}
                      value={newCourse.topics}
                      onChange={(e) => setNewCourse({ ...newCourse, topics: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleAddCourse} className="flex-1">
                      Create Course
                    </Button>
                    <Button variant="outline" onClick={() => setShowAddCourse(false)}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {showEditCourse && (
              <Card className="border-2 border-blue-200">
                <CardHeader>
                  <CardTitle>Edit Course</CardTitle>
                  <CardDescription>Update course details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-title">Course Title *</Label>
                    <Input
                      id="edit-title"
                      placeholder="e.g., Introduction to Python"
                      value={editCourse.title}
                      onChange={(e) => setEditCourse({ ...editCourse, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-description">Description *</Label>
                    <Textarea
                      id="edit-description"
                      placeholder="Course description..."
                      value={editCourse.description}
                      onChange={(e) => setEditCourse({ ...editCourse, description: e.target.value })}
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-instructor">Instructor</Label>
                      <Input
                        id="edit-instructor"
                        placeholder="Instructor name"
                        value={editCourse.instructor}
                        onChange={(e) => setEditCourse({ ...editCourse, instructor: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-duration">Duration</Label>
                      <Input
                        id="edit-duration"
                        placeholder="e.g., 8 weeks"
                        value={editCourse.duration}
                        onChange={(e) => setEditCourse({ ...editCourse, duration: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-topics">Topics (one per line)</Label>
                    <Textarea
                      id="edit-topics"
                      placeholder="Topic 1\nTopic 2"
                      rows={5}
                      value={editCourse.topics}
                      onChange={(e) => setEditCourse({ ...editCourse, topics: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleUpdateCourse} className="flex-1">
                      Update Course
                    </Button>
                    <Button variant="outline" onClick={() => setShowEditCourse(false)}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <Card key={course.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{course.title}</CardTitle>
                        <CardDescription>{course.description}</CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEditCourse(course)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteCourse(course.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Instructor:</span>
                      <span className="font-medium">{course.instructor}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">{course.duration}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Topics:</span>
                      <span className="font-medium">{course.totalTopics} topics</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Enrolled:</span>
                      <span className="font-medium">
                        {students.filter(s => s.enrolledCourses.includes(course.id)).length} students
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Student Monitoring Tab */}
          <TabsContent value="students" className="space-y-6">
            <h2 className="text-2xl font-bold">Student Progress Monitoring</h2>

            <div className="grid gap-6">
              {students.map((student) => {
                const studentProgress = getStudentProgress(student.id);
                const avgProgress = studentProgress.length > 0
                  ? Math.round(studentProgress.reduce((acc, p) => acc + p.percentage, 0) / studentProgress.length)
                  : 0;

                return (
                  <Card key={student.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback className="bg-blue-600 text-white text-lg">
                              {student.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle>{student.name}</CardTitle>
                            <CardDescription>{student.email}</CardDescription>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate('/student-details', { state: { student } })}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-4">
                        <Badge variant="secondary">
                          {student.enrolledCourses.length} Enrolled Courses
                        </Badge>
                        <Badge variant={avgProgress >= 70 ? 'default' : 'secondary'}>
                          {avgProgress}% Avg. Progress
                        </Badge>
                      </div>

                      {studentProgress.length > 0 && (
                        <div className="space-y-3">
                          {studentProgress.map((progress) => {
                            const course = courses.find(c => c.id === progress.courseId);
                            return (
                              <div key={progress.courseId} className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="font-medium">{course?.title}</span>
                                  <span className="text-muted-foreground">
                                    {progress.coveredTopics}/{progress.totalTopics} topics
                                  </span>
                                </div>
                                <ProgressBar percentage={progress.percentage} showLabel={false} size="sm" />
                              </div>
                            );
                          })}
                        </div>
                      )}

                      
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}