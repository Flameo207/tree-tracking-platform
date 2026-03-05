import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  TreePine,
  MapPin,
  Users,
  AlertCircle,
  CheckCircle2,
  Clock,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

interface Activity {
  id: number;
  action: string;
  entityType: string;
  timestamp: Date;
  userName: string;
  userEmail: string;
  description?: string;
  changes?: Record<string, unknown>;
}

interface ActivityFeedProps {
  activities: Activity[];
  isLoading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

const getActionIcon = (action: string) => {
  switch (action) {
    case "tree_registered":
      return <TreePine className="w-4 h-4 text-green-600" />;
    case "plot_created":
      return <MapPin className="w-4 h-4 text-blue-600" />;
    case "member_added":
      return <Users className="w-4 h-4 text-purple-600" />;
    case "alert_created":
      return <AlertCircle className="w-4 h-4 text-red-600" />;
    case "member_role_updated":
      return <CheckCircle2 className="w-4 h-4 text-orange-600" />;
    default:
      return <Clock className="w-4 h-4 text-gray-600" />;
  }
};

const getActionLabel = (action: string) => {
  const labels: Record<string, string> = {
    tree_registered: "Tree Registered",
    plot_created: "Plot Created",
    member_added: "Member Added",
    alert_created: "Alert Created",
    member_role_updated: "Role Updated",
    member_removed: "Member Removed",
    project_created: "Project Created",
    invitation_sent: "Invitation Sent",
  };
  return labels[action] || action;
};

const getActionColor = (action: string): "default" | "secondary" | "destructive" | "outline" => {
  switch (action) {
    case "tree_registered":
      return "default";
    case "alert_created":
      return "destructive";
    case "member_added":
      return "secondary";
    default:
      return "outline";
  }
};

const getInitials = (name: string | null) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export default function ActivityFeed({
  activities,
  isLoading = false,
  onLoadMore,
  hasMore = false,
}: ActivityFeedProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filteredActivities =
    selectedFilter === "all"
      ? activities
      : activities.filter((a) => a.action === selectedFilter);

  const uniqueActions = Array.from(new Set(activities.map((a) => a.action)));

  return (
    <Card className="w-full bg-gradient-to-br from-white to-green-50 border-green-200">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Project Activity</h3>
            <p className="text-sm text-gray-600 mt-1">
              Real-time updates from your team
            </p>
          </div>
          <div className="w-48">
            <Select value={selectedFilter} onValueChange={setSelectedFilter}>
              <SelectTrigger className="bg-white border-green-200">
                <SelectValue placeholder="Filter activities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Activities</SelectItem>
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {getActionLabel(action)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Activity List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          <AnimatePresence>
            {filteredActivities.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-8"
              >
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No activities yet</p>
              </motion.div>
            ) : (
              filteredActivities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="border border-green-100 rounded-lg p-4 hover:bg-green-50 transition-colors cursor-pointer"
                    onClick={() =>
                      setExpandedId(expandedId === activity.id ? null : activity.id)
                    }
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className="mt-1 p-2 bg-green-100 rounded-lg">
                        {getActionIcon(activity.action)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={getActionColor(activity.action)} className="text-xs">
                            {getActionLabel(activity.action)}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {format(new Date(activity.timestamp), "MMM dd, HH:mm")}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <Avatar className="w-6 h-6">
                            <AvatarFallback className="text-xs bg-green-200 text-green-800">
                              {getInitials(activity.userName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium text-gray-900">
                            {activity.userName || "Unknown User"}
                          </span>
                        </div>

                        {activity.description && (
                          <p className="text-sm text-gray-600">{activity.description}</p>
                        )}

                        {/* Expanded Details */}
                        <AnimatePresence>
                          {expandedId === activity.id && activity.changes && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-3 pt-3 border-t border-green-200"
                            >
                              <p className="text-xs font-semibold text-gray-700 mb-2">
                                Changes:
                              </p>
                              <div className="text-xs text-gray-600 space-y-1 bg-green-50 p-2 rounded">
                                {Object.entries(activity.changes).map(([key, value]) => (
                                  <div key={key}>
                                    <span className="font-medium">{key}:</span>{" "}
                                    {typeof value === "object"
                                      ? JSON.stringify(value)
                                      : String(value)}
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Expand Icon */}
                      {activity.changes && (
                        <motion.div
                          animate={{ rotate: expandedId === activity.id ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Load More Button */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4"
          >
            <Button
              onClick={onLoadMore}
              disabled={isLoading}
              variant="outline"
              className="w-full border-green-200 hover:bg-green-50"
            >
              {isLoading ? "Loading..." : "Load More Activities"}
            </Button>
          </motion.div>
        )}
      </div>
    </Card>
  );
}
