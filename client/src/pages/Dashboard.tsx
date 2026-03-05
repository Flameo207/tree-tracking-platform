import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Leaf, TreeDeciduous, TrendingUp, AlertTriangle, Plus } from "lucide-react";
import { Link } from "wouter";
import { useMemo, useState } from "react";
import ActivityFeed from "@/components/ActivityFeed";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: projects, isLoading: projectsLoading } = trpc.projects.list.useQuery();
  const { data: alerts, isLoading: alertsLoading } = trpc.alerts.listForUser.useQuery();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  // Get activity log for selected project or first project
  const projectId = selectedProjectId || (projects?.[0]?.id ?? null);
  const { data: activities, isLoading: activitiesLoading } = trpc.collaboration.getActivityLog.useQuery(
    { projectId: projectId || 0 },
    { enabled: projectId !== null }
  );

  // Calculate aggregate statistics
  const stats = useMemo(() => {
    if (!projects) return null;

    let totalPlanted = 0;
    let totalSurviving = 0;
    let totalCarbon = 0;
    let activeProjects = 0;

    projects.forEach(project => {
      if (project.status === 'active') activeProjects++;
      totalCarbon += Number(project.totalCarbonImpact || 0);
    });

    return {
      activeProjects,
      totalPlanted,
      totalSurviving,
      totalCarbon,
      survivalRate: totalPlanted > 0 ? ((totalSurviving / totalPlanted) * 100).toFixed(1) : "0"
    };
  }, [projects]);

  const unreadAlerts = useMemo(() => {
    return alerts?.filter(a => !a.isRead) || [];
  }, [alerts]);

  // Transform activities for ActivityFeed component
  const formattedActivities = (activities || []).map((activity: any) => ({
    id: activity.id,
    action: activity.action,
    entityType: activity.entityType,
    timestamp: new Date(activity.timestamp),
    userName: activity.userName || "Unknown",
    userEmail: activity.userEmail || "",
    description: activity.description,
    changes: activity.changes ? JSON.parse(activity.changes) : undefined
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back, {user?.name || 'User'}. Here's your reforestation impact overview.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/projects">
            <Plus className="h-4 w-4 mr-2" />
            New Project
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/site-analysis">Analyze Site</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/register-tree">Register Tree</Link>
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <TreeDeciduous className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {projectsLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.activeProjects || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {projects?.length || 0} total projects
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trees Planted</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {projectsLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.totalPlanted || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats?.totalSurviving || 0} surviving
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Carbon Impact</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {projectsLoading ? (
              <div className="h-8 w-20 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stats?.totalCarbon.toFixed(0) || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  kg CO₂/year sequestered
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Survival Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {projectsLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.survivalRate || 0}%</div>
                <Progress value={Number(stats?.survivalRate || 0)} className="mt-2" />
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>Your active reforestation initiatives</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/projects">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {projectsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 animate-pulse bg-muted rounded" />
              ))}
            </div>
          ) : projects && projects.length > 0 ? (
            <div className="space-y-4">
              {projects.slice(0, 5).map(project => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => setSelectedProjectId(project.id)}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold">{project.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Target: {project.targetTreeCount} trees • {project.status}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-primary">
                        {Number(project.totalCarbonImpact).toFixed(0)} kg CO₂
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <TreeDeciduous className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No projects yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first reforestation project to get started
              </p>
              <Button asChild>
                <Link href="/projects">Create Project</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Feed */}
      {projects && projects.length > 0 && (
        <ActivityFeed
          activities={formattedActivities}
          isLoading={activitiesLoading}
        />
      )}

      {/* Recent Alerts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Climate Alerts</CardTitle>
              <CardDescription>Recent risk notifications for your plots</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/alerts">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {alertsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 animate-pulse bg-muted rounded" />
              ))}
            </div>
          ) : unreadAlerts.length > 0 ? (
            <div className="space-y-3">
              {unreadAlerts.slice(0, 5).map(alert => (
                <div
                  key={alert.id}
                  className={`p-4 border-l-4 rounded ${
                    alert.severity === 'critical' ? 'border-l-destructive bg-destructive/5' :
                    alert.severity === 'high' ? 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20' :
                    alert.severity === 'medium' ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20' :
                    'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{alert.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground ml-4">
                      {new Date(alert.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertTriangle className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">No active alerts</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
