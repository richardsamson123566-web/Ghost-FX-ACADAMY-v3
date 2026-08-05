import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Lock, FileText, Download, Bookmark, Clock, ArrowLeft, ChevronRight, Award, Eye, Video, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { Course, Lesson, CourseResource } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface CourseViewerProps {
  onBack?: () => void;
  onLessonCompleted?: () => void;
}

export const CourseViewer: React.FC<CourseViewerProps> = ({ onBack, onLessonCompleted }) => {
  const { user, refreshUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<CourseResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [completedList, setCompletedList] = useState<string[]>(user?.completedLessons || []);
  const [bookmarkedList, setBookmarkedList] = useState<string[]>(user?.bookmarkedLessons || []);
  const [activeResourceModal, setActiveResourceModal] = useState<CourseResource | null>(null);

  const isVipUser = user?.isVip || user?.paymentStatus === 'approved' || user?.role === 'admin';

  useEffect(() => {
    const fetchCoursesAndResources = async () => {
      try {
        const [cRes, rRes] = await Promise.all([
          api.getCourses(),
          api.getCourseResources()
        ]);
        setCourses(cRes.courses || []);
        setResources(rRes.resources || []);
        if (cRes.courses?.[0]?.modules?.[0]?.lessons?.[0]) {
          const firstLesson = cRes.courses[0].modules[0].lessons[0];
          setSelectedLesson(firstLesson);
          api.recordRecentlyViewed(firstLesson.id).catch(() => {});
        }
      } catch (err) {
        console.error('Failed to load courses or resources:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoursesAndResources();
  }, []);

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    api.recordRecentlyViewed(lesson.id).catch(() => {});
  };

  const handleToggleComplete = async (lessonId: string) => {
    try {
      const res = await api.markLessonComplete(lessonId);
      setCompletedList(res.completedLessons || []);
      await refreshUser();
      if (onLessonCompleted) onLessonCompleted();
    } catch (err) {
      console.error('Failed to mark complete:', err);
    }
  };

  const handleToggleBookmark = async (lessonId: string) => {
    try {
      const res = await api.toggleBookmarkLesson(lessonId);
      setBookmarkedList(res.bookmarkedLessons || []);
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-[#25F431]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#25F431]"></div>
      </div>
    );
  }

  const activeCourse = courses[0];
  const allLessons = activeCourse?.modules?.flatMap(m => m.lessons) || [];
  const completedCount = completedList.length;
  const progressPercent = Math.min(100, Math.round((completedCount / (allLessons.length || 1)) * 100));

  return (
    <div className="space-y-6 text-white">
      
      {/* Header & Overall Progress */}
      <div className="bg-[#091109]/90 border border-[#25F431]/40 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 backdrop-blur-md">
        <div>
          <span className="text-[10px] font-mono text-[#25F431] uppercase tracking-wider block mb-1 font-bold">
            VIP MASTERCLASS CURRICULUM
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-serif">{activeCourse?.title}</h2>
          <p className="text-xs text-neutral-300 mt-1">{activeCourse?.subtitle}</p>
        </div>

        {/* Course Completion Bar */}
        <div className="bg-[#060906] border border-[#25F431]/30 p-4 rounded-2xl min-w-[240px] space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-neutral-300">Course Progress</span>
            <span className="text-[#25F431] font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-[#091109] rounded-full overflow-hidden border border-[#25F431]/30">
            <div
              className="h-full bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="text-[10px] text-neutral-400 text-right">
            {completedCount} of {allLessons.length} Lessons Completed
          </div>
        </div>
      </div>

      {/* Main Video Player & Lesson Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Main Active Video Player */}
        <div className="lg:col-span-2 space-y-4">
          
          {selectedLesson ? (
            <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
              
              {/* HTML5 Video Player */}
              <div className="aspect-video bg-black relative border-b border-[#25F431]/30">
                {selectedLesson.videoUrl ? (
                  <video
                    key={selectedLesson.id}
                    src={selectedLesson.videoUrl}
                    controls
                    controlsList="nodownload"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs">
                    Video content locked or unavailable.
                  </div>
                )}
              </div>

              {/* Lesson Metadata Controls */}
              <div className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#25F431]/20">
                  <div>
                    <span className="text-[10px] font-mono text-[#25F431] uppercase font-bold">
                      Duration: {selectedLesson.duration}
                    </span>
                    <h3 className="text-lg font-bold text-white font-serif">{selectedLesson.title}</h3>
                  </div>

                  <div className="flex items-center space-x-3">
                    {/* Bookmark Button */}
                    <button
                      onClick={() => handleToggleBookmark(selectedLesson.id)}
                      className={`p-2.5 rounded-xl border transition-colors ${
                        bookmarkedList.includes(selectedLesson.id)
                          ? 'bg-[#25F431]/20 border-[#25F431] text-[#25F431]'
                          : 'bg-[#060906] border-[#25F431]/30 text-neutral-300 hover:text-white'
                      }`}
                      title="Bookmark Lesson"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>

                    {/* Mark Complete Button */}
                    <button
                      onClick={() => handleToggleComplete(selectedLesson.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        completedList.includes(selectedLesson.id)
                          ? 'bg-[#25F431]/20 border border-[#25F431] text-white'
                          : 'bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black hover:brightness-110 shadow-lg shadow-[#25F431]/20'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {completedList.includes(selectedLesson.id) ? 'Completed' : 'Mark As Completed'}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  {selectedLesson.description}
                </p>

                {/* PDF Attachments */}
                {selectedLesson.pdfResources && selectedLesson.pdfResources.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <h4 className="text-xs font-bold text-[#25F431] uppercase font-mono flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Downloadable Lesson Resources
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedLesson.pdfResources.map((pdf, idx) => (
                        <div
                          key={idx}
                          className="bg-[#060906] border border-[#25F431]/30 p-3 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div className="truncate pr-2">
                            <span className="font-bold text-white block truncate">{pdf.name}</span>
                            <span className="text-[10px] text-neutral-400">{pdf.size} PDF</span>
                          </div>
                          <a
                            href={pdf.url && pdf.url !== '#' ? pdf.url : '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={pdf.name}
                            onClick={(e) => {
                              if (!pdf.url || pdf.url === '#') {
                                e.preventDefault();
                                alert(`Sample PDF Resource: "${pdf.name}". In production, this opens the uploaded file or link.`);
                              }
                            }}
                            className="p-2 rounded-lg bg-[#091109] text-[#25F431] hover:bg-[#25F431]/20 border border-[#25F431]/30 shrink-0 flex items-center justify-center"
                            title="Download PDF Resource"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attached Course Resources (PDFs & Videos) */}
                <div className="pt-4 space-y-3 border-t border-[#25F431]/20">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#25F431] uppercase font-mono flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#25F431]" /> Attached Module Resources (PDFs & MP4 Masterclass Videos)
                    </h4>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {resources.length} Available Files
                    </span>
                  </div>

                  {resources.length === 0 ? (
                    <p className="text-xs text-neutral-400 italic bg-[#060906] p-3 rounded-xl border border-neutral-900">
                      No additional module attachments uploaded yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {resources.map((resItem) => {
                        const isLocked = resItem.requiresVip && !isVipUser;

                        return (
                          <div
                            key={resItem.id}
                            className={`p-3 rounded-xl border flex flex-col justify-between text-xs space-y-2 transition-all ${
                              isLocked
                                ? 'bg-neutral-950 border-neutral-800 opacity-80'
                                : 'bg-[#060906] border-[#25F431]/30 hover:border-[#25F431]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className={`p-2 rounded-xl ${resItem.type === 'pdf' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-blue-950 text-blue-400 border border-blue-800'}`}>
                                  {resItem.type === 'pdf' ? <FileText className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                                </div>
                                <div className="truncate">
                                  <span className="font-bold text-white block truncate">{resItem.title}</span>
                                  <span className="text-[10px] text-neutral-400 block font-mono">
                                    {resItem.moduleTitle || resItem.moduleId}
                                  </span>
                                </div>
                              </div>

                              {isLocked ? (
                                <span className="px-2 py-0.5 rounded-full bg-red-950/80 text-red-300 border border-red-800 text-[9px] font-mono font-bold flex items-center gap-1 shrink-0">
                                  <Lock className="w-3 h-3 text-red-400" /> VIP Only
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 text-[9px] font-mono font-bold shrink-0">
                                  Unlocked
                                </span>
                              )}
                            </div>

                            {resItem.description && (
                              <p className="text-[11px] text-neutral-400 line-clamp-1 italic">
                                {resItem.description}
                              </p>
                            )}

                            <div className="flex items-center justify-between pt-1 border-t border-neutral-900">
                              <span className="text-[10px] text-neutral-400 font-mono">{resItem.fileSize || '2.5 MB'}</span>

                              {isLocked ? (
                                <button
                                  onClick={() => alert('VIP Tier Resource Locked!\n\nThis course material is exclusive to approved VIP students. Please complete your bank transfer payment and upload your receipt in the dashboard for instant approval.')}
                                  className="px-3 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 text-[10px] font-mono font-bold flex items-center gap-1 hover:text-white"
                                >
                                  <Lock className="w-3 h-3 text-[#ffd700]" /> Unlock
                                </button>
                              ) : resItem.type === 'video' ? (
                                <button
                                  onClick={() => setActiveResourceModal(resItem)}
                                  className="px-3 py-1 rounded-lg bg-[#25F431] text-black font-extrabold text-[10px] flex items-center gap-1 hover:brightness-110 shadow-md shadow-[#25F431]/20"
                                >
                                  <Play className="w-3 h-3 fill-black text-black" /> Watch Video
                                </button>
                              ) : (
                                <button
                                  onClick={() => setActiveResourceModal(resItem)}
                                  className="px-3 py-1 rounded-lg bg-[#25F431]/20 border border-[#25F431] text-[#25F431] font-bold text-[10px] flex items-center gap-1 hover:bg-[#25F431]/30"
                                >
                                  <Download className="w-3 h-3" /> View / Download PDF
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

            </div>
          ) : null}

        </div>

        {/* Right Col: Course Modules Sidebar */}
        <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-4 shadow-xl space-y-4 max-h-[800px] overflow-y-auto backdrop-blur-md">
          <h3 className="text-sm font-bold font-serif text-[#25F431] uppercase tracking-wider p-2 border-b border-[#25F431]/20">
            Course Curriculum Modules
          </h3>

          <div className="space-y-4">
            {activeCourse?.modules?.map((mod, modIdx) => {
              const modResources = resources.filter(r => r.moduleId === mod.id);

              return (
                <div key={mod.id} className="space-y-2">
                  <div className="bg-[#060906] p-2.5 rounded-xl border border-[#25F431]/30 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-mono text-[#25F431] uppercase font-bold">
                        Module {modIdx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-white font-serif">{mod.title}</h4>
                    </div>
                    {modResources.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#25F431]/20 border border-[#25F431]/40 text-[9px] font-mono font-bold text-[#25F431]">
                        {modResources.length} Resources
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 pl-2">
                    {mod.lessons.map((les) => {
                      const isSelected = selectedLesson?.id === les.id;
                      const isDone = completedList.includes(les.id);

                      return (
                        <button
                          key={les.id}
                          onClick={() => handleSelectLesson(les)}
                          className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition-all ${
                            isSelected
                              ? 'bg-[#25F431]/20 border border-[#25F431] text-white font-bold'
                              : 'bg-[#060906]/60 hover:bg-[#060906] border border-[#25F431]/20 text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <Play className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#25F431] fill-[#25F431]' : 'text-neutral-500'}`} />
                            <span className="truncate">{les.title}</span>
                          </div>

                          {isDone && (
                            <CheckCircle2 className="w-4 h-4 text-[#25F431] shrink-0 ml-2" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Student Resource Viewer Modal (PDF / Video) */}
      {activeResourceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#091109] border-2 border-[#25F431]/40 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 border-b border-[#25F431]/30 flex items-center justify-between bg-[#060906]">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${activeResourceModal.type === 'pdf' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-blue-950 text-blue-400 border border-blue-800'}`}>
                  {activeResourceModal.type === 'pdf' ? <FileText className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white font-serif">{activeResourceModal.title}</h3>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {activeResourceModal.moduleTitle || activeResourceModal.moduleId} • {activeResourceModal.fileSize || 'Attached Resource'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveResourceModal(null)}
                className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors text-xs font-mono font-bold"
              >
                ✕ Close
              </button>
            </div>

            {/* Modal Content / Player */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center justify-center bg-black/50 space-y-4">
              {activeResourceModal.type === 'video' ? (
                <div className="w-full space-y-3">
                  <video
                    src={activeResourceModal.url}
                    controls
                    autoPlay
                    className="w-full rounded-2xl max-h-[500px] bg-black border border-[#25F431]/30 shadow-2xl object-contain"
                  />
                  <p className="text-xs text-neutral-400 text-center font-mono">
                    High-Definition Masterclass Video Playing directly inside Student Portal
                  </p>
                </div>
              ) : (
                <div className="w-full h-[550px] space-y-3 flex flex-col">
                  {activeResourceModal.url.startsWith('data:application/pdf') || activeResourceModal.url.endsWith('.pdf') ? (
                    <iframe
                      src={activeResourceModal.url}
                      className="w-full h-full rounded-2xl border border-[#25F431]/30 bg-white"
                      title={activeResourceModal.title}
                    />
                  ) : (
                    <div className="bg-[#060906] border border-[#25F431]/30 rounded-2xl p-8 text-center space-y-4 my-auto">
                      <FileText className="w-12 h-12 text-[#25F431] mx-auto" />
                      <div>
                        <h4 className="text-base font-bold text-white font-serif">{activeResourceModal.title}</h4>
                        <p className="text-xs text-neutral-400 mt-1">PDF document stream or download file link is active.</p>
                      </div>
                      <a
                        href={activeResourceModal.url}
                        target="_blank"
                        rel="noreferrer"
                        download={activeResourceModal.title}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#25F431] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
                      >
                        <Download className="w-4 h-4" /> Download / View Full PDF Document
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
