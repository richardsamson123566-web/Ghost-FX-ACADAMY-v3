import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Lock, FileText, Download, Bookmark, Clock, ArrowLeft, ChevronRight, Award } from 'lucide-react';
import { api } from '../../services/api';
import { Course, Lesson } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface CourseViewerProps {
  onBack?: () => void;
  onLessonCompleted?: () => void;
}

export const CourseViewer: React.FC<CourseViewerProps> = ({ onBack, onLessonCompleted }) => {
  const { user, refreshUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [completedList, setCompletedList] = useState<string[]>(user?.completedLessons || []);
  const [bookmarkedList, setBookmarkedList] = useState<string[]>(user?.bookmarkedLessons || []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.getCourses();
        setCourses(res.courses || []);
        if (res.courses?.[0]?.modules?.[0]?.lessons?.[0]) {
          const firstLesson = res.courses[0].modules[0].lessons[0];
          setSelectedLesson(firstLesson);
          api.recordRecentlyViewed(firstLesson.id).catch(() => {});
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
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
            {activeCourse?.modules?.map((mod, modIdx) => (
              <div key={mod.id} className="space-y-2">
                <div className="bg-[#060906] p-2.5 rounded-xl border border-[#25F431]/30">
                  <span className="text-[10px] font-mono text-[#25F431] uppercase font-bold">
                    Module {modIdx + 1}
                  </span>
                  <h4 className="text-xs font-bold text-white font-serif">{mod.title}</h4>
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
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
