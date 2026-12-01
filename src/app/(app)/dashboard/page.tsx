"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLE_LABELS } from "@/config/navigation";
import { AdminDashboard } from "@/features/admin-dashboard/admin-dashboard";
import { BusinessDashboard } from "@/features/business-dashboard/business-dashboard";
import { LearnerDashboard } from "@/features/learner-dashboard/learner-dashboard";
import { useSession } from "@/hooks/use-session";

export default function DashboardPage() {
  const { session } = useSession();

  if (!session) {
    return null;
  }

  const role = session.user.role;

  // UI-ADM-001: Admins see the same dashboard as the canonical /admin route.
  if (role === "ROLE_ADMIN") {
    return <AdminDashboard />;
  }

  // UI-BIZ-001: Business users see the same dashboard as the canonical
  // /business/dashboard route (one implementation; old /dashboard links keep working).
  if (role === "ROLE_BUSINESS") {
    return <BusinessDashboard />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Welcome, {session.user.name}</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {ROLE_LABELS[role]}
          {session.employer ? ` · ${session.employer.companyName}` : ""}
        </p>
      </div>

      {role === "ROLE_LEARNER" ? (
        <LearnerDashboard />
      ) : role === "ROLE_CONSULTANT" ? (
        <Card>
          <CardHeader>
            <CardTitle>Your consulting workspace</CardTitle>
            <CardDescription>Assigned consulting requests live in your workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/consultant">
                Open workspace <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        // ROLE_MENTOR: link-only shortcut (I4) — no Mentor data is fetched here.
        <Card>
          <CardHeader>
            <CardTitle>Your review queue</CardTitle>
            <CardDescription>
              Submissions waiting for review live in your review queue.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/mentor">
                Open review queue <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
