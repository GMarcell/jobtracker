"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Trash2, Edit3, Clock, Eye, X, Wand2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface ResumeVersion {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
}

interface ResumeItem {
  id: string;
  name: string;
  content: string;
  skills: string[];
  updatedAt: Date;
  versions: ResumeVersion[];
}

export function ResumeManager({
  resumes,
}: {
  resumes: ResumeItem[];
}) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState<string | null>(null);
  const [viewContent, setViewContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [skillsInput, setSkillsInput] = useState("");

  async function createResume(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name") || "My Resume",
        content: form.get("content") || "",
        skills,
      }),
    });

    if (!res.ok) {
      toast.error("Failed to create resume");
      setLoading(false);
      return;
    }

    toast.success("Resume created!");
    setCreateOpen(false);
    setSkillsInput("");
    router.refresh();
  }

  async function updateResume(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editOpen) return;
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/resume", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editOpen,
        name: form.get("name") || "My Resume",
        content: form.get("content") || "",
        skills,
      }),
    });

    if (!res.ok) {
      toast.error("Failed to update resume");
      setLoading(false);
      return;
    }

    toast.success("Resume updated!");
    setEditOpen(null);
    setSkillsInput("");
    router.refresh();
  }

  async function deleteResume(id: string) {
    const res = await fetch(`/api/resume?id=${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      toast.error("Failed to delete resume");
      return;
    }

    toast.success("Resume deleted");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4" />
              Add Resume
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Resume</DialogTitle>
              <DialogDescription>
                Enter your resume content. You can paste your entire CV here.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createResume} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Resume Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue="My Resume"
                  placeholder="e.g. My Resume, Software Engineer CV"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  placeholder="TypeScript, React, Node.js, Python"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Resume Content (Markdown)</Label>
                <Textarea
                  id="content"
                  name="content"
                  rows={15}
                  placeholder={`# John Doe\n\n## Summary\nExperienced software engineer...\n\n## Experience\n### Company Name - Software Engineer\n- Led development of...\n\n## Education\n### University Name - B.S. Computer Science\n`}
                  className="font-mono text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save Resume"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {resumes.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileText className="size-10 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-4">
                No resume uploaded yet. Add your CV to start tailoring it for jobs.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => (
            <Card key={resume.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate">{resume.name}</CardTitle>
                    <CardDescription>
                      Updated {formatDate(resume.updatedAt)}
                      {resume.skills.length > 0 && (
                        <span className="ml-2">
                          · {resume.skills.length} skills
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setViewContent(resume.content)}
                    >
                      <Eye className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        setSkillsInput(resume.skills.join(", "));
                        setEditOpen(resume.id);
                      }}
                    >
                      <Edit3 className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => deleteResume(resume.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {resume.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {resume.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-[10px]">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="text-xs text-muted-foreground line-clamp-3 font-mono whitespace-pre-wrap">
                  {resume.content.slice(0, 500)}
                  {resume.content.length > 500 && "..."}
                </div>

                {resume.versions.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Wand2 className="size-3" />
                      Tailored versions ({resume.versions.length})
                    </p>
                    <div className="space-y-1">
                      {resume.versions.slice(0, 3).map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-muted-foreground truncate">{v.name}</span>
                          <span className="text-muted-foreground/60">
                            {formatDate(v.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editOpen} onOpenChange={(o) => { if (!o) { setEditOpen(null); setSkillsInput(""); } }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Resume</DialogTitle>
            <DialogDescription>Update your resume content</DialogDescription>
          </DialogHeader>
          {editOpen && (
            <form onSubmit={updateResume} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Resume Name</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={
                    resumes.find((r) => r.id === editOpen)?.name
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-skills">Skills (comma-separated)</Label>
                <Input
                  id="edit-skills"
                  placeholder="TypeScript, React, Node.js"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-content">Resume Content</Label>
                <Textarea
                  id="edit-content"
                  name="content"
                  rows={15}
                  defaultValue={
                    resumes.find((r) => r.id === editOpen)?.content
                  }
                  className="font-mono text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setEditOpen(null); setSkillsInput(""); }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* View Content Dialog */}
      <Dialog open={!!viewContent} onOpenChange={(o) => { if (!o) setViewContent(null); }}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Resume Content</DialogTitle>
          </DialogHeader>
          <div className="whitespace-pre-wrap text-sm font-mono">{viewContent}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
