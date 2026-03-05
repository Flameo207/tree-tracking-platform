import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, MapPin, TreeDeciduous, TrendingUp, Leaf } from "lucide-react";
import { Link } from "wouter";
import { useMemo } from "react";

interface ProjectDetailProps {
  projectId: number;
}

export default function ProjectDetail({ projectId }: ProjectDetailProps) {
  const { data: project, isLoading: projectLoading } = trpc.projects.getById.useQuery({ id: projectId });
  const { data: plots, isLoading: plotsLoading } = trpc.plots.list.useQuery({ projectId });
  const { data: stats, isLoading: statsLoading } = trpc.projects.getStats.useQuery({ projectId });

  const survivalRate = useMemo(() => {
    if (!stats || stats.totalPlanted === 0) return 0;
    return (stats.surviving / stats.totalPlanted) * 100;
  }, [stats]);

  if (projectLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse bg-muted rounded" />
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 animate-pulse bg-muted rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <h3 className="text-xl font-semibold mb-2">Project not found</h3>
          <p className="text-muted-foreground mb-4">
            The project you're looking for doesn't exist or has been deleted
          </p>
          <Button asChild>
            <Link href="/projects">Back to Projects</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href="/projects">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Projects
          </Link>
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            {project.description && (
              <p className="text-muted-foreground mt-2">{project.description}</p>
            )}
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            project.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400' :
            project.status === 'completed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400' :
            project.status === 'paused' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400' :
            'bg-gray-100 text-gray-700 dark:bg-gray-950/30 dark:text-gray-400'
          }`}>
            {project.status}
          </span>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trees Planted</CardTitle>
            <TreeDeciduous className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.totalPlanted || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Target: {project.targetTreeCount}
                </p>
                <Progress 
                  value={(stats?.totalPlanted || 0) / project.targetTreeCount * 100} 
                  className="mt-2" 
                />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Surviving</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold text-green-600">{stats?.surviving || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats?.dead || 0} deceased
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Survival Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold">{survivalRate.toFixed(1)}%</div>
                <Progress value={survivalRate} className="mt-2" />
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
            {statsLoading ? (
              <div className="h-8 w-20 animate-pulse bg-muted rounded" />
            ) : (
              <>
                <div className="text-2xl font-bold text-primary">
                  {stats?.carbonImpact.toFixed(0) || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  kg CO₂/year
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Plots Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Planting Plots</CardTitle>
              <CardDescription>Geographic sites within this project</CardDescription>
            </div>
            <Button size="sm" asChild>
              <Link href="/site-analysis">Add Plot</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {plotsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 animate-pulse bg-muted rounded" />
              ))}
            </div>
          ) : plots && plots.length > 0 ? (
            <div className="space-y-4">
              {plots.map(plot => (
                <div key={plot.id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent transition-colors">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold">{plot.name}</h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
                      <span>📍 {Number(plot.latitude).toFixed(4)}, {Number(plot.longitude).toFixed(4)}</span>
                      <span>🌍 {plot.climateZone || "Not analyzed"}</span>
                      <span>🏞️ {plot.landType}</span>
                      {plot.areaSize && <span>📏 {plot.areaSize} ha</span>}
                    </div>
                    {plot.soilType && (
                      <div className="mt-2 text-sm">
                        <span className="text-muted-foreground">Soil: </span>
                        <span>{plot.soilType}</span>
                      </div>
                    )}
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/register-tree?plotId=${plot.id}`}>Add Trees</Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No plots yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add planting plots to start registering trees
              </p>
              <Button asChild>
                <Link href="/site-analysis">Analyze Site & Create Plot</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
