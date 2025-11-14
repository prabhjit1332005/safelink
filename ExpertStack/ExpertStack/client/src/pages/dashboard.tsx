import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  BookOpen,
  Trophy,
  Flame,
  Zap,
  TrendingUp,
  ChevronRight,
  Award,
  Target,
  Lock,
} from "lucide-react";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/dashboard"],
    enabled: isAuthenticated,
  });

  const { data: recentBadges } = useQuery({
    queryKey: ["/api/badges/recent"],
    enabled: isAuthenticated,
  });

  const { data: recommendedLesson } = useQuery({
    queryKey: ["/api/lessons/recommended"],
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

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Skeleton className="w-32 h-32 rounded-full mx-auto" />
          <Skeleton className="w-48 h-6 mx-auto" />
          <Skeleton className="w-64 h-4 mx-auto" />
        </div>
      </div>
    );
  }

  const currentLevel = user.level || 1;
  const xpProgress = (user.xp % 100);
  const xpToNextLevel = 100;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-background to-accent/5 p-8 border border-border">
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  Welcome back, {user.firstName || 'Learner'}! 👋
                </h1>
                <p className="text-muted-foreground text-lg">
                  Continue your cybersecurity journey
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <span className="text-2xl font-bold font-mono text-foreground" data-testid="text-streak">
                      {user.streak}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Day Streak</p>
                </div>
                <div className="w-px h-12 bg-border"></div>
                <div className="text-center">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold font-mono text-foreground" data-testid="text-xp">
                      {user.xp}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Total XP</p>
                </div>
              </div>
            </div>

            {/* Level Progress */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Level {currentLevel}</span>
                <span className="text-muted-foreground font-mono">
                  {xpProgress} / {xpToNextLevel} XP
                </span>
              </div>
              <Progress value={xpProgress} className="h-3" data-testid="progress-level" />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Lessons Completed
              </CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="w-16 h-8" />
              ) : (
                <div className="text-3xl font-bold font-mono text-foreground" data-testid="text-lessons-completed">
                  {stats?.lessonsCompleted || 0}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalLessons ? `of ${stats.totalLessons} total` : 'Keep going!'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Quiz Accuracy
              </CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="w-16 h-8" />
              ) : (
                <div className="text-3xl font-bold font-mono text-foreground" data-testid="text-quiz-accuracy">
                  {stats?.quizAccuracy || 0}%
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalQuizzes ? `${stats.totalQuizzes} quizzes taken` : 'Start quizzing!'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Current Level
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono text-foreground" data-testid="text-current-level">
                {currentLevel}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {xpToNextLevel - xpProgress} XP to next level
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Badges Earned
              </CardTitle>
              <Award className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="w-16 h-8" />
              ) : (
                <div className="text-3xl font-bold font-mono text-foreground" data-testid="text-badges-earned">
                  {stats?.badgesEarned || 0}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalBadges ? `of ${stats.totalBadges} available` : 'Start collecting!'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recommended Lesson */}
          <div className="lg:col-span-2">
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Recommended for You
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recommendedLesson ? (
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-xl flex-shrink-0">
                        <Lock className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-semibold text-foreground mb-2">
                          {recommendedLesson.title}
                        </h3>
                        <p className="text-muted-foreground mb-3">
                          {recommendedLesson.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge variant="secondary" className="text-xs">
                            {recommendedLesson.durationMinutes} min
                          </Badge>
                          <Badge variant="secondary" className="text-xs font-mono">
                            +{recommendedLesson.xpReward} XP
                          </Badge>
                          <Badge variant="outline" className="text-xs capitalize">
                            {recommendedLesson.category?.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Link href={`/lessons/${recommendedLesson.id}`}>
                      <Button className="w-full" data-testid="button-start-recommended">
                        Start Lesson
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">No recommendations yet</p>
                    <Link href="/lessons">
                      <Button variant="outline" data-testid="button-browse-lessons">
                        Browse All Lessons
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Achievements */}
          <Card className="border-card-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                Recent Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentBadges && recentBadges.length > 0 ? (
                <div className="space-y-3">
                  {recentBadges.slice(0, 3).map((badge: any) => (
                    <div
                      key={badge.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
                        <Award className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {badge.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {badge.description}
                        </p>
                      </div>
                    </div>
                  ))}
                  <Link href="/profile">
                    <Button variant="outline" className="w-full" data-testid="button-view-all-badges">
                      View All Badges
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Complete lessons to earn badges!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/lessons">
            <Card className="border-card-border hover-elevate cursor-pointer" data-testid="card-browse-lessons">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Browse Lessons</h3>
                  <p className="text-sm text-muted-foreground">Explore all courses</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/password-lab">
            <Card className="border-card-border hover-elevate cursor-pointer" data-testid="card-password-lab">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Password Lab</h3>
                  <p className="text-sm text-muted-foreground">Test password strength</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/leaderboard">
            <Card className="border-card-border hover-elevate cursor-pointer" data-testid="card-leaderboard">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
                  <Trophy className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Leaderboard</h3>
                  <p className="text-sm text-muted-foreground">See top learners</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
