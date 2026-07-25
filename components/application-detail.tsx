"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { statusColor, statusLabel, formatDate, formatDateRelative } from "@/lib/utils";
import {
  Edit3,
  Trash2,
  Plus,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Link as LinkIcon,
  DollarSign,
  Building2,
  User,
  CheckCircle2,
  XCircle,
  Send,
  FileText,
  Wand2,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import type { ApplicationStatus, InterviewType, FollowUpType } from "@prisma/client";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "SAVED", label: "Saved" },
  { value: "APPLIED", label: "Applied" },
  { value: "PHONE_SCREEN", label: "Phone Screen" },
  { value: "TECHNICAL", label: "Technical" },
  { value: "ONSITE_INTERVIEW", label: "Onsite Interview" },
  { value: "BEHAVIORAL", label: "Behavioral" },
  { value: "OFFER_NEGOTIATION", label: "Offer Negotiation" },
  { value: "OFFER_RECEIVED", label: "Offer Received" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "WITHDRAWN", label: "Withdrawn" },
  { value: "GHOSTED", label: "Ghosted" },
];

const INTERVIEW_TYPES: { value: InterviewType; label: string }[] = [
  { value: "PHONE", label: "Phone" },
  { value: "VIDEO", label: "Video" },
  { value: "ONSITE", label: "Onsite" },
  { value: "TECHNICAL", label: "Technical" },
  { value: "BEHAVIORAL", label: "Behavioral" },
  { value: "PANEL", label: "Panel" },
  { value: "CASE_STUDY", label: "Case Study" },
  { value: "CODING", label: "Coding" },
  { value: "TAKE_HOME", label: "Take Home" },
  { value: "OTHER", label: "Other" },
];

const FOLLOWUP_TYPES: { value: FollowUpType; label: string }[] = [
  { value: "EMAIL", label: "Email" },
  { value: "PHONE_CALL", label: "Phone Call" },
  { value: "LINKEDIN_MESSAGE", label: "LinkedIn Message" },
  { value: "REFERRAL", label: "Referral" },
  { value: "THANK_YOU", label: "Thank You" },
  { value: "CHECK_IN", label: "Check In" },
  { value: "OTHER", label: "Other" },
];

interface ApplicationData {
  id: string;
  company: string;
  role: string;
  location: string | null;
  url: string | null;
  salaryRange: string | null;
  status: ApplicationStatus;
  jobDescription: string | null;
  requirements: string[];
  notes: string | null;
  appliedDate: Date | null;
  source: string | null;
  createdAt: Date;
  updatedAt: Date;
  interviews: Array<{
    id: string;
    round: number;
    type: InterviewType;
    scheduledDate: Date;
    durationMinutes: number | null;
    location: string | null;
    contactPerson: string | null;
    notes: string | null;
    feedback: string | null;
    followUpNeeded: boolean;
    completed: boolean;
    createdAt: Date;
  }>;
  followUps: Array<{
    id: string;
    type: FollowUpType;
    date: Date;
    notes: string | null;
    completed: boolean;
    createdAt: Date;
  }>;
  resume: {
    id: string;
    name: string;
    content: string;
  } | null;
}

interface ResumeData {
  id: string;
  name: string;
  content: string;
}

interface TailoredVersion {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
}

export function ApplicationDetail({
  application,
  resumes,
  tailoredVersions,
}: {
  application: ApplicationData;
  resumes: ResumeData[];
  tailoredVersions: TailoredVersion[];
}) {
  const router = useRouter();
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedResume, setSelectedResume] = useState(application.resume?.id || "");

  async function addInterview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setInterviewLoading(true);

    const form = new FormData(e.currentTarget);
    const data = {
      type: form.get("type") as string,
      scheduledDate: form.get("scheduledDate") as string,
      durationMinutes: form.get("durationMinutes") ? Number(form.get("durationMinutes")) : null,
      location: (form.get("location") as string) || null,
      contactPerson: (form.get("contactPerson") as string) || null,
      notes: (form.get("notes") as string) || null,
    };

    const res = await fetch(`/api/applications/${application.id}/interviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      toast.error("Failed to add interview");
      setInterviewLoading(false);
      return;
    }

    toast.success("Interview added!");
    setInterviewOpen(false);
    router.refresh();
  }

  async function addFollowUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFollowUpLoading(true);

    const form = new FormData(e.currentTarget);
    const data = {
      type: form.get("type") as string,
      date: form.get("date") as string,
      notes: (form.get("notes") as string) || null,
    };

    const res = await fetch(`/api/applications/${application.id}/follow-ups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      toast.error("Failed to add follow-up");
      setFollowUpLoading(false);
      return;
    }

    toast.success("Follow-up added!");
    setFollowUpOpen(false);
    router.refresh();
  }

  async function deleteApplication() {
    setDeleteLoading(true);
    const res = await fetch(`/api/applications/${application.id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      toast.error("Failed to delete application");
      setDeleteLoading(false);
      return;
    }

    toast.success("Application deleted");
    router.push("/applications");
  }

  async function updateStatus(newStatus: string) {
    const res = await fetch(`/api/applications/${application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      router.refresh();
    } else {
      toast.error("Failed to update status");
    }
  }

  async function completeFollowUp(id: string, completed: boolean) {
    const res = await fetch(`/api/applications/${application.id}/follow-ups`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed }),
    });

    if (res.ok) {
      router.refresh();
    } else {
      toast.error("Failed to update follow-up");
    }
  }

  async function completeInterview(id: string, completed: boolean) {
    const res = await fetch(`/api/applications/${application.id}/interviews`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed }),
    });

    if (res.ok) {
      router.refresh();
    } else {
      toast.error("Failed to update interview");
    }
  }

  async function linkResume() {
    if (!selectedResume) return;

    const res = await fetch(`/api/applications/${application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeId: selectedResume }),
    });

    if (res.ok) {
      toast.success("Resume linked!");
      router.refresh();
    } else {
      toast.error("Failed to link resume");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full sm:w-auto">
          <div className="size-10 sm:size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-lg sm:text-xl font-semibold text-primary">
              {application.company.charAt(0)}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="text-base sm:text-xl font-semibold truncate">{application.role}</h1>
              <Badge variant="outline" className={statusColor(application.status)}>
                {statusLabel(application.status)}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center gap-1.5 sm:gap-2 mt-0.5">
              <span className="flex items-center gap-1">
                <Building2 className="size-3 sm:size-3.5" />
                {application.company}
              </span>
              {application.location && (
                <span className="flex items-center gap-1">
                  <span className="hidden sm:inline">·</span>
                  <MapPin className="size-3 sm:size-3.5" />
                  {application.location}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/applications/${application.id}/edit`}>
              <Edit3 className="size-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </Link>
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(!deleteOpen)}
            aria-label="Delete application"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {deleteOpen && (
        <Card className="border-destructive/50">
          <CardContent className="py-4 flex items-center justify-between">
            <p className="text-sm">Are you sure you want to delete this application?</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={deleteApplication}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status quick update - scrollable on mobile */}
      <div className="relative">
        <div
          className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin"
          role="radiogroup"
          aria-label="Update application status"
        >
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              role="radio"
              aria-checked={application.status === opt.value}
              aria-label={application.status === opt.value ? `Current status: ${opt.label}` : `Change status to ${opt.label}`}
              onClick={() => updateStatus(opt.value)}
              onKeyDown={(e) => {
                const buttons = e.currentTarget
                  .closest('[role="radiogroup"]')
                  ?.querySelectorAll('[role="radio"]');
                if (!buttons) return;
                const currentIndex = Array.from(buttons).indexOf(e.currentTarget);
                let nextIndex: number | null = null;
                if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                  e.preventDefault();
                  nextIndex = (currentIndex + 1) % buttons.length;
                } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                  e.preventDefault();
                  nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
                }
                if (nextIndex !== null) {
                  (buttons[nextIndex] as HTMLElement).click();
                  (buttons[nextIndex] as HTMLElement).focus();
                }
              }}
              className={`shrink-0 text-xs px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                application.status === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="absolute right-0 top-0 bottom-1 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none sm:hidden" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {application.url && (
                <div className="flex items-center gap-2 text-sm">
                  <LinkIcon className="size-4 text-muted-foreground" />
                  <a
                    href={application.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline truncate"
                  >
                    {application.url}
                  </a>
                </div>
              )}
              {application.salaryRange && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="size-4 text-muted-foreground" />
                  <span>{application.salaryRange}</span>
                </div>
              )}
              {application.source && (
                <div className="flex items-center gap-2 text-sm">
                  <Send className="size-4 text-muted-foreground" />
                  <span>Applied via {application.source}</span>
                </div>
              )}
              {application.appliedDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="size-4 text-muted-foreground" />
                  <span>Applied {formatDate(application.appliedDate)}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tabs: Interviews, Follow-ups, JD */}
          <Tabs defaultValue="interviews">
            <div className="overflow-x-auto -mx-1 px-1 pb-1">
              <TabsList>
                <TabsTrigger value="interviews" className="whitespace-nowrap">
                  Interviews ({application.interviews.length})
                </TabsTrigger>
                <TabsTrigger value="followups" className="whitespace-nowrap">
                  Follow-ups ({application.followUps.length})
                </TabsTrigger>
                <TabsTrigger value="jobdesc" className="whitespace-nowrap">Job Description</TabsTrigger>
                <TabsTrigger value="notes" className="whitespace-nowrap">Notes</TabsTrigger>
              </TabsList>
            </div>

            {/* Interviews Tab */}
            <TabsContent value="interviews" className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={interviewOpen} onOpenChange={setInterviewOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" disabled={interviewLoading}>
                      {interviewLoading ? (
                        <>
                          <Skeleton className="size-3.5 rounded" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Plus className="size-3.5" />
                          Add Interview
                        </>
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Schedule Interview</DialogTitle>
                      <DialogDescription>
                        Add details about this interview round
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={addInterview} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="type">Type</Label>
                          <Select name="type" defaultValue="VIDEO">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {INTERVIEW_TYPES.map((t) => (
                                <SelectItem key={t.value} value={t.value}>
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="durationMinutes">Duration (min)</Label>
                          <Input id="durationMinutes" name="durationMinutes" type="number" min={15} step={15} placeholder="60" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="scheduledDate">Date & Time *</Label>
                        <Input id="scheduledDate" name="scheduledDate" type="datetime-local" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Location / Link</Label>
                        <Input id="location" name="location" placeholder="e.g. Google Meet URL or office address" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contactPerson">Interviewer</Label>
                        <Input id="contactPerson" name="contactPerson" placeholder="e.g. Jane Smith" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea id="notes" name="notes" rows={3} placeholder="Topics to prepare, questions to ask..." />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setInterviewOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={interviewLoading}>
                          {interviewLoading ? "Saving..." : "Save Interview"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {interviewLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-14" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                          <Skeleton className="h-3.5 w-44 bg-muted-foreground/5" />
                          <Skeleton className="h-3 w-32 bg-muted-foreground/5" />
                        </div>
                        <Skeleton className="size-7 rounded shrink-0" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : application.interviews.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No interviews scheduled yet
                </p>
              ) : (
                <div className="space-y-3">
                  {application.interviews.map((interview) => (
                    <Card key={interview.id} size="sm" className={interview.completed ? "opacity-70" : ""}>
                      <CardContent className="py-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[10px]">
                                Round {interview.round}
                              </Badge>
                              <Badge className="text-[10px]">{interview.type.replace(/_/g, " ")}</Badge>
                              {interview.completed && (
                                <Badge variant="secondary" className="text-[10px]">Completed</Badge>
                              )}
                            </div>
                            <p className="text-sm flex items-center gap-1.5">
                              <Calendar className="size-3.5 text-muted-foreground" />
                              {formatDate(interview.scheduledDate)}
                              <Clock className="size-3.5 text-muted-foreground ml-1" />
                              {formatDateRelative(interview.scheduledDate)}
                            </p>
                            {interview.location && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                <MapPin className="size-3" />
                                {interview.location}
                              </p>
                            )}
                            {interview.contactPerson && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                <User className="size-3" />
                                {interview.contactPerson}
                              </p>
                            )}
                            {interview.durationMinutes && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                <Clock className="size-3" />
                                {interview.durationMinutes} minutes
                              </p>
                            )}
                            {interview.notes && (
                              <p className="text-xs text-muted-foreground mt-1 italic">
                                {interview.notes}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => completeInterview(interview.id, !interview.completed)}
                            aria-label={interview.completed ? "Mark interview as incomplete" : "Mark interview as completed"}
                          >
                            {interview.completed ? <XCircle className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Follow-ups Tab */}
            <TabsContent value="followups" className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={followUpOpen} onOpenChange={setFollowUpOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" disabled={followUpLoading}>
                      {followUpLoading ? (
                        <>
                          <Skeleton className="size-3.5 rounded" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Plus className="size-3.5" />
                          Add Follow-up
                        </>
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Schedule Follow-up</DialogTitle>
                      <DialogDescription>
                        Track your follow-up communications
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={addFollowUp} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="type">Type</Label>
                          <Select name="type" defaultValue="EMAIL">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {FOLLOWUP_TYPES.map((t) => (
                                <SelectItem key={t.value} value={t.value}>
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="date">Date *</Label>
                          <Input id="date" name="date" type="datetime-local" required />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea id="notes" name="notes" rows={3} placeholder="What to say, who to contact..." />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setFollowUpOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={followUpLoading}>
                          {followUpLoading ? "Saving..." : "Save Follow-up"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {followUpLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Skeleton className="size-8 rounded-lg shrink-0" />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Skeleton className="h-3.5 w-20" />
                              <Skeleton className="h-3 w-16 bg-muted-foreground/5" />
                            </div>
                            <Skeleton className="h-3 w-40 bg-muted-foreground/5" />
                          </div>
                        </div>
                        <Skeleton className="h-6 w-16 rounded-md" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : application.followUps.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No follow-ups yet
                </p>
              ) : (
                <div className="space-y-2">
                  {application.followUps.map((followUp) => (
                    <Card key={followUp.id} size="sm" className={followUp.completed ? "opacity-60" : ""}>
                      <CardContent className="py-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={`size-8 rounded-lg flex items-center justify-center ${
                                followUp.completed
                                  ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                                  : "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
                              }`}
                            >
                              <MessageSquare className="size-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">
                                  {followUp.type.replace(/_/g, " ")}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(followUp.date)}
                                </span>
                              </div>
                              {followUp.notes && (
                                <p className="text-xs text-muted-foreground mt-0.5">{followUp.notes}</p>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => completeFollowUp(followUp.id, !followUp.completed)}
                            aria-label={followUp.completed ? "Mark follow-up as incomplete" : "Mark follow-up as completed"}
                            className={`text-xs px-2 py-1 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                              followUp.completed
                                ? "bg-muted text-muted-foreground"
                                : "bg-primary/10 text-primary hover:bg-primary/20"
                            }`}
                          >
                            {followUp.completed ? "Done" : "Mark done"}
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Job Description Tab */}
            <TabsContent value="jobdesc">
              <Card>
                <CardContent className="py-4">
                  {application.jobDescription ? (
                    <div className="whitespace-pre-wrap text-sm">{application.jobDescription}</div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No job description added
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes">
              <Card>
                <CardContent className="py-4">
                  {application.notes ? (
                    <div className="whitespace-pre-wrap text-sm">{application.notes}</div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No notes added
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 sm:space-y-6">
          {/* Linked Resume */}
          <Card>
            <CardHeader>
              <CardTitle>Resume</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {application.resume ? (
                <div>
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <FileText className="size-4 text-primary" />
                    <span className="font-medium">{application.resume.name}</span>
                  </div>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href={`/tailor?applicationId=${application.id}`}>
                      <Wand2 className="size-3.5" />
                      Tailor for this job
                    </Link>
                  </Button>
                </div>
              ) : resumes.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Link a resume to this application:</p>
                  <Select value={selectedResume} onValueChange={setSelectedResume}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select resume" />
                    </SelectTrigger>
                    <SelectContent>
                      {resumes.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="sm" className="w-full" onClick={linkResume}>
                    Link Resume
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-2">No resume uploaded yet</p>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href="/resume">
                      <FileText className="size-3.5" />
                      Upload Resume
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tailored Versions */}
          {tailoredVersions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Tailored Versions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {tailoredVersions.map((v) => (
                  <div key={v.id} className="text-sm p-2 rounded-lg hover:bg-muted transition-colors">
                    <p className="font-medium">{v.name}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(v.createdAt)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Interviews</span>
                <span className="font-medium">{application.interviews.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Follow-ups</span>
                <span className="font-medium">{application.followUps.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span className="font-medium">{formatDate(application.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated</span>
                <span className="font-medium">{formatDate(application.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
