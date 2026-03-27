import { useState, FormEvent } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useGetMyScores, useAddScore, useGetMySubscription, useCreateCheckoutSession, useGetCurrentDraw, useGetMyProfile } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Plus, Trash2, Calendar, Target, Trophy, CreditCard, Heart, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddScoreOpen, setIsAddScoreOpen] = useState(false);
  const [scoreInput, setScoreInput] = useState("");
  const [courseInput, setCourseInput] = useState("");
  const [dateInput, setDateInput] = useState(new Date().toISOString().split('T')[0]);

  // Queries
  const { data: scores, isLoading: scoresLoading } = useGetMyScores();
  const { data: profile } = useGetMyProfile();
  const { data: subscription } = useGetMySubscription();
  const { data: currentDraw } = useGetCurrentDraw();

  // Mutations
  const addScoreMutation = useAddScore({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/scores"] });
        setIsAddScoreOpen(false);
        setScoreInput("");
        setCourseInput("");
        toast({ title: "Score added!", description: "Your latest score is locked in." });
      },
      onError: (err) => {
        toast({ title: "Failed to add score", description: err.error || "An error occurred", variant: "destructive" });
      }
    }
  });

  const checkoutMutation = useCreateCheckoutSession({
    mutation: {
      onSuccess: (data) => {
        // In a real app we'd redirect: window.location.href = data.url
        // For demo, invalidate sub and show toast
        queryClient.invalidateQueries({ queryKey: ["/api/subscriptions/my"] });
        queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
        toast({ title: "Subscription Activated", description: "You are now eligible for all draws!" });
      }
    }
  });

  const handleAddScore = (e: FormEvent) => {
    e.preventDefault();
    const scoreVal = parseInt(scoreInput);
    if (isNaN(scoreVal) || scoreVal < 1 || scoreVal > 45) {
      toast({ title: "Invalid Score", description: "Score must be between 1 and 45", variant: "destructive" });
      return;
    }
    
    addScoreMutation.mutate({
      data: {
        score: scoreVal,
        playedAt: new Date(dateInput).toISOString(),
        course: courseInput || undefined,
      }
    });
  };

  const isSubscribed = subscription?.status === "active" || profile?.subscriptionStatus === "active";
  const hasFiveScores = (scores?.length || 0) >= 5;
  const isEnteredInDraw = isSubscribed && hasFiveScores;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header & Subscription Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">My Dashboard</h1>
          <p className="text-muted-foreground">Manage your scores, track your progress, and see your impact.</p>
        </div>
        
        {!isSubscribed ? (
          <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-2xl flex items-center gap-4 w-full md:w-auto">
            <div className="p-3 bg-destructive/20 rounded-xl">
              <CreditCard className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Subscription Inactive</h3>
              <p className="text-sm text-destructive-foreground/80">Activate to enter monthly draws</p>
            </div>
            <button 
              onClick={() => checkoutMutation.mutate({ data: { plan: "monthly" } })}
              disabled={checkoutMutation.isPending}
              className="ml-auto px-4 py-2 bg-destructive hover:bg-destructive/90 text-white font-medium rounded-lg transition-colors"
            >
              {checkoutMutation.isPending ? "Activating..." : "Activate Now"}
            </button>
          </div>
        ) : (
          <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl flex items-center gap-4 w-full md:w-auto">
            <div className="p-3 bg-primary/20 rounded-xl">
              <Trophy className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Pro Member</h3>
              <p className="text-sm text-primary/80">Your subscription is active</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Scores */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-display font-bold text-white">Latest Scores</h2>
                <p className="text-sm text-muted-foreground">Your 5 most recent scores form your lottery numbers.</p>
              </div>
              <button 
                onClick={() => setIsAddScoreOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Score
              </button>
            </div>

            {scoresLoading ? (
              <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : scores?.length === 0 ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">No scores yet</h3>
                <p className="text-muted-foreground mb-6">Add your first golf score to start building your draw entry.</p>
                <button 
                  onClick={() => setIsAddScoreOpen(true)}
                  className="px-6 py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-colors"
                >
                  Add Your First Score
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {scores?.map((score, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={score.id}
                    className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary">{score.score}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{score.course || "Unknown Course"}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{format(new Date(score.playedAt), 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Draw & Charity */}
        <div className="space-y-6">
          
          {/* Current Draw Status */}
          <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[50px] rounded-full" />
            <h3 className="text-xl font-display font-bold text-white mb-6 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" /> Current Draw
            </h3>
            
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-1">Estimated Jackpot</p>
              <p className="text-4xl font-bold text-white">${currentDraw?.jackpotAmount?.toLocaleString() || "0"}</p>
              {currentDraw?.rolloverAmount ? (
                <span className="inline-block mt-2 text-xs font-medium bg-primary/20 text-primary px-2 py-1 rounded-md">
                  Includes Rollover
                </span>
              ) : null}
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-sm font-medium text-white mb-2">Entry Status</p>
              {isEnteredInDraw ? (
                <div className="flex items-center gap-2 text-green-400 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  You are officially entered!
                </div>
              ) : (
                <div className="text-sm text-amber-400/90 space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    Action Required
                  </div>
                  {!isSubscribed && <p className="text-xs text-muted-foreground ml-4">- Active subscription needed</p>}
                  {!hasFiveScores && <p className="text-xs text-muted-foreground ml-4">- {5 - (scores?.length || 0)} more scores needed</p>}
                </div>
              )}
            </div>

            {hasFiveScores && (
              <div className="mt-6">
                <p className="text-sm text-muted-foreground mb-2">Your Draw Numbers</p>
                <div className="flex gap-2">
                  {scores?.slice(0,5).map(s => (
                    <div key={s.id} className="w-10 h-10 rounded-lg bg-card border border-white/10 flex items-center justify-center font-bold text-white">
                      {s.score}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Charity Status */}
          <div className="glass-card rounded-3xl p-8">
            <h3 className="text-xl font-display font-bold text-white mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" /> Giving Back
            </h3>
            
            {profile?.selectedCharity ? (
              <div>
                <div className="w-full h-32 rounded-xl bg-white/5 border border-white/10 mb-4 overflow-hidden">
                  <img 
                    src={profile.selectedCharity.imageUrl || `${import.meta.env.BASE_URL}images/charity-abstract.png`}
                    className="w-full h-full object-cover opacity-60"
                    alt="Charity"
                  />
                </div>
                <h4 className="font-semibold text-white mb-1">{profile.selectedCharity.name}</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  You're donating {profile.donationPercentage}% of your subscription.
                </p>
                <Link href="/charities" className="text-sm text-primary hover:underline">
                  Change Charity / Amount
                </Link>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground text-sm mb-4">You haven't selected a charity to support yet.</p>
                <Link href="/charities" className="inline-block px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-sm font-medium">
                  Select Charity
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Add Score Modal */}
      <Dialog open={isAddScoreOpen} onOpenChange={setIsAddScoreOpen}>
        <DialogContent className="bg-card border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-bold">Add Golf Score</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Enter your gross score for the round. Must be a number between 1 and 45.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleAddScore} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Score (1-45)</label>
              <input 
                type="number" 
                min="1" max="45" required
                value={scoreInput}
                onChange={(e) => setScoreInput(e.target.value)}
                className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="e.g. 36"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Date Played</label>
              <input 
                type="date" required
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Course (Optional)</label>
              <input 
                type="text" 
                value={courseInput}
                onChange={(e) => setCourseInput(e.target.value)}
                className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="Augusta National"
              />
            </div>
            <DialogFooter className="pt-4">
              <button 
                type="button" 
                onClick={() => setIsAddScoreOpen(false)}
                className="px-4 py-2 text-muted-foreground hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={addScoreMutation.isPending}
                className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl gold-glow"
              >
                {addScoreMutation.isPending ? "Saving..." : "Save Score"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
