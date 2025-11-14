import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  BookOpen,
  Clock,
  Zap,
  CheckCircle2,
  Lock as LockIcon,
  PlayCircle,
} from "lucide-react";

export default function Lessons() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: lessons, isLoading } = useQuery({
    queryKey: ["/api/lessons"],
    enabled: isAuthenticated,
  });

  const { data: userProgress } = useQuery({
    queryKey: ["/api/progress"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="w-64 h-10 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'password_hygiene':
        return '🔐';
      case 'phishing_awareness':
        return '🎣';
      case 'social_engineering':
        return '🧠';
      case 'device_security':
        return '📱';
      case 'privacy':
        return '🔒';
      case 'two_factor_auth':
        return '🔑';
      default:
        return '📚';
    }
  };

  const getLessonProgress = (lessonId: string) => {
    if (!userProgress) return null;
    return userProgress.find((p: any) => p.lessonId === lessonId);
  };

  const isLessonLocked = (lesson: any) => {
    if (!lesson.prerequisiteId) return false;
    if (!userProgress) return true;
    const prereqProgress = userProgress.find((p: any) => p.lessonId === lesson.prerequisiteId);
    return !prereqProgress?.isCompleted;
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Lessons
              </h1>
              <p className="text-muted-foreground">
                Master cybersecurity through interactive story-driven lessons
              </p>
            </div>
          </div>

          {userProgress && (
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="text-muted-foreground font-mono">
                  {userProgress.filter((p: any) => p.isCompleted).length} / {lessons?.length || 0} completed
                </span>
              </div>
              <Progress
                value={lessons ? (userProgress.filter((p: any) => p.isCompleted).length / lessons.length) * 100 : 0}
                className="h-2"
                data-testid="progress-overall"
              />
            </div>
          )}
        </div>

        {/* Lessons Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : lessons && lessons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons.map((lesson: any) => {
              const progress = getLessonProgress(lesson.id);
              const isLocked = isLessonLocked(lesson);
              const isCompleted = progress?.isCompleted;

              return (
                <Card
                  key={lesson.id}
                  className={`border-card-border overflow-hidden ${!isLocked ? 'hover-elevate' : 'opacity-60'}`}
                  data-testid={`card-lesson-${lesson.id}`}
                >
                  <CardHeader className="p-0">
                    <div className="relative h-40 bg-gradient-to-br from-primary/20 via-primary/10 to-accent/10 flex items-center justify-center">
                      <span className="text-6xl">{getCategoryIcon(lesson.category)}</span>
                      {isCompleted && (
                        <div className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 bg-green-500 rounded-full">
                          <CheckCircle2 className="w-5 h-5 text-white" />
                        </div>
                      )}
                      {isLocked && (
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
                          <div className="text-center">
                            <LockIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground font-medium">Locked</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-2">
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {lesson.durationMinutes} min
                      </Badge>
                      <Badge variant="secondary" className="text-xs font-mono">
                        <Zap className="w-3 h-3 mr-1" />
                        +{lesson.xpReward} XP
                      </Badge>
                    </div>

                    {progress && !isCompleted && progress.currentStep > 0 && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">In Progress</span>
                          <span className="text-muted-foreground">{Math.round((progress.currentStep / 5) * 100)}%</span>
                        </div>
                        <Progress value={(progress.currentStep / 5) * 100} className="h-1" />
                      </div>
                    )}

                    <Link href={isLocked ? '#' : `/lessons/${lesson.id}`}>
                      <Button
                        className="w-full"
                        disabled={isLocked}
                        data-testid={`button-start-lesson-${lesson.id}`}
                      >
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Review Lesson
                          </>
                        ) : progress?.currentStep > 0 ? (
                          <>
                            <PlayCircle className="w-4 h-4 mr-2" />
                            Continue
                          </>
                        ) : (
                          <>
                            <PlayCircle className="w-4 h-4 mr-2" />
                            Start Lesson
                          </>
                        )}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No lessons available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
