import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  User as UserIcon,
  Trophy,
  Zap,
  Flame,
  BookOpen,
  Target,
  Award,
  LogOut,
} from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: badges } = useQuery({
    queryKey: ["/api/badges/user"],
    enabled: isAuthenticated,
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats/profile"],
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
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <Skeleton className="w-full h-64 rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const userInitials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';
  const xpProgress = (user.xp % 100);
  const currentLevel = user.level || 1;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="border-card-border">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <Avatar className="w-32 h-32">
                <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || 'User'} />
                <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user.email || 'User'}
                </h1>
                {user.email && (
                  <p className="text-muted-foreground mb-4">{user.email}</p>
                )}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <Badge variant="secondary" className="text-sm">
                    <Zap className="w-3 h-3 mr-1" />
                    Level {currentLevel}
                  </Badge>
                  <Badge variant="secondary" className="text-sm font-mono">
                    {user.xp} XP
                  </Badge>
                  <Badge variant="secondary" className="text-sm">
                    <Flame className="w-3 h-3 mr-1" />
                    {user.streak} day streak
                  </Badge>
                  {user.isAdmin && (
                    <Badge variant="outline" className="text-sm border-primary text-primary">
                      Admin
                    </Badge>
                  )}
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log Out
              </Button>
            </div>

            {/* Level Progress */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress to Level {currentLevel + 1}</span>
                <span className="text-muted-foreground font-mono">
                  {xpProgress} / 100 XP
                </span>
              </div>
              <Progress value={xpProgress} className="h-3" data-testid="progress-profile" />
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Lessons Completed
              </CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono text-foreground">
                {stats?.lessonsCompleted || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalLessons ? `of ${stats.totalLessons} total` : 'Start learning!'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Quiz Score
              </CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono text-foreground">
                {stats?.quizAccuracy || 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalQuizzes ? `${stats.totalQuizzes} quizzes taken` : 'Take your first quiz!'}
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
              <div className="text-3xl font-bold font-mono text-foreground">
                {badges?.length || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Keep achieving!
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Badges */}
        <Card className="border-card-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              Earned Badges
            </CardTitle>
          </CardHeader>
          <CardContent>
            {badges && badges.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {badges.map((badge: any) => (
                  <div
                    key={badge.id}
                    className="p-4 rounded-lg bg-muted/50 border border-border text-center hover-elevate"
                    data-testid={`badge-${badge.id}`}
                  >
                    <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mx-auto mb-3">
                      <Award className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground mb-1">
                      {badge.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {badge.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Award className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground mb-2">No badges yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Complete lessons and quizzes to earn badges!
                </p>
                <Link href="/lessons">
                  <Button data-testid="button-start-learning">
                    Start Learning
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
