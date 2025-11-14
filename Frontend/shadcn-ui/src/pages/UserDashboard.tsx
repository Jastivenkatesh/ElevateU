import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookOpen, LogOut, MessageSquare, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useClerk, useUser } from '@clerk/clerk-react';
import { mockCourses, mockUsers, mockProgress, getUserCourses, getCourseProgress, type Course } from '@/lib/mockData';
import ProgressBar from '@/components/ProgressBar';
import { toast } from 'sonner';
 

export default function UserDashboard() {
  const navigate = useNavigate();
  const { signOut } = useClerk();
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress || '';
  const mockMatch = mockUsers.find(u => u.email === email);
  const initials = ((user?.firstName?.[0] || 'U') + (user?.lastName?.[0] || '')).toUpperCase();
  const currentUser = mockMatch || {
    id: `clerk-${user?.id ?? 'unknown'}`,
    name: user?.fullName || 'User',
    email: email || 'unknown',
    role: 'user',
    enrolledCourses: [],
    avatar: initials,
  };

  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);

  useEffect(() => {
    const storageKey = `enroll_${currentUser.id}`;
    const savedIds: string[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const baseIds = mockMatch ? mockMatch.enrolledCourses : [];
    const ids = Array.from(new Set([...baseIds, ...savedIds]));
    const courses = mockCourses.filter(c => ids.includes(c.id));
    setEnrolledCourses(courses);
    const profileKey = `profile_${currentUser.id}`;
    const profile = { id: currentUser.id, name: currentUser.name, email: currentUser.email, avatar: initials };
    localStorage.setItem(profileKey, JSON.stringify(profile));
  }, [currentUser.id]);

  const availableCourses = mockCourses.filter(course => !enrolledCourses.some(c => c.id === course.id));

 

  const handleEnroll = (courseId: string) => {
    const course = mockCourses.find(c => c.id === courseId);
    if (!course) return;
    const next = [...enrolledCourses, course];
    setEnrolledCourses(next);
    const storageKey = `enroll_${currentUser.id}`;
    const ids = Array.from(new Set(next.map(c => c.id)));
    localStorage.setItem(storageKey, JSON.stringify(ids));
    toast.success(`Successfully enrolled in ${course.title}`);
  };

 

  const handleLogout = async () => {
    try {
      await signOut({ redirectUrl: '/' });
    } finally {
      localStorage.removeItem('demo_logged_in');
      localStorage.removeItem('demo_role');
      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                LearnTrack AI
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar>
                {user?.imageUrl ? (
                  <AvatarImage src={user.imageUrl} alt={user.fullName || 'User'} />
                ) : (
                  <AvatarFallback className="bg-blue-600 text-white">{initials}</AvatarFallback>
                )}
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium">{user?.fullName || currentUser.name}</p>
                <p className="text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress || currentUser.email}</p>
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Welcome back, {(user?.firstName || currentUser.name.split(' ')[0])}! 👋</h2>
          <p className="text-muted-foreground">Continue your learning journey with AI-powered guidance</p>
        </div>

        <Tabs defaultValue="my-courses" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="my-courses">My Courses</TabsTrigger>
            <TabsTrigger value="browse">Browse Courses</TabsTrigger>
          </TabsList>

          {/* My Courses Tab */}
          <TabsContent value="my-courses" className="space-y-6">
 

            {enrolledCourses.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-semibold mb-2">No enrolled courses yet</h3>
                  <p className="text-muted-foreground mb-4">Start your learning journey by enrolling in a course</p>
                  <Button onClick={() => document.querySelector('[value="browse"]')?.dispatchEvent(new Event('click', { bubbles: true }))}>
                    Browse Courses
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {enrolledCourses.map((course) => {
                  const local = typeof window !== 'undefined' ? localStorage.getItem(`progress_${currentUser.id}_${course.id}`) : null;
                  const localProgress = local ? JSON.parse(local) : undefined;
                  const progress = localProgress || getCourseProgress(currentUser.id, course.id);
                  return (
                    <Card key={course.id} className="hover:shadow-lg transition-shadow h-full flex flex-col">
                      <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                          <CardTitle className="text-xl">{course.title}</CardTitle>
                          <Badge variant={progress && progress.percentage === 100 ? 'default' : 'secondary'}>
                            {progress && progress.percentage === 100 ? 'Completed' : 'In Progress'}
                          </Badge>
                        </div>
                        <CardDescription>{course.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4 flex flex-col h-full">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {course.duration}
                          </div>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" />
                            {course.totalTopics} topics
                          </div>
                        </div>
                        {progress && (
                          <ProgressBar percentage={progress.percentage} />
                        )}
                        <div className="flex gap-2 mt-auto">
                          <Button 
                            className="flex-1"
                            onClick={() => { try { localStorage.setItem('last_course_id', course.id); } catch (e) { /* noop */ } navigate('/ai-tutor', { state: { courseId: course.id } }); }}
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            AI Tutor
                          </Button>
                          <Button 
                            variant="outline" 
                            className="flex-1"
                            onClick={() => navigate('/student-details', { state: { student: currentUser, courseId: course.id } })}
                          >
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Browse Courses Tab */}
          <TabsContent value="browse" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockCourses.map((course) => {
                const isEnrolled = enrolledCourses.some(c => c.id === course.id);
                return (
                <Card key={course.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-xl">{course.title}</CardTitle>
                      {isEnrolled && <Badge variant="secondary">Enrolled</Badge>}
                    </div>
                    <CardDescription>{course.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Instructor:</span>
                        <span className="font-medium">{course.instructor}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration:</span>
                        <span className="font-medium">{course.duration}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Topics:</span>
                        <span className="font-medium">{course.totalTopics} topics</span>
                      </div>
                    </div>
                    {isEnrolled ? (
                      <div className="w-full">
                        <div className="w-full rounded-md border bg-green-50 text-green-700 text-center py-2 font-medium">
                          Enrolled
                        </div>
                      </div>
                    ) : (
                      <Button className="w-full" onClick={() => handleEnroll(course.id)}>
                        Enroll Now
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );})}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}