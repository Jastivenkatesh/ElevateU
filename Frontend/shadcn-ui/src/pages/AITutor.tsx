import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Bot, Send, User, CheckCircle2, Circle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { mockAIResponses, mockUsers, Topic, mockCourses, type StudyUpdate } from '@/lib/mockData';
import { useUser } from '@clerk/clerk-react';
import ProgressBar from '@/components/ProgressBar';
import { toast } from 'sonner';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export default function AITutor() {
  const navigate = useNavigate();
  const location = useLocation();
  type CourseLike = { id: string; title: string; topics: Topic[]; totalTopics: number } | undefined;
  const passedCourse: CourseLike = location.state?.course as CourseLike;
  const passedCourseId: string | undefined = location.state?.courseId || passedCourse?.id;
  const lastCourseId = typeof window !== 'undefined' ? localStorage.getItem('last_course_id') || undefined : undefined;
  const resolvedCourseId = passedCourseId || lastCourseId;
  const course = useMemo(() => {
    const byId = resolvedCourseId ? mockCourses.find(c => c.id === resolvedCourseId) : undefined;
    return byId || passedCourse;
  }, [resolvedCourseId, passedCourse]);
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress || '';
  const mockMatch = useMemo(() => mockUsers.find(u => u.email === email), [email]);
  const initials = ((user?.firstName?.[0] || 'U') + (user?.lastName?.[0] || '')).toUpperCase();
  const currentUser = useMemo(() => (
    mockMatch || {
      id: `clerk-${user?.id ?? 'unknown'}`,
      name: user?.fullName || 'User',
      email: email || 'unknown',
      role: 'user',
      enrolledCourses: [],
      avatar: initials,
    }
  ), [mockMatch, user?.id, user?.fullName, email, initials]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      content: `Hello ${currentUser.name.split(' ')[0]}! I'm your AI tutor for ${course?.title || 'this course'}. I'm here to help you learn effectively using RAG-based recommendations. How can I assist you today?`,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [studyUpdate, setStudyUpdate] = useState('');
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);

  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const isUnmarkIntent = (text: string) => {
    const t = normalize(text);
    return /(unmark|untick|uncheck|incomplete|not done|not studied|did not study|revert|remove tick|mark as incomplete)/.test(t);
  };
  const isCompleteIntent = (text: string) => {
    const t = normalize(text);
    return /(complete|completed|finish|finished|mark complete|mark done|tick|check|studied)/.test(t);
  };
  const findTopicByName = (text: string): Topic | undefined => {
    if (!course) return undefined;
    const t = normalize(text);
    let best: { topic: Topic; score: number } | undefined;
    for (const tp of course.topics) {
      const name = normalize(tp.title);
      if (!name) continue;
      let score = 0;
      if (t.includes(name) || name.includes(t)) {
        score = 1;
      } else {
        const tSet = new Set(t.split(' ').filter(Boolean));
        const nSet = new Set(name.split(' ').filter(Boolean));
        const inter = [...nSet].filter(w => tSet.has(w)).length;
        score = nSet.size ? inter / nSet.size : 0;
      }
      if (!best || score > best.score) best = { topic: tp, score };
    }
    if (best && best.score >= 0.6) return best.topic;
    return undefined;
  };

  // Load saved topic completion for this user+course
  useEffect(() => {
    if (!course) return;
    const uid = currentUser.id;
    const key = `topics_${uid}_${course.id}`;
    const saved: string[] = JSON.parse(localStorage.getItem(key) || '[]');
    if (saved.length) setCompletedTopics(saved);
  }, [course, currentUser.id]);

  const getNextTopicInfo = () => {
    if (!course) return { state: 'no-course' as const };
    const order = course.topics.map((t: Topic) => t.id);
    const firstIncompleteIndex = order.findIndex(id => !completedTopics.includes(id));
    if (firstIncompleteIndex === -1) return { state: 'all-complete' as const };
    // If any topic before firstIncomplete is not completed, it's the same index; we also detect gaps
    const missedBefore = order.slice(0, firstIncompleteIndex).filter(id => !completedTopics.includes(id));
    if (missedBefore.length > 0) {
      const topic = course.topics[firstIncompleteIndex];
      return { state: 'missed' as const, topic, index: firstIncompleteIndex };
    }
    const topic = course.topics[firstIncompleteIndex];
    return { state: 'next' as const, topic, index: firstIncompleteIndex };
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInputMessage('');

    const maybeTopic = findTopicByName(userMessage.content);
    if (maybeTopic && course) {
      const already = completedTopics.includes(maybeTopic.id);
      const wantsUnmark = isUnmarkIntent(userMessage.content);
      const wantsComplete = isCompleteIntent(userMessage.content);
      if (wantsUnmark) {
        if (already) {
          toggleTopicCompletion(maybeTopic.id);
          const ack: Message = { id: (Date.now() + 1).toString(), sender: 'ai', content: `Unmarked "${maybeTopic.title}".`, timestamp: new Date() };
          setTimeout(() => setMessages(prev => [...prev, ack]), 200);
        } else {
          const msg: Message = { id: (Date.now() + 1).toString(), sender: 'ai', content: `"${maybeTopic.title}" is not marked complete yet.`, timestamp: new Date() };
          setTimeout(() => setMessages(prev => [...prev, msg]), 200);
        }
        return;
      }
      if (wantsComplete || !already) {
        if (!already) {
          toggleTopicCompletion(maybeTopic.id);
          const update: StudyUpdate = {
            id: `update-${Date.now()}`,
            userId: currentUser.id,
            courseId: course.id,
            date: new Date().toISOString(),
            content: `Completed ${maybeTopic.title}.`,
            verified: false,
          };
          const key = `study_updates_${currentUser.id}`;
          const local = JSON.parse(localStorage.getItem(key) || '[]');
          const next = [update, ...local];
          localStorage.setItem(key, JSON.stringify(next));
          const ack: Message = { id: (Date.now() + 1).toString(), sender: 'ai', content: `Marked "${maybeTopic.title}" as complete and recorded your update.`, timestamp: new Date() };
          setTimeout(() => setMessages(prev => [...prev, ack]), 200);
        } else {
          const msg: Message = { id: (Date.now() + 1).toString(), sender: 'ai', content: `"${maybeTopic.title}" is already marked complete.`, timestamp: new Date() };
          setTimeout(() => setMessages(prev => [...prev, msg]), 200);
        }
        return;
      }
    }

    // Course-aware response
    setTimeout(() => {
      let content: string;
      const info = getNextTopicInfo();
      if (info.state === 'no-course') {
        content = 'Please select a course to continue.';
      } else if (info.state === 'all-complete') {
        content = `Fantastic! You have completed all topics in ${course.title}. Consider revising or exploring advanced materials next.`;
      } else if (info.state === 'missed' && info.topic) {
        content = `You missed an earlier topic: "${info.topic.title}". Please go through it before moving ahead.`;
      } else if (info.state === 'next' && info.topic) {
        content = `Next up: "${info.topic.title}". When you finish it, mark it complete and I'll guide you to the following topic.`;
      } else {
        content = mockAIResponses[Math.floor(Math.random() * mockAIResponses.length)];
      }
      const aiResponse: Message = { id: (Date.now() + 1).toString(), sender: 'ai', content, timestamp: new Date() };
      setMessages((prev) => [...prev, aiResponse]);
    }, 600);
  };

  const handleSubmitUpdate = () => {
    if (!studyUpdate.trim()) {
      toast.error('Please enter your study update');
      return;
    }

    if (course) {
      const update: StudyUpdate = {
        id: `update-${Date.now()}`,
        userId: currentUser.id,
        courseId: course.id,
        date: new Date().toISOString(),
        content: studyUpdate.trim(),
        verified: false,
      };
      const key = `study_updates_${currentUser.id}`;
      const local = JSON.parse(localStorage.getItem(key) || '[]');
      const next = [update, ...local];
      localStorage.setItem(key, JSON.stringify(next));
    }

    toast.success('Study update submitted successfully!');
    setStudyUpdate('');

    // Add AI acknowledgment
    const aiResponse: Message = {
      id: Date.now().toString(),
      sender: 'ai',
      content: `Great work! I've recorded your study update. Keep up the excellent progress! Remember, if you don't submit an update by 7 PM, you'll receive an email reminder.`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, aiResponse]);
  };

  const toggleTopicCompletion = (topicId: string) => {
    if (!course) return;
    let next: string[];
    if (completedTopics.includes(topicId)) {
      next = completedTopics.filter((id) => id !== topicId);
      toast.info('Topic marked as incomplete');
    } else {
      next = [...completedTopics, topicId];
      toast.success('Topic marked as complete!');
    }
    setCompletedTopics(next);
    const uid = currentUser.id;
    // Persist completed topics
    localStorage.setItem(`topics_${uid}_${course.id}`, JSON.stringify(next));
    // Persist computed progress for Admin/User dashboards
    const covered = next.length;
    const total = course.totalTopics;
    const pct = Math.round((covered / total) * 100);
    const progress = {
      userId: uid,
      courseId: course.id,
      coveredTopics: covered,
      totalTopics: total,
      percentage: pct,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(`progress_${uid}_${course.id}`, JSON.stringify(progress));

    // Provide immediate guidance
    const info = getNextTopicInfo();
    let content: string | undefined;
    if (info.state === 'all-complete') {
      content = `Great work! You completed all topics in ${course.title}.`;
    } else if (info.state === 'missed' && info.topic) {
      content = `You still need to complete: "${info.topic.title}" before moving on.`;
    } else if (info.state === 'next' && info.topic) {
      content = `Proceed to: "${info.topic.title}".`;
    }
    if (content) {
      const aiResponse: Message = { id: (Date.now() + 2).toString(), sender: 'ai', content, timestamp: new Date() };
      setMessages((prev) => [...prev, aiResponse]);
    }
  };

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No course selected</p>
            <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = Math.round((completedTopics.length / course.totalTopics) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{course.title}</h1>
              <p className="text-sm text-muted-foreground">AI Tutor Session</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Course Topics */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Course Topics</CardTitle>
              <CardDescription>Track your progress through the course</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ProgressBar percentage={progress} />
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-2">
                  {course.topics.map((topic: Topic, index: number) => {
                    const isCompleted = completedTopics.includes(topic.id);
                    return (
                      <div
                        key={topic.id}
                        className="flex items-start gap-2 p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => toggleTopicCompletion(topic.id)}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                            {index + 1}. {topic.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{topic.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Main Content - Chat */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bot className="h-6 w-6 text-blue-600" />
                <div>
                  <CardTitle>AI Tutor Chat</CardTitle>
                  <CardDescription>Get personalized study recommendations using RAG technology</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Chat Messages */}
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {message.sender === 'ai' && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-blue-600 text-white">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.sender === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p className="text-xs mt-1 opacity-70">
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      {message.sender === 'user' && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-purple-600 text-white">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Ask your AI tutor anything..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button onClick={handleSendMessage}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              {/* Daily Study Update */}
              <Card className="border-2 border-blue-200 bg-blue-50/50">
                <CardHeader>
                  <CardTitle className="text-base">Daily Study Update</CardTitle>
                  <CardDescription>Submit your progress to avoid 7 PM email reminder</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea
                    placeholder="What did you study today? Be specific about topics covered..."
                    value={studyUpdate}
                    onChange={(e) => setStudyUpdate(e.target.value)}
                    rows={3}
                  />
                  <Button onClick={handleSubmitUpdate} className="w-full">
                    Submit Daily Update
                  </Button>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
