import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import {
  Users,
  Mail,
  Trash2,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Shield,
  User,
  Eye,
} from "lucide-react";
import { useParams } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function ProjectSettings() {
  const { projectId: projectIdStr } = useParams();
  const projectId = parseInt(projectIdStr || "0");
  const { user } = useAuth();

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"member" | "viewer">("member");
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [newRole, setNewRole] = useState<"admin" | "member" | "viewer">("member");
  const [showRoleDialog, setShowRoleDialog] = useState(false);

  // Fetch project data
  const { data: project, isLoading: projectLoading } = trpc.projects.getById.useQuery(
    { id: projectId },
    { enabled: projectId > 0 }
  );

  // Fetch team members
  const { data: members, isLoading: membersLoading, refetch: refetchMembers } =
    trpc.collaboration.getMembers.useQuery(
      { projectId },
      { enabled: projectId > 0 }
    );

  // Mutations
  const inviteMemberMutation = trpc.collaboration.inviteMember.useMutation({
    onSuccess: () => {
      toast.success("Invitation sent successfully");
      setInviteEmail("");
      setShowInviteDialog(false);
      refetchMembers();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send invitation");
    },
  });

  const updateRoleMutation = trpc.collaboration.updateMemberRole.useMutation({
    onSuccess: () => {
      toast.success("Role updated successfully");
      setShowRoleDialog(false);
      refetchMembers();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update role");
    },
  });

  const removeMemberMutation = trpc.collaboration.removeMember.useMutation({
    onSuccess: () => {
      toast.success("Member removed successfully");
      refetchMembers();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to remove member");
    },
  });

  const handleInvite = () => {
    if (!inviteEmail) {
      toast.error("Please enter an email address");
      return;
    }
    inviteMemberMutation.mutate({
      projectId,
      email: inviteEmail,
      role: inviteRole,
    });
  };

  const handleUpdateRole = (memberId: number) => {
    if (!selectedMemberId) return;
    updateRoleMutation.mutate({
      projectId,
      userId: selectedMemberId,
      role: newRole,
    });
  };

  const handleRemoveMember = (memberId: number) => {
    if (confirm("Are you sure you want to remove this member?")) {
      removeMemberMutation.mutate({
        projectId,
        userId: memberId,
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="h-4 w-4 text-orange-500" />;
      case "member":
        return <User className="h-4 w-4 text-blue-500" />;
      case "viewer":
        return <Eye className="h-4 w-4 text-gray-500" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  if (projectLoading) {
    return <div className="animate-pulse">Loading project settings...</div>;
  }

  if (!project) {
    return <div className="text-center py-12">Project not found</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Project Settings</h1>
        <p className="text-muted-foreground mt-2">{project.name}</p>
      </div>

      {/* Team Members Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  Manage who has access to this project
                </CardDescription>
              </div>
            </div>
            <Button onClick={() => setShowInviteDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Invite Member
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {membersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse bg-muted rounded" />
              ))}
            </div>
          ) : members && members.length > 0 ? (
            <div className="space-y-3">
              {members.map((member: any) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center text-white font-semibold">
                      {member.userName?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{member.userName}</h4>
                      <p className="text-sm text-muted-foreground">{member.userEmail}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted">
                      {getRoleIcon(member.role)}
                      <span className="text-sm font-medium capitalize">{member.role}</span>
                    </div>

                    {user?.id !== member.userId && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedMemberId(member.userId);
                            setNewRole(member.role);
                            setShowRoleDialog(true);
                          }}
                        >
                          Change Role
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveMember(member.userId)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No team members yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Invitations Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-500" />
            <div>
              <CardTitle>Pending Invitations</CardTitle>
              <CardDescription>Invitations waiting for acceptance</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-4 border rounded-lg text-center text-muted-foreground">
              <p>No pending invitations</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation to add a new member to this project
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="member@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="role">Role</Label>
              <Select value={inviteRole} onValueChange={(value: any) => setInviteRole(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member (can edit)</SelectItem>
                  <SelectItem value="viewer">Viewer (read-only)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleInvite}
              disabled={inviteMemberMutation.isPending}
            >
              {inviteMemberMutation.isPending ? "Sending..." : "Send Invitation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Change Dialog */}
      <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Member Role</DialogTitle>
            <DialogDescription>
              Select a new role for this team member
            </DialogDescription>
          </DialogHeader>

          <div>
            <Label htmlFor="newRole">New Role</Label>
            <Select value={newRole} onValueChange={(value: any) => setNewRole(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin (full access)</SelectItem>
                <SelectItem value="member">Member (can edit)</SelectItem>
                <SelectItem value="viewer">Viewer (read-only)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRoleDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => handleUpdateRole(selectedMemberId || 0)}
              disabled={updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? "Updating..." : "Update Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
