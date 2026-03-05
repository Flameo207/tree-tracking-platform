import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { AlertTriangle, CheckCircle, Droplets, Flame, Snowflake, Bug, Activity } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";

export default function Alerts() {
  const { data: alerts, isLoading } = trpc.alerts.listForUser.useQuery();
  const utils = trpc.useUtils();

  const markAsReadMutation = trpc.alerts.markAsRead.useMutation({
    onSuccess: () => {
      utils.alerts.listForUser.invalidate();
      toast.success("Alert marked as read");
    }
  });

  const { unread, read } = useMemo(() => {
    if (!alerts) return { unread: [], read: [] };
    return {
      unread: alerts.filter(a => !a.isRead),
      read: alerts.filter(a => a.isRead)
    };
  }, [alerts]);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'heat_risk': return Flame;
      case 'water_stress': return Droplets;
      case 'frost_warning': return Snowflake;
      case 'pest_risk': return Bug;
      case 'disease_risk': return Activity;
      default: return AlertTriangle;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'high': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
      default: return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20';
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400';
      default: return 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400';
    }
  };

  const AlertCard = ({ alert, showMarkAsRead = false }: { alert: any; showMarkAsRead?: boolean }) => {
    const Icon = getAlertIcon(alert.alertType);
    
    return (
      <div className={`p-4 border-l-4 rounded-lg ${getAlertColor(alert.severity)}`}>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 mb-2">
              <h3 className="font-semibold">{alert.title}</h3>
              <Badge className={getSeverityBadgeColor(alert.severity)}>
                {alert.severity}
              </Badge>
            </div>
            <p className="text-sm mb-3">{alert.message}</p>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{new Date(alert.createdAt).toLocaleString()}</span>
              {showMarkAsRead && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markAsReadMutation.mutate({ id: alert.id })}
                  disabled={markAsReadMutation.isPending}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Mark as Read
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Climate Alerts</h1>
        <p className="text-muted-foreground mt-2">
          Monitor climate risks and environmental warnings for your plots
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <div className="text-2xl font-bold">{alerts?.length || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <div className="text-2xl font-bold text-orange-600">{unread.length}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <Flame className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-8 w-16 animate-pulse bg-muted rounded" />
            ) : (
              <div className="text-2xl font-bold text-red-600">
                {alerts?.filter(a => a.severity === 'critical').length || 0}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Alerts List */}
      <Card>
        <CardHeader>
          <CardTitle>Alert History</CardTitle>
          <CardDescription>
            Climate risk notifications for your planting plots
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="unread">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="unread">
                Unread ({unread.length})
              </TabsTrigger>
              <TabsTrigger value="all">
                All ({alerts?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="unread" className="space-y-4 mt-6">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-24 animate-pulse bg-muted rounded" />
                  ))}
                </div>
              ) : unread.length > 0 ? (
                unread.map(alert => (
                  <AlertCard key={alert.id} alert={alert} showMarkAsRead />
                ))
              ) : (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <h3 className="font-semibold mb-2">All caught up!</h3>
                  <p className="text-sm text-muted-foreground">
                    No unread alerts at the moment
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="all" className="space-y-4 mt-6">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-24 animate-pulse bg-muted rounded" />
                  ))}
                </div>
              ) : alerts && alerts.length > 0 ? (
                alerts.map(alert => (
                  <AlertCard key={alert.id} alert={alert} showMarkAsRead={!alert.isRead} />
                ))
              ) : (
                <div className="text-center py-12">
                  <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No alerts yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Climate alerts will appear here when risks are detected for your plots
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
