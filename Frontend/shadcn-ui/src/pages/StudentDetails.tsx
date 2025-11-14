import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProgressBar from "@/components/ProgressBar";
import { mockUsers, getUserCourses, mockProgress, getCourseProgress, mockStudyUpdates, mockCourses, type User, type StudyUpdate, type Course, type Progress } from "@/lib/mockData";
import { Pencil, Save } from "lucide-react";
import { useUser } from "@clerk/clerk-react";

export default function StudentDetails() {
  const location = useLocation();
  const { user } = useUser();
  const adminEmail = (import.meta.env.VITE_DEV_ADMIN_EMAIL as string | undefined)?.toLowerCase();
  const viewerEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  const isAdmin = (user?.publicMetadata?.role as string) === "admin" || (!!adminEmail && viewerEmail === adminEmail);
  const fallback = mockUsers[0];
  const state = location.state as { student?: User } | null;
  const baseStudent = state?.student || fallback;
  const [displayName, setDisplayName] = useState(baseStudent.name);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(baseStudent.name);
  const student = { ...baseStudent, name: displayName };
  const enrollIds: string[] = (() => {
    const direct = student.enrolledCourses || [];
    if (direct.length) return direct;
    try {
      return JSON.parse(localStorage.getItem(`enroll_${student.id}`) || "[]");
    } catch {
      return [] as string[];
    }
  })();
  const courses: Course[] = enrollIds.length > 0 ? mockCourses.filter(c => enrollIds.includes(c.id)) : getUserCourses(student.id);

  const selectedCourseId = ((location.state as { courseId?: string } | null)?.courseId) || 'course-1';

  const getProgressMerged = (userId: string, courseId: string): Progress | undefined => {
    const local = typeof window !== 'undefined' ? localStorage.getItem(`progress_${userId}_${courseId}`) : null;
    if (local) {
      try { return JSON.parse(local) as Progress; } catch { /* noop */ }
    }
    return getCourseProgress(userId, courseId);
  };

  const studentProgress: Progress[] = courses
    .map(c => getProgressMerged(student.id, c.id))
    .filter(Boolean) as Progress[];
  const avgProgress = studentProgress.length > 0
    ? Math.round(studentProgress.reduce((acc, p) => acc + p.percentage, 0) / studentProgress.length)
    : 0;

  const getCompletedTopicIds = (userId: string, courseId: string): string[] => {
    try {
      return JSON.parse(localStorage.getItem(`topics_${userId}_${courseId}`) || "[]");
    } catch {
      return [] as string[];
    }
  };

  const [updates, setUpdates] = useState<StudyUpdate[]>([]);
  const [newUpdateContent, setNewUpdateContent] = useState("");
  const [newUpdateCourseId, setNewUpdateCourseId] = useState(courses[0]?.id || "");
  const [updatesCourseId, setUpdatesCourseId] = useState(selectedCourseId);
  const [verOverrides, setVerOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const saved = localStorage.getItem(`user_name_${student.id}`);
    if (saved) {
      setDisplayName(saved);
      setNameInput(saved);
    }
    const local = JSON.parse(localStorage.getItem(`study_updates_${student.id}`) || "[]");
    const initial = mockStudyUpdates.filter(u => u.userId === student.id);
    const all = [...initial, ...local];
    all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setUpdates(all);
    try {
      const ver = JSON.parse(localStorage.getItem(`study_update_verifications_${student.id}`) || "{}");
      setVerOverrides(ver && typeof ver === 'object' ? ver : {});
    } catch { setVerOverrides({}); }
  }, [student.id]);

  const saveName = () => {
    const v = nameInput.trim() || displayName;
    setDisplayName(v);
    localStorage.setItem(`user_name_${student.id}`, v);
    setEditingName(false);
  };

  const submitUpdate = () => {
    const c = newUpdateContent.trim();
    const courseId = newUpdateCourseId || courses[0]?.id || "";
    if (!c || !courseId) return;
    const update: StudyUpdate = {
      id: `update-${Date.now()}`,
      userId: student.id,
      courseId,
      date: new Date().toISOString(),
      content: c,
      verified: false,
    };
    const local = JSON.parse(localStorage.getItem(`study_updates_${student.id}`) || "[]");
    const next = [update, ...local];
    localStorage.setItem(`study_updates_${student.id}`, JSON.stringify(next));
    const merged = [update, ...updates];
    merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setUpdates(merged);
    setNewUpdateContent("");
  };

  const isVerified = (u: StudyUpdate) => {
    return (verOverrides[u.id] ?? u.verified) === true;
  };

  const toggleVerify = (u: StudyUpdate) => {
    const nextVal = !isVerified(u);
    // Update local list if present
    try {
      const key = `study_updates_${student.id}`;
      const local: StudyUpdate[] = JSON.parse(localStorage.getItem(key) || '[]');
      const idx = local.findIndex(x => x.id === u.id);
      if (idx >= 0) {
        local[idx].verified = nextVal;
        localStorage.setItem(key, JSON.stringify(local));
      }
    } catch { /* noop */ }
    // Persist override for mock or any update id
    const newMap = { ...verOverrides, [u.id]: nextVal };
    setVerOverrides(newMap);
    localStorage.setItem(`study_update_verifications_${student.id}`, JSON.stringify(newMap));
    // Reflect in UI list immediately
    setUpdates(prev => prev.map(x => x.id === u.id ? { ...x, verified: nextVal } : x));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {selectedCourseId !== 'course-1' && selectedCourseId !== 'course-2' && (
          <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-blue-600 text-white text-lg">
                  {student.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  {editingName ? (
                    <Input value={nameInput} onChange={(e) => setNameInput(e.target.value)} className="max-w-xs" />
                  ) : (
                    <CardTitle>{student.name}</CardTitle>
                  )}
                  {editingName ? (
                    <Button variant="outline" size="sm" onClick={saveName}>
                      <Save className="h-4 w-4 mr-1" />
                      Save
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setEditingName(true)}>
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit Name
                    </Button>
                  )}
                </div>
                <CardDescription>{student.email}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Badge variant="secondary">{courses.length} Enrolled Courses</Badge>
            <Badge variant={avgProgress >= 70 ? "default" : "secondary"}>{avgProgress}% Avg. Progress</Badge>
          </CardContent>
        </Card>
        )}

        <div className="space-y-4">
          {courses.filter(c => c.id === selectedCourseId).map((course) => {
            const progress = getProgressMerged(student.id, course.id);
            const covered = progress?.coveredTopics ?? 0;
            const total = progress?.totalTopics ?? course.totalTopics;
            const pct = progress?.percentage ?? (Math.round((covered / total) * 100) || 0);
            const doneIds = getCompletedTopicIds(student.id, course.id);
            const doneTopics = course.topics.filter(t => doneIds.includes(t.id)).slice(0, 5);
            return (
              <Card key={course.id} className="">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-base">{course.title}</CardTitle>
                    <CardDescription>
                      {covered}/{total} topics
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <ProgressBar percentage={pct} />
                  {doneTopics.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-muted-foreground">Completed topics</p>
                      <div className="flex flex-wrap gap-2">
                        {doneTopics.map(t => (
                          <Badge key={t.id} variant="secondary">{t.title}</Badge>
                        ))}
                        {doneIds.length > doneTopics.length && (
                          <Badge variant="secondary">+{doneIds.length - doneTopics.length} more</Badge>
                        )}
                      </div>
                    </div>
                  )}
                  {/* Image gallery for Introduction to Machine Learning */}
                  <div className="mt-4 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(() => {
                        type NavState = { images?: string[] } | null;
                        const stateImgs = (location.state as NavState)?.images;
                        let imgs: string[] = [];
                        try {
                          const key = `course_images_${student.id}_${course.id}`;
                          const stored = JSON.parse(localStorage.getItem(key) || '[]');
                          imgs = Array.isArray(stored) ? stored : [];
                        } catch { /* noop */ }
                        if (stateImgs && stateImgs.length) imgs = stateImgs;
                        const show = imgs.slice(0, Math.min(2, imgs.length));
                        return show.length > 0
                          ? show.map((src, idx) => (
                              <img key={idx} src={src} alt={`study-${idx+1}`} className="w-full h-40 object-cover rounded-md border" />
                            ))
                          : null;
                      })()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        {!isAdmin && selectedCourseId !== 'course-1' && selectedCourseId !== 'course-2' && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Daily Study Update</CardTitle>
              <CardDescription>Submit your progress to avoid 7 PM email reminder</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select value={newUpdateCourseId} onValueChange={(v) => setNewUpdateCourseId(v)}>
                <SelectTrigger className="w-full max-w-sm">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                placeholder="What did you study today? Be specific about topics covered..."
                value={newUpdateContent}
                onChange={(e) => setNewUpdateContent(e.target.value)}
              />
              <Button onClick={submitUpdate}>Submit Daily Update</Button>
            </CardContent>
          </Card>
        )}
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Updates</CardTitle>
              {isAdmin && courses.length > 0 && (
                <Select value={updatesCourseId} onValueChange={(v) => setUpdatesCourseId(v)}>
                  <SelectTrigger className="w-[260px]">
                    <SelectValue placeholder="Filter by course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {updates.filter(u => u.courseId === updatesCourseId).length === 0 ? (
              <p className="text-sm text-muted-foreground">No updates yet.</p>
            ) : (
              updates
                .filter(u => u.courseId === updatesCourseId)
                .map(u => {
                  const course = courses.find(c => c.id === u.courseId) || { title: u.courseId };
                  const dt = new Date(u.date);
                  return (
                    <div key={u.id} className="border rounded-md p-3">
                    <div className="flex justify-end text-sm">
                      <span className="text-muted-foreground">{dt.toLocaleString()}</span>
                    </div>
                    <p className="mt-2 text-sm">{u.content}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={isVerified(u) ? "default" : "secondary"}>{isVerified(u) ? "Verified" : "Unverified"}</Badge>
                      {isAdmin && (
                        <Button size="sm" variant="outline" onClick={() => toggleVerify(u)}>
                          {isVerified(u) ? 'Unverify' : 'Mark Verified'}
                        </Button>
                      )}
                    </div>
                  </div>
                  );
                })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
