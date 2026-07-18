"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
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
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Wand2,
  Sparkles,
  FileText,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Target,
  ScrollText,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface ResumeItem {
  id: string;
  name: string;
  content: string;
  skills: string[];
}

interface ApplicationItem {
  id: string;
  company: string;
  role: string;
  jobDescription: string | null;
  requirements: string[];
}

interface ATSAnalysis {
  score: number;
  issues: string[];
  passed: string[];
  foundSections: string[];
  keywordScore: number;
  suggestions: string[];
}

interface TailoredVersion {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
  jobTitle: string | null;
  company: string | null;
  atsAnalysis?: ATSAnalysis;
  extractedKeywords?: string[];
}

function AtsScoreGauge({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-emerald-500" :
    score >= 50 ? "text-amber-500" :
    "text-red-500";

  const bgColor =
    score >= 80 ? "bg-emerald-500/10 border-emerald-500/30" :
    score >= 50 ? "bg-amber-500/10 border-amber-500/30" :
    "bg-red-500/10 border-red-500/30";

  return (
    <div className={`flex flex-col items-center justify-center p-4 rounded-xl border ${bgColor}`}>
      <div className={`text-4xl font-bold ${color}`}>{score}</div>
      <div className="text-xs text-muted-foreground mt-1">ATS Score</div>
      <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            score >= 80 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function TailorPage({
  resumes,
  applications,
  selectedApplicationId,
}: {
  resumes: ResumeItem[];
  applications: ApplicationItem[];
  selectedApplicationId: string | null;
}) {
  const router = useRouter();
  const [selectedResume, setSelectedResume] = useState(resumes[0]?.id || "");
  const [selectedApp, setSelectedApp] = useState(selectedApplicationId || "");
  const [jobDescription, setJobDescription] = useState("");
  const [company, setCompany] = useState("");
  const [roleName, setRoleName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TailoredVersion | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function downloadDocx() {
    if (!result) return;
    setDownloading(true);
    try {
      const company = result.company || "";
      const role = result.jobTitle || "Resume";
      const slug = `${company} ${role}`.replace(/[^a-zA-Z0-9]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "") || "resume";
      const res = await fetch("/api/resume/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: result.content,
          filename: `${slug}.docx`,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "Failed to download");
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Resume downloaded as .docx!");
    } catch {
      toast.error("Failed to download resume");
    } finally {
      setDownloading(false);
    }
  }

  function handleAppChange(appId: string) {
    setSelectedApp(appId);
    const app = applications.find((a) => a.id === appId);
    if (app) {
      setCompany(app.company);
      setRoleName(app.role);
      setJobDescription(app.jobDescription || "");
    }
  }

  async function handleTailor() {
    if (!selectedResume) {
      toast.error("Please select a resume");
      return;
    }
    if (!jobDescription.trim()) {
      toast.error("Please provide a job description");
      return;
    }

    setLoading(true);
    setResult(null);

    const res = await fetch("/api/ai/tailor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeId: selectedResume,
        jobDescription,
        company: company || undefined,
        roleName: roleName || undefined,
        applicationId: selectedApp || undefined,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error || "Failed to tailor resume");
      setLoading(false);
      return;
    }

    const data = await res.json();
    setResult(data);
    toast.success("ATS-optimized resume ready!");
    setLoading(false);
    router.refresh();
  }

  async function copyToClipboard() {
    if (!result) return;
    await navigator.clipboard.writeText(result.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const analysis = result?.atsAnalysis;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Input */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="size-5 text-primary" />
              <div>
                <CardTitle>ATS-Optimized Tailor</CardTitle>
                <CardDescription>
                  We'll rewrite your resume to be ATS-proof — optimized for both robots and recruiters
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* ATS badges */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              <Badge variant="secondary" className="text-[10px]">✓ Single-column layout</Badge>
              <Badge variant="secondary" className="text-[10px]">✓ Keyword-optimized</Badge>
              <Badge variant="secondary" className="text-[10px]">✓ Quantified results</Badge>
              <Badge variant="secondary" className="text-[10px]">✓ Standard headers</Badge>
            </div>

            <div className="space-y-2">
              <Label>Your Resume</Label>
              {resumes.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No resume found.{" "}
                  <a href="/resume" className="text-primary hover:underline">
                    Upload one first
                  </a>
                </div>
              ) : (
                <Select value={selectedResume} onValueChange={setSelectedResume}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select resume" />
                  </SelectTrigger>
                  <SelectContent>
                    {resumes.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        <span className="flex items-center gap-2">
                          <FileText className="size-3.5" />
                          {r.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>Or choose an application</Label>
              <Select value={selectedApp} onValueChange={handleAppChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select application (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None - Manual entry</SelectItem>
                  {applications.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.role} @ {a.company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Google"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input
                  id="role"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="e.g. Senior Engineer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jd">Job Description *</Label>
              <Textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here including requirements, responsibilities, and qualifications..."
                rows={12}
                className="font-mono text-xs"
              />
            </div>

            <Button
              className="w-full"
              onClick={handleTailor}
              disabled={loading || !selectedResume || !jobDescription.trim()}
            >
              {loading ? (
                <>Analyzing & Tailoring...</>
              ) : (
                <>
                  <Wand2 className="size-4" />
                  Generate ATS-Optimized Resume
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {selectedResume && resumes.find((r) => r.id === selectedResume) && (
          <Card size="sm">
            <CardHeader>
              <CardTitle className="text-sm">Your Resume Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground font-mono whitespace-pre-wrap line-clamp-6">
                {resumes.find((r) => r.id === selectedResume)?.content.slice(0, 1000)}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Output */}
      <div className="space-y-4">
        {result ? (
          <>
            {/* ATS Score Card */}
            {analysis && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <ScrollText className="size-4 text-primary" />
                      ATS Compliance Report
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <AtsScoreGauge score={analysis.score} />
                    <div className="flex flex-col justify-center space-y-2 p-3 rounded-xl border bg-muted/30">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Keyword Match</span>
                        <span className="font-medium">{analysis.keywordScore}%</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Sections Found</span>
                        <span className="font-medium">{analysis.foundSections.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Checks Passed</span>
                        <span className="font-medium text-emerald-500">{analysis.passed.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Issues</span>
                        <span className={`font-medium ${analysis.issues.length > 0 ? "text-amber-500" : "text-emerald-500"}`}>
                          {analysis.issues.length > 0 ? analysis.issues.length : "None"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Passed checks */}
                  {analysis.passed.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="size-3.5" />
                        Passed
                      </p>
                      {analysis.passed.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="size-3 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Issues */}
                  {analysis.issues.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="size-3.5" />
                        Needs Attention
                      </p>
                      {analysis.issues.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <XCircle className="size-3 text-amber-500 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggestions */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Sparkles className="size-3.5" />
                      Tips for Maximum ATS Score
                    </p>
                    {analysis.suggestions.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <span className="text-primary shrink-0">→</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Extracted Keywords */}
            {result.extractedKeywords && result.extractedKeywords.length > 0 && (
              <Card size="sm">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Target className="size-4 text-primary" />
                    Keywords Injected from Job Description
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {result.extractedKeywords.map((kw, i) => (
                      <Badge key={i} variant="secondary" className="text-[10px]">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tailored Resume */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="size-4 text-amber-500" />
                      {result.name}
                    </CardTitle>
                    <CardDescription>
                      Generated {formatDate(result.createdAt)}
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={downloadDocx}
                      disabled={downloading}
                      title="Download as .docx (ATS-friendly Word format)"
                    >
                      <Download className="size-3.5" />
                      {downloading ? "Downloading..." : ".docx"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                    >
                      {copied ? (
                        <>
                          <Check className="size-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-sm font-mono bg-muted/50 rounded-lg p-4 max-h-[70vh] overflow-y-auto">
                  {result.content}
                </div>
              </CardContent>
            </Card>

            {/* Save to application hint */}
            {result && selectedApp && (
              <Card size="sm" className="bg-primary/5 border-primary/20">
                <CardContent className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-primary" />
                    <span>Linked to application</span>
                  </div>
                  <Button variant="outline" size="xs" asChild>
                    <a href={`/applications/${selectedApp}`}>View</a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        ) : loading ? (
          <Card className="h-full">
            <CardContent className="py-8 space-y-5">
              {/* Animated AI generation indicator */}
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="size-2 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
                <span className="size-2 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
                <span className="size-2 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-6">
                  Analyzing job description and tailoring your resume...
                </p>
              </div>

              {/* ATS Score skeleton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-border">
                  <Skeleton className="h-9 w-12" />
                  <Skeleton className="h-3 w-16 mt-2" />
                  <Skeleton className="h-1.5 w-full mt-3" />
                </div>
                <div className="flex flex-col justify-center space-y-2 p-3 rounded-xl border border-border">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <Skeleton className="h-3.5 w-28 bg-muted-foreground/5" />
                      <Skeleton className="h-3.5 w-8" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Passed checks skeleton */}
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-16" />
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Skeleton className="size-3 rounded-full mt-0.5 shrink-0" />
                    <Skeleton className="h-3 flex-1 bg-muted-foreground/5" />
                  </div>
                ))}
              </div>

              {/* Tailored resume skeleton */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32 bg-muted-foreground/5" />
                  </div>
                  <div className="flex gap-1">
                    <Skeleton className="h-7 w-14 rounded-md" />
                    <Skeleton className="h-7 w-14 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-48 w-full rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="h-full">
            <CardContent className="py-12">
              <div className="text-center">
                <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Target className="size-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">ATS-Optimized Resume Tailor</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Select a resume on the left, paste the job description, and get an ATS-proof
                  CV that passes both automated screenings and recruiter reviews.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <Badge variant="secondary">Keyword optimization</Badge>
                  <Badge variant="secondary">Standard headers</Badge>
                  <Badge variant="secondary">Quantified metrics</Badge>
                  <Badge variant="secondary">Single-column layout</Badge>
                  <Badge variant="secondary">ATS score analysis</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
