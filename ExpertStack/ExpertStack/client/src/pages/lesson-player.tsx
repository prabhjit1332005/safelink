import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useRoute } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { AchievementToast } from "@/components/achievement-toast";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trophy,
} from "lucide-react";

export default function LessonPlayer() {
  const [, params] = useRoute("/lessons/:id");
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [achievement, setAchievement] = useState<any>(null);

  const lessonId = params?.id;

  const { data: lesson, isLoading } = useQuery({
    queryKey: ["/api/lessons", lessonId],
    enabled: !!lessonId && isAuthenticated,
  });

  const { data: progress } = useQuery({
    queryKey: ["/api/progress", lessonId],
    enabled: !!lessonId && isAuthenticated,
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", `/api/progress/${lessonId}`, data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      
      if (data.achievement) {
        setAchievement(data.achievement);
      }
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save progress. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (progress) {
      setCurrentStep(progress.currentStep || 0);
    }
  }, [progress]);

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

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Skeleton className="w-full h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">Lesson not found</p>
          <Button onClick={() => setLocation("/lessons")} data-testid="button-back-to-lessons">
            Back to Lessons
          </Button>
        </div>
      </div>
    );
  }

  const scenarios = lesson.content?.story?.scenarios || [];
  const currentScenario = scenarios[currentStep];
  const isLastStep = currentStep === scenarios.length - 1;
  const isCompleted = progress?.isCompleted;

  const handleNext = () => {
    if (currentScenario?.interactive) {
      if (!selectedChoice) {
        toast({
          title: "Please make a selection",
          description: "Choose an option to continue",
          variant: "destructive",
        });
        return;
      }
      if (!showFeedback) {
        setShowFeedback(true);
        return;
      }
    }

    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    setSelectedChoice(null);
    setShowFeedback(false);

    updateProgressMutation.mutate({ 
      currentStep: nextStep,
      isCompleted: nextStep >= scenarios.length,
    });
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setSelectedChoice(null);
      setShowFeedback(false);
    }
  };

  const handleComplete = () => {
    updateProgressMutation.mutate({
      currentStep: scenarios.length,
      isCompleted: true,
    });
    
    setTimeout(() => {
      setLocation("/lessons");
    }, 2000);
  };

  const handleChoiceSelect = (choiceId: string) => {
    setSelectedChoice(choiceId);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setLocation("/lessons")}
            data-testid="button-back"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Lessons
          </Button>
          <Badge variant="secondary" className="text-sm font-mono">
            Step {currentStep + 1} of {scenarios.length}
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <Progress
            value={((currentStep + 1) / scenarios.length) * 100}
            className="h-2"
            data-testid="progress-lesson"
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{lesson.title}</span>
            <span>{Math.round(((currentStep + 1) / scenarios.length) * 100)}% complete</span>
          </div>
        </div>

        {/* Main Content */}
        {currentScenario ? (
          <Card className="border-card-border">
            <CardHeader className="border-b border-card-border">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-foreground">
                  {lesson.content?.story?.title}
                </h2>
                <Badge variant="outline" className="font-mono">
                  +{lesson.xpReward} XP
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              {/* Narrative */}
              <div className="prose prose-lg max-w-none">
                <p className="text-lg text-foreground leading-relaxed">
                  {currentScenario.narrative}
                </p>
              </div>

              {/* Teaching Point */}
              {currentScenario.teachingPoint && (
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wide">
                    💡 Key Insight
                  </h3>
                  <p className="text-foreground">
                    {currentScenario.teachingPoint}
                  </p>
                </div>
              )}

              {/* Example */}
              {currentScenario.example && (
                <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
                  <h3 className="text-sm font-semibold text-accent-foreground mb-2 uppercase tracking-wide">
                    📝 Example
                  </h3>
                  <p className="text-foreground font-mono text-sm">
                    {currentScenario.example}
                  </p>
                </div>
              )}

              {/* Interactive Choice */}
              {currentScenario.interactive && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-foreground">
                    {currentScenario.interactive.question}
                  </h3>
                  <div className="space-y-3">
                    {currentScenario.interactive.options.map((option: any) => {
                      const isCorrect = option.id === currentScenario.interactive.correctAnswer;
                      const isSelected = selectedChoice === option.id;
                      const showResult = showFeedback && isSelected;

                      return (
                        <div
                          key={option.id}
                          onClick={() => !showFeedback && handleChoiceSelect(option.id)}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            isSelected
                              ? showResult && isCorrect
                                ? 'border-green-500 bg-green-50 dark:bg-green-950/20'
                                : showResult && !isCorrect
                                ? 'border-red-500 bg-red-50 dark:bg-red-950/20 animate-shake'
                                : 'border-primary bg-primary/5'
                              : 'border-border hover-elevate'
                          }`}
                          data-testid={`option-${option.id}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`flex items-center justify-center w-6 h-6 rounded-full border-2 flex-shrink-0 ${
                              isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'
                            }`}>
                              {showResult && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                              {showResult && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                              {!showResult && <span className="text-xs font-bold">{option.id.toUpperCase()}</span>}
                            </div>
                            <div className="flex-1">
                              <p className="text-foreground font-medium">{option.text}</p>
                              {showResult && isSelected && (
                                <p className={`text-sm mt-2 ${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                                  {option.feedback}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Consequence */}
              {currentScenario.consequence && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <h3 className="text-sm font-semibold text-destructive mb-2 uppercase tracking-wide">
                    ⚠️ Consequence
                  </h3>
                  <p className="text-foreground">
                    {currentScenario.consequence}
                  </p>
                </div>
              )}

              {/* Outcome */}
              {currentScenario.outcome && (
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
                  <h3 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2 uppercase tracking-wide">
                    ✅ Outcome
                  </h3>
                  <p className="text-foreground">
                    {currentScenario.outcome}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-card-border">
            <CardContent className="p-12 text-center space-y-6">
              <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full mx-auto">
                <Trophy className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-4">
                  Lesson Complete! 🎉
                </h2>
                <p className="text-lg text-muted-foreground mb-6">
                  {lesson.content?.story?.conclusion}
                </p>
              </div>
              {lesson.content?.story?.keyTakeaways && (
                <div className="max-w-2xl mx-auto text-left">
                  <h3 className="text-xl font-semibold text-foreground mb-3">Key Takeaways:</h3>
                  <ul className="space-y-2">
                    {lesson.content.story.keyTakeaways.map((takeaway: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-foreground">{takeaway}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Button
                size="lg"
                onClick={handleComplete}
                className="mt-6"
                data-testid="button-complete-lesson"
              >
                Complete Lesson
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        {currentScenario && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            <Button
              onClick={handleNext}
              disabled={updateProgressMutation.isPending}
              data-testid="button-next"
            >
              {isLastStep ? 'Finish' : 'Next'}
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>

      {/* Achievement Toast */}
      {achievement && (
        <AchievementToast
          title={achievement.title}
          description={achievement.description}
          xpGained={achievement.xpGained}
          onClose={() => setAchievement(null)}
        />
      )}
    </div>
  );
}
