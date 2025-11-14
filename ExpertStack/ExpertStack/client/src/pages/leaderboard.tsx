import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Trophy, Medal, Flame, Zap } from "lucide-react";

export default function Leaderboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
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

  const getMedalIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-orange-600" />;
    return null;
  };

  const getUserInitials = (u: any) => {
    return `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <Skeleton className="w-64 h-10" />
          <Skeleton className="w-full h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl">
            <Trophy className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Leaderboard
            </h1>
            <p className="text-muted-foreground">
              See who's leading the cybersecurity journey
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all-time" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="all-time" data-testid="tab-all-time">All Time</TabsTrigger>
            <TabsTrigger value="monthly" data-testid="tab-monthly">This Month</TabsTrigger>
            <TabsTrigger value="weekly" data-testid="tab-weekly">This Week</TabsTrigger>
          </TabsList>

          <TabsContent value="all-time" className="mt-6">
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle>Top Learners</CardTitle>
              </CardHeader>
              <CardContent>
                {leaderboard && leaderboard.length > 0 ? (
                  <div className="space-y-2">
                    {leaderboard.map((entry: any, index: number) => {
                      const rank = index + 1;
                      const isCurrentUser = user?.id === entry.id;

                      return (
                        <div
                          key={entry.id}
                          className={`flex items-center gap-4 p-4 rounded-lg border ${
                            isCurrentUser
                              ? 'bg-primary/5 border-primary/20'
                              : 'bg-muted/30 border-border hover-elevate'
                          }`}
                          data-testid={`leaderboard-row-${rank}`}
                        >
                          {/* Rank */}
                          <div className="flex items-center justify-center w-12 h-12 flex-shrink-0">
                            {getMedalIcon(rank) || (
                              <span className="text-2xl font-bold font-mono text-muted-foreground">
                                {rank}
                              </span>
                            )}
                          </div>

                          {/* Avatar */}
                          <Avatar className="w-12 h-12">
                            <AvatarImage
                              src={entry.profileImageUrl || undefined}
                              alt={entry.firstName || 'User'}
                            />
                            <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                              {getUserInitials(entry)}
                            </AvatarFallback>
                          </Avatar>

                          {/* User Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {entry.firstName && entry.lastName
                                  ? `${entry.firstName} ${entry.lastName}`
                                  : entry.email || 'Anonymous'}
                              </p>
                              {isCurrentUser && (
                                <Badge variant="secondary" className="text-xs">
                                  You
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Flame className="w-3 h-3" />
                                {entry.streak} day streak
                              </span>
                              <span>Level {entry.level}</span>
                            </div>
                          </div>

                          {/* XP */}
                          <div className="text-right">
                            <div className="flex items-center gap-1 font-mono font-bold text-foreground">
                              <Zap className="w-4 h-4 text-primary" />
                              {entry.xp.toLocaleString()}
                            </div>
                            <p className="text-xs text-muted-foreground">XP</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg text-muted-foreground">
                      No rankings yet. Be the first!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="monthly" className="mt-6">
            <Card className="border-card-border">
              <CardContent className="p-12 text-center">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground">
                  Monthly leaderboard coming soon!
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="weekly" className="mt-6">
            <Card className="border-card-border">
              <CardContent className="p-12 text-center">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground">
                  Weekly leaderboard coming soon!
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Your Ranking */}
        {user && leaderboard && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Your Ranking</p>
                  <div className="flex items-center gap-3">
                    <p className="text-3xl font-bold font-mono text-foreground">
                      #{leaderboard.findIndex((entry: any) => entry.id === user.id) + 1 || '—'}
                    </p>
                    <div className="text-sm text-muted-foreground">
                      <p>Level {user.level}</p>
                      <p className="font-mono">{user.xp} XP</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="secondary" className="mb-2">
                    <Flame className="w-3 h-3 mr-1" />
                    {user.streak} day streak
                  </Badge>
                  <p className="text-xs text-muted-foreground">
                    Keep learning to climb higher!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
