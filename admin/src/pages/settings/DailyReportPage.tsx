import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  fetchAllSubmissions,
  deleteSubmission,
  updateSubmission,
  createSubmission,
  clearMessages,
} from '@/features/dailyReport/submissionSlice';
import type { Submission } from '@/types/submission';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  TrendingUp,
  RefreshCw,
  Pencil,
  Trash2,
  Search,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';

type FilterStatus = 'all' | 'complete' | 'incomplete';

export default function DailyReportPage() {
  const dispatch = useAppDispatch();
  const { submissions, loading, error, successMessage } = useAppSelector(
    (s) => s.submissions
  );

  // Get current user role from Redux auth state
  const currentUser = useAppSelector((s) => s.auth.user);
  const isAdmin = currentUser?.role === 'admin';

  const [filter, setFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [editTarget, setEditTarget] = useState<Submission | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Add Work dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newWorkDone, setNewWorkDone] = useState('');
  const [newStatus, setNewStatus] = useState<'complete' | 'incomplete'>('incomplete');
  const [newUserName, setNewUserName] = useState('');

  // Edit form state
  const [editWorkDone, setEditWorkDone] = useState('');
  const [editStatus, setEditStatus] = useState<'complete' | 'incomplete'>('incomplete');
  const [editUserName, setEditUserName] = useState('');

  useEffect(() => {
    dispatch(fetchAllSubmissions());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(clearMessages());
    }
    if (error) {
      toast.error(error);
      dispatch(clearMessages());
    }
  }, [successMessage, error, dispatch]);

  useEffect(() => {
    if (editTarget) {
      setEditWorkDone(editTarget.workDone);
      setEditStatus(editTarget.status);
      setEditUserName(editTarget.userName);
    }
  }, [editTarget]);

  const handleUpdate = async () => {
    if (!editTarget) return;
    await dispatch(
      updateSubmission({
        id: editTarget._id,
        workDone: editWorkDone,
        status: editStatus,
        userName: editUserName,
      })
    );
    setEditTarget(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteSubmission(deleteTarget));
    setDeleteTarget(null);
  };

  const handleAddWork = async () => {
    if (!newUserName.trim()) {
      toast.error('Please enter your name.');
      return;
    }
    if (!newWorkDone.trim()) {
      toast.error('Please describe the work done.');
      return;
    }
  
    const result = await dispatch(
      createSubmission({
        workDone: newWorkDone.trim(),
        status: newStatus,
        userName: newUserName.trim(),
      })
    );
  
    // Only reset and close if submission was successful
    if (createSubmission.fulfilled.match(result)) {
      setNewWorkDone('');
      setNewStatus('incomplete');
      setNewUserName('');
      setAddDialogOpen(false);
    }
  };

  const filtered = submissions
    .filter((s) => filter === 'all' || s.status === filter)
    .filter((s) => {
      const q = search.toLowerCase();
      return (
        !q ||

        s.userName.toLowerCase().includes(q) ||
        s.workDone.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const aT = new Date(a.submittedAt).getTime();
      const bT = new Date(b.submittedAt).getTime();
      return sortBy === 'newest' ? bT - aT : aT - bT;
    });

  const total = submissions.length;
  const completeCount = submissions.filter((s) => s.status === 'complete').length;
  const incompleteCount = submissions.filter((s) => s.status === 'incomplete').length;
  const completionRate = total > 0 ? Math.round((completeCount / total) * 100) : 0;

  const stats = [
    {
      label: 'Total Submissions',
      value: total,
      icon: ClipboardList,
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-950',
    },
    {
      label: 'Completed',
      value: completeCount,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50 dark:bg-emerald-950',
    },
    {
      label: 'Incomplete',
      value: incompleteCount,
      icon: Clock,
      color: 'text-amber-500',
      bg: 'bg-amber-50 dark:bg-amber-950',
    },
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      icon: TrendingUp,
      color: 'text-violet-500',
      bg: 'bg-violet-50 dark:bg-violet-950',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daily Report Submissions</h1>
          <p className="text-muted-foreground text-sm mt-1">
            View and manage all staff daily work submissions
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Add Work Button — visible to everyone */}
          <Button
            size="sm"
            onClick={() => setAddDialogOpen(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Work
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchAllSubmissions())}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Non-admin read-only notice */}
      {!isAdmin && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 px-4 py-2.5 text-sm text-amber-700 dark:text-amber-400">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            You are viewing in <strong>read-only</strong> mode. Only admins can edit submissions or change statuses.
          </span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
                {stat.label === 'Completion Rate' && (
                  <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 rounded-full transition-all duration-700"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Submissions Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>All Submissions</CardTitle>
              <CardDescription>
                {format(new Date(), 'EEEE, MMMM d, yyyy')}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search name or work..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 w-44 text-xs"
                />
              </div>

              {/* Sort — admin only */}
              {isAdmin && (
                <Select
                  value={sortBy}
                  onValueChange={(v) => setSortBy(v as 'newest' | 'oldest')}
                >
                  <SelectTrigger className="h-8 w-32 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest first</SelectItem>
                    <SelectItem value="oldest">Oldest first</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {/* Filter — admin only */}
              {isAdmin && (
                <div className="flex rounded-md border overflow-hidden">
                  {(['all', 'complete', 'incomplete'] as FilterStatus[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1.5 text-xs capitalize transition-colors ${
                        filter === f
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading && submissions.length === 0 ? (
            <div className="py-16 flex justify-center">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground text-sm">
              {search || filter !== 'all'
                ? 'No submissions match your filters.'
                : 'No submissions yet.'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  {isAdmin && <TableHead>Work Done</TableHead>}
                  {isAdmin && <TableHead>Status</TableHead>}
                  {isAdmin && <TableHead>Submitted At</TableHead>}
                  {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sub) => (
                  <TableRow key={sub._id}>
                    <TableCell className="font-medium whitespace-nowrap">
                      {sub.userName}
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="max-w-xs">
                        <p className="line-clamp-2 text-muted-foreground text-sm">
                          {sub.workDone}
                        </p>
                      </TableCell>
                    )}
                    {isAdmin && (
                      <TableCell>
                        <Badge
                          variant={sub.status === 'complete' ? 'default' : 'secondary'}
                          className={
                            sub.status === 'complete'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                          }
                        >
                          {sub.status}
                        </Badge>
                      </TableCell>
                    )}
                    {isAdmin && (
                      <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                        {format(new Date(sub.submittedAt), 'MMM d, yyyy')}{' '}
                        <span className="text-xs">
                          {format(new Date(sub.submittedAt), 'h:mm a')}
                        </span>
                      </TableCell>
                    )}
                    {isAdmin && (
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditTarget(sub)}
                            className="gap-1.5 h-7 text-xs"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteTarget(sub._id)}
                            className="gap-1.5 h-7 text-xs"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Footer */}
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Showing {filtered.length} of {total} submissions
              </span>
              {isAdmin && (
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {completeCount} complete
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    {incompleteCount} incomplete
                  </span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Add Work Dialog — available to ALL users ── */}
      <Dialog open={addDialogOpen} onOpenChange={(open) => !open && setAddDialogOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Work</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
  <div className="space-y-1.5">
    <Label htmlFor="new-name">Name</Label>
    <Input
      id="new-name"
      placeholder="Enter your name..."
      value={newUserName}
      onChange={(e) => setNewUserName(e.target.value)}
    />
  </div>
  <div className="space-y-1.5">
    <Label htmlFor="new-work">Work Done</Label>
    
              <Textarea
                id="new-work"
                placeholder="Describe the work you completed today..."
                value={newWorkDone}
                onChange={(e) => setNewWorkDone(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-status">Status</Label>
              <Select
                value={newStatus}
                onValueChange={(v) => setNewStatus(v as 'complete' | 'incomplete')}
              >
                <SelectTrigger id="new-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="complete">✓ Complete</SelectItem>
                  <SelectItem value="incomplete">○ Incomplete</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddWork} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Work'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Dialog — admin only ── */}
      {isAdmin && (
        <Dialog open={!!editTarget} onOpenChange={(open) => !open && setEditTarget(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Submission</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-name">User Name</Label>
                <Input
                  id="edit-name"
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-work">Work Done</Label>
                <Textarea
                  id="edit-work"
                  value={editWorkDone}
                  onChange={(e) => setEditWorkDone(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={editStatus}
                  onValueChange={(v) =>
                    setEditStatus(v as 'complete' | 'incomplete')
                  }
                >
                  <SelectTrigger id="edit-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="complete">✓ Complete</SelectItem>
                    <SelectItem value="incomplete">○ Incomplete</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* ── Delete Confirmation — admin only ── */}
      {isAdmin && (
        <AlertDialog
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Submission</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this submission? This action cannot be
                undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
