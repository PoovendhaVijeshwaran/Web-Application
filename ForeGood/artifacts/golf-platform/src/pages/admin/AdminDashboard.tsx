import { useState, useEffect } from "react";
import {
  useAdminGetAnalytics,
  useAdminGetUsers,
  useAdminGetDraws,
  useAdminCreateDraw,
  useAdminRunDraw,
  useAdminPublishDraw,
  useAdminGetCharities,
  useAdminGetWinners,
  useAdminVerifyWinner,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard,
  Users,
  Trophy,
  Heart,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Check,
  X,
  Play,
  Eye,
  Calendar,
  DollarSign,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("analytics");

  const tabs = [
    { id: "analytics", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "draws", label: "Draws", icon: Trophy },
    { id: "winners", label: "Winners", icon: ShieldCheck },
    { id: "charities", label: "Charities", icon: Heart },
  ];

  return (
    <div className="flex min-h-[calc(100vh-80px)]">
      <div className="w-64 border-r border-white/5 bg-card/30 p-6 hidden md:flex flex-col gap-2">
        <div className="mb-4">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Admin Panel</span>
          <p className="text-xs text-muted-foreground mt-1">vijeshkumar0504@gmail.com</p>
        </div>
        <nav className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="md:hidden w-full overflow-x-auto border-b border-white/5 bg-card/30 flex p-3 gap-2 absolute left-0 z-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap flex-shrink-0",
              activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground bg-white/5"
            )}
          >
            <tab.icon className="w-3 h-3" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 md:p-8 pt-20 md:pt-8 overflow-y-auto">
        {activeTab === "analytics" && <AnalyticsView />}
        {activeTab === "users" && <UsersView />}
        {activeTab === "draws" && <DrawsView />}
        {activeTab === "winners" && <WinnersView />}
        {activeTab === "charities" && <CharitiesView />}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: React.ReactNode; sub?: string; color?: string }) {
  return (
    <div className="glass-card p-5 rounded-2xl border border-white/5">
      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">{label}</p>
      <p className={cn("text-2xl font-bold", color ?? "text-white")}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

function AnalyticsView() {
  const { data: a, isLoading } = useAdminGetAnalytics();

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-display font-bold text-white">Platform Overview</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={a?.totalUsers ?? 0} />
        <StatCard label="Active Subscriptions" value={a?.activeSubscriptions ?? 0} color="text-green-400" />
        <StatCard label="Total Revenue" value={`$${(a?.totalRevenue ?? 0).toLocaleString()}`} color="text-primary" />
        <StatCard label="Prize Pool" value={`$${(a?.prizePoolBalance ?? 0).toLocaleString()}`} color="text-amber-400" />
        <StatCard label="Total Draws" value={a?.totalDraws ?? 0} />
        <StatCard label="Total Winners" value={a?.totalWinners ?? 0} />
        <StatCard label="Pending Verifications" value={a?.pendingVerifications ?? 0} color={(a?.pendingVerifications ?? 0) > 0 ? "text-red-400" : "text-white"} />
        <StatCard label="Charity Raised" value={`$${(a?.totalCharityDonations ?? 0).toLocaleString()}`} color="text-emerald-400" />
      </div>

      {(a?.recentUsers?.length ?? 0) > 0 && (
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Recent Sign-ups</h3>
          <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-muted-foreground border-b border-white/5">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {a?.recentUsers?.map((u: any) => (
                  <tr key={u.id} className="text-white">
                    <td className="px-5 py-3 font-medium">{u.firstName} {u.lastName}</td>
                    <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={u.subscriptionStatus} />
                    </td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function UsersView() {
  const { data } = useAdminGetUsers({ page: 1, limit: 100 });
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-display font-bold text-white">All Users</h2>
        <span className="text-sm text-muted-foreground">{data?.total ?? 0} total</span>
      </div>

      <div className="space-y-3">
        {data?.users.map((u: any) => (
          <div key={u.id} className="glass-card rounded-2xl border border-white/5 overflow-hidden">
            <button
              className="w-full flex items-center justify-between p-5 text-left hover:bg-white/[0.02] transition-colors"
              onClick={() => setExpanded(expanded === u.id ? null : u.id)}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                  {u.firstName?.[0] ?? u.email?.[0] ?? "?"}
                </div>
                <div>
                  <p className="font-semibold text-white">
                    {u.firstName || u.lastName ? `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() : "Unnamed User"}
                  </p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <StatusBadge status={u.subscriptionStatus} />
                <span className={cn("text-xs px-2 py-1 rounded font-medium",
                  u.role === "admin" ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
                )}>{u.role}</span>
                {expanded === u.id ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </div>
            </button>

            {expanded === u.id && (
              <UserDetails userId={u.id} user={u} />
            )}
          </div>
        ))}

        {!data?.users.length && (
          <EmptyState message="No users have signed up yet." />
        )}
      </div>
    </div>
  );
}

function UserDetails({ userId, user }: { userId: string; user: any }) {
  const { data: scores } = useQueryScores(userId);
  const { data: sub } = useQuerySub(userId);

  return (
    <div className="border-t border-white/5 p-5 bg-white/[0.02] space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Sign-up Details</p>
          <DetailRow label="Full Name" value={`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "—"} />
          <DetailRow label="Email" value={user.email ?? "—"} />
          <DetailRow label="Role" value={user.role ?? "user"} />
          <DetailRow label="Joined" value={new Date(user.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} />
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Subscription</p>
          {sub ? (
            <>
              <DetailRow label="Plan" value={sub.plan === "monthly" ? "Monthly ($9.99/mo)" : "Yearly ($99.99/yr)"} />
              <DetailRow label="Status" value={<StatusBadge status={sub.status} />} />
              <DetailRow label="Started" value={sub.currentPeriodStart ? new Date(sub.currentPeriodStart).toLocaleDateString() : "—"} />
              <DetailRow label="Renews" value={sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : "—"} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No active subscription</p>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">
            Golf Scores ({scores?.length ?? 0}/5)
          </p>
          {scores?.length ? (
            <div className="flex flex-wrap gap-2">
              {scores.map((s: any) => (
                <div key={s.id} className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                  <Star className="w-3 h-3 text-primary" />
                  <span className="text-white font-bold text-sm">{s.score}</span>
                  <span className="text-muted-foreground text-xs">{new Date(s.playedAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No scores yet</p>
          )}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <DetailRow label="Donation %" value={`${user.donationPercentage ?? 10}%`} />
        {user.selectedCharityId && (
          <DetailRow label="Charity ID" value={String(user.selectedCharityId)} />
        )}
      </div>
    </div>
  );
}

function useQueryScores(userId: string) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/admin/users/${userId}/scores`, { credentials: "include" })
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData([]));
  }, [userId]);

  return { data };
}

function useQuerySub(userId: string) {
  const [data, setData] = useState<any>(undefined);

  useEffect(() => {
    fetch(`/api/admin/users/${userId}/subscription`, { credentials: "include" })
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, [userId]);

  return { data };
}

function DrawsView() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: draws, isLoading } = useAdminGetDraws();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ month: currentMonthName(), year: new Date().getFullYear(), prizePool: 50000 });

  const createMutation = useAdminCreateDraw({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/draws"] });
      setShowForm(false);
      toast({ title: "Draw created", description: "New draw is now open for entries." });
    },
  });
  const runMutation = useAdminRunDraw({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/draws"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/winners"] });
      toast({ title: "Draw completed!", description: "Winners have been selected." });
    },
  });
  const publishMutation = useAdminPublishDraw({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/draws"] });
      toast({ title: "Results published", description: "Winners can now see their results." });
    },
  });

  if (isLoading) return <LoadingState />;

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-display font-bold text-white">Draw Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-medium text-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          Create New Draw
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 rounded-2xl border border-primary/20 space-y-4">
          <h3 className="text-lg font-bold text-white">New Monthly Draw</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-muted-foreground mb-2">Month</label>
              <select
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary"
              >
                {months.map((m) => <option key={m} value={m} className="bg-[#0d1b2a]">{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-2">Year</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-2">Prize Pool ($)</label>
              <input
                type="number"
                value={form.prizePool}
                onChange={(e) => setForm({ ...form, prizePool: parseFloat(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => createMutation.mutate({ data: { month: form.month, year: form.year, prizePool: form.prizePool } })}
              disabled={createMutation.isPending}
              className="bg-primary text-primary-foreground px-5 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
            >
              {createMutation.isPending ? "Creating..." : "Create Draw"}
            </button>
            <button onClick={() => setShowForm(false)} className="text-muted-foreground text-sm px-4 py-2 hover:text-white">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {draws?.map((draw: any) => (
          <div key={draw.id} className="glass-card p-6 rounded-2xl border border-white/5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold text-white">{draw.month} {draw.year}</h3>
                  <DrawStatusBadge status={draw.status} />
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                  <span>Prize Pool: <strong className="text-white">${draw.prizePool?.toLocaleString()}</strong></span>
                  <span>Jackpot: <strong className="text-primary">${draw.jackpotAmount?.toLocaleString()}</strong></span>
                  {draw.rolloverAmount > 0 && (
                    <span>Rollover: <strong className="text-amber-400">${draw.rolloverAmount?.toLocaleString()}</strong></span>
                  )}
                </div>
                {draw.winningNumbers && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-muted-foreground">Winning Numbers:</span>
                    <div className="flex gap-2">
                      {draw.winningNumbers.split(",").map((n: string, i: number) => (
                        <span key={i} className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-sm flex items-center justify-center">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {draw.publishedAt && (
                  <p className="text-xs text-muted-foreground">Published: {new Date(draw.publishedAt).toLocaleDateString()}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {draw.status === "open" && (
                  <button
                    onClick={() => runMutation.mutate({ id: draw.id })}
                    disabled={runMutation.isPending}
                    className="flex items-center gap-2 bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/20 px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
                  >
                    <Play className="w-4 h-4" />
                    Run Draw
                  </button>
                )}
                {draw.status === "completed" && (
                  <button
                    onClick={() => publishMutation.mutate({ id: draw.id })}
                    disabled={publishMutation.isPending}
                    className="flex items-center gap-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/20 px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
                  >
                    <Eye className="w-4 h-4" />
                    Publish Results
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {!draws?.length && (
          <EmptyState message="No draws created yet. Create the first draw to get started." />
        )}
      </div>
    </div>
  );
}

function WinnersView() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: winners, isLoading } = useAdminGetWinners();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const verifyMutation = useAdminVerifyWinner({
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/winners"] });
      toast({ title: "Winner updated", description: "The winner status has been updated." });
    },
  });

  if (isLoading) return <LoadingState />;

  const filtered = winners?.filter((w: any) => {
    if (filter === "all") return true;
    if (filter === "pending") return w.paymentStatus === "pending" || w.paymentStatus === "verifying" || w.paymentStatus === "pending_verification";
    if (filter === "approved") return w.paymentStatus === "approved" || w.paymentStatus === "paid";
    if (filter === "rejected") return w.paymentStatus === "rejected";
    return true;
  }) ?? [];

  const pendingCount = winners?.filter((w: any) =>
    w.paymentStatus === "pending" || w.paymentStatus === "verifying" || w.paymentStatus === "pending_verification"
  ).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-display font-bold text-white">Winners Management</h2>
        {pendingCount > 0 && (
          <span className="bg-red-500/20 text-red-400 border border-red-500/20 text-xs px-3 py-1 rounded-full font-medium">
            {pendingCount} pending verification
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all",
              filter === f ? "bg-primary text-primary-foreground" : "bg-white/5 text-muted-foreground hover:text-white"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((w: any) => (
          <div
            key={w.id}
            className={cn(
              "glass-card p-6 rounded-2xl border",
              (w.paymentStatus === "pending" || w.paymentStatus === "verifying" || w.paymentStatus === "pending_verification")
                ? "border-amber-500/30"
                : w.paymentStatus === "approved" || w.paymentStatus === "paid"
                ? "border-green-500/20"
                : "border-white/5"
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-xl font-bold text-primary">${parseFloat(String(w.prizeAmount)).toLocaleString()}</h3>
                  <MatchTypeBadge matchType={w.matchType} />
                  <WinnerStatusBadge status={w.paymentStatus} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Winner</p>
                    {w.user ? (
                      <>
                        <p className="text-white font-medium">{w.user.firstName} {w.user.lastName}</p>
                        <p className="text-muted-foreground text-sm">{w.user.email}</p>
                      </>
                    ) : (
                      <p className="text-muted-foreground text-sm">User ID: {w.userId}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Draw</p>
                    {w.draw ? (
                      <>
                        <p className="text-white font-medium">{w.draw.month} {w.draw.year}</p>
                        {w.draw.winningNumbers && (
                          <div className="flex gap-1">
                            {w.draw.winningNumbers.split(",").map((n: string, i: number) => (
                              <span key={i} className="w-6 h-6 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center">
                                {n}
                              </span>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-muted-foreground text-sm">Draw #{w.drawEntryId}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span>Won: {new Date(w.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
                  {w.verifiedAt && <span>Verified: {new Date(w.verifiedAt).toLocaleDateString()}</span>}
                  {w.rejectionReason && <span className="text-red-400">Reason: {w.rejectionReason}</span>}
                </div>

                {w.proofUrl && (
                  <a
                    href={w.proofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Uploaded Proof
                  </a>
                )}
              </div>

              {(w.paymentStatus === "pending" || w.paymentStatus === "verifying" || w.paymentStatus === "pending_verification") && (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => verifyMutation.mutate({ id: w.id, data: { action: "approve" } })}
                    disabled={verifyMutation.isPending}
                    className="flex items-center gap-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/20 px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => verifyMutation.mutate({ id: w.id, data: { action: "reject", rejectionReason: "Invalid proof document" } })}
                    disabled={verifyMutation.isPending}
                    className="flex items-center gap-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/20 px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <EmptyState message={filter === "all" ? "No winners recorded yet." : `No ${filter} winners.`} />
        )}
      </div>
    </div>
  );
}

function CharitiesView() {
  const { data: charities, isLoading } = useAdminGetCharities();

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-white">Charity Management</h2>

      <div className="grid md:grid-cols-2 gap-4">
        {charities?.map((c: any) => (
          <div key={c.id} className="glass-card p-5 rounded-2xl border border-white/5 flex gap-4 items-start">
            <div className="w-14 h-14 rounded-xl bg-white/5 overflow-hidden flex-shrink-0 flex items-center justify-center">
              {c.imageUrl ? (
                <img src={c.imageUrl} className="w-full h-full object-cover" alt={c.name} />
              ) : (
                <Heart className="w-6 h-6 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white">{c.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-muted-foreground uppercase">{c.category}</span>
                </div>
                <span className={cn("text-xs px-2 py-1 rounded font-medium", c.isActive ? "bg-green-500/10 text-green-400" : "bg-white/5 text-muted-foreground")}>
                  {c.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{c.description}</p>
              <p className="text-sm text-emerald-400 font-medium mt-2">
                <DollarSign className="inline w-3 h-3" />
                Raised: ${parseFloat(String(c.totalRaised)).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground min-w-[100px]">{label}:</span>
      <span className="text-sm text-white">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string | null | undefined }) {
  const s = status ?? "none";
  const map: Record<string, string> = {
    active: "bg-green-500/10 text-green-400",
    cancelled: "bg-red-500/10 text-red-400",
    expired: "bg-orange-500/10 text-orange-400",
    none: "bg-white/5 text-muted-foreground",
  };
  return (
    <span className={cn("text-xs px-2 py-1 rounded font-medium capitalize", map[s] ?? map.none)}>
      {s === "none" ? "No Sub" : s}
    </span>
  );
}

function DrawStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    open: "bg-blue-500/10 text-blue-400",
    completed: "bg-amber-500/10 text-amber-400",
    published: "bg-green-500/10 text-green-400",
    pending: "bg-white/5 text-muted-foreground",
  };
  return (
    <span className={cn("text-xs px-2 py-1 rounded font-medium capitalize", map[status] ?? "bg-white/5 text-muted-foreground")}>
      {status}
    </span>
  );
}

function WinnerStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-400",
    verifying: "bg-amber-500/10 text-amber-400",
    pending_verification: "bg-amber-500/10 text-amber-400",
    approved: "bg-green-500/10 text-green-400",
    paid: "bg-green-500/10 text-green-400",
    rejected: "bg-red-500/10 text-red-400",
  };
  const labels: Record<string, string> = {
    pending: "Pending",
    verifying: "Verifying",
    pending_verification: "Needs Verification",
    approved: "Approved",
    paid: "Paid",
    rejected: "Rejected",
  };
  return (
    <span className={cn("text-xs px-2 py-1 rounded font-medium", map[status] ?? "bg-white/5 text-muted-foreground")}>
      {labels[status] ?? status}
    </span>
  );
}

function MatchTypeBadge({ matchType }: { matchType: string }) {
  const isJackpot = matchType === "5-match";
  return (
    <span className={cn("text-xs px-2 py-1 rounded font-bold", isJackpot ? "bg-primary/20 text-primary" : "bg-white/10 text-white")}>
      {matchType} {isJackpot ? "🏆 Jackpot" : ""}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-16 text-center border border-white/5 border-dashed rounded-2xl text-muted-foreground">
      {message}
    </div>
  );
}

function currentMonthName() {
  return new Date().toLocaleString("en-US", { month: "long" });
}
