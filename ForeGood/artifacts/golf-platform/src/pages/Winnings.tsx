import { useState } from "react";
import { useGetMyWinnings, useClaimWinning } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Trophy, Upload, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export default function Winnings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: winnings, isLoading } = useGetMyWinnings();
  
  const [claimDialog, setClaimDialog] = useState<{ isOpen: boolean, winnerId: number | null }>({ isOpen: false, winnerId: null });
  const [proofUrl, setProofUrl] = useState("");

  const claimMutation = useClaimWinning({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/winners/my"] });
        setClaimDialog({ isOpen: false, winnerId: null });
        setProofUrl("");
        toast({ title: "Claim submitted", description: "Your proof has been sent for verification." });
      },
      onError: (err) => {
        toast({ title: "Claim failed", description: err.error, variant: "destructive" });
      }
    }
  });

  const submitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (claimDialog.winnerId && proofUrl) {
      claimMutation.mutate({ id: claimDialog.winnerId, data: { proofUrl } });
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending_claim': return <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Action Required</span>;
      case 'verifying': return <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold flex items-center gap-1"><Clock className="w-3 h-3"/> Verifying</span>;
      case 'approved': return <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 text-xs font-semibold flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Approved</span>;
      case 'rejected': return <span className="px-2.5 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-semibold">Rejected</span>;
      case 'paid': return <span className="px-2.5 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wide">Paid</span>;
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-4xl font-display font-bold text-white mb-2">My Winnings</h1>
        <p className="text-muted-foreground">Track your prizes and submit claims for payment.</p>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-muted-foreground text-sm font-medium border-b border-white/10">
                <th className="px-6 py-4">Draw</th>
                <th className="px-6 py-4">Match Type</th>
                <th className="px-6 py-4">Prize Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading...</td>
                </tr>
              ) : winnings?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Trophy className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                    <p className="text-white font-medium mb-1">No winnings yet</p>
                    <p className="text-sm text-muted-foreground">Keep entering scores to increase your chances!</p>
                  </td>
                </tr>
              ) : (
                winnings?.map((win) => (
                  <tr key={win.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-white font-medium">
                      {win.draw ? `${win.draw.month} ${win.draw.year}` : `Draw #${win.drawEntryId}`}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {win.matchType} Matches
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-primary">${win.prizeAmount.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(win.paymentStatus)}
                      {win.rejectionReason && win.paymentStatus === 'rejected' && (
                        <p className="text-xs text-destructive mt-1 max-w-[200px]">{win.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(win.paymentStatus === 'pending_claim' || win.paymentStatus === 'rejected') && (
                        <button
                          onClick={() => setClaimDialog({ isOpen: true, winnerId: win.id })}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg text-sm font-medium transition-colors"
                        >
                          <Upload className="w-4 h-4" /> Claim Prize
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={claimDialog.isOpen} onOpenChange={(open) => setClaimDialog(prev => ({ ...prev, isOpen: open }))}>
        <DialogContent className="bg-card border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-bold">Claim Your Prize</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Please provide a link to proof of your identity (e.g., a secure document link) to verify and process your payment.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={submitClaim} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Proof Document URL</label>
              <input 
                type="url" required
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="https://..."
              />
            </div>
            <DialogFooter className="pt-4">
              <button 
                type="button" 
                onClick={() => setClaimDialog({ isOpen: false, winnerId: null })}
                className="px-4 py-2 text-muted-foreground hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={claimMutation.isPending}
                className="px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl gold-glow"
              >
                {claimMutation.isPending ? "Submitting..." : "Submit Claim"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
