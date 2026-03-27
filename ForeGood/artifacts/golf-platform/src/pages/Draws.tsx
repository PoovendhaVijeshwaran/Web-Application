import { useGetDraws, useGetMyDrawEntries } from "@workspace/api-client-react";
import { format } from "date-fns";
import { CalendarDays, Trophy, Hash, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Draws() {
  const { data: draws, isLoading: drawsLoading } = useGetDraws();
  const { data: entries, isLoading: entriesLoading } = useGetMyDrawEntries();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">Draw History</h1>
          <p className="text-muted-foreground">Past results, winning numbers, and your entries.</p>
        </div>
      </div>

      <div className="grid gap-6">
        {drawsLoading ? (
          <div className="h-64 bg-card/50 animate-pulse rounded-3xl" />
        ) : draws?.length === 0 ? (
          <div className="text-center py-16 bg-card/30 rounded-3xl border border-white/5">
            <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-white text-lg">No draws have been created yet.</p>
          </div>
        ) : (
          draws?.map((draw) => {
            const isCurrent = draw.status === "open";
            const myEntry = entries?.find(e => e.drawId === draw.id);
            const winningNums = draw.winningNumbers ? draw.winningNumbers.split(',') : [];
            const myNums = myEntry ? myEntry.numbers.split(',') : [];

            return (
              <div 
                key={draw.id} 
                className={cn(
                  "glass-card rounded-3xl overflow-hidden transition-all",
                  isCurrent ? "border-primary/30 shadow-[0_0_40px_-10px_rgba(245,158,11,0.15)]" : "opacity-90"
                )}
              >
                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
                  {/* Left info */}
                  <div className="md:w-1/3 border-b md:border-b-0 md:border-r border-white/10 pb-6 md:pb-0 md:pr-8">
                    <div className="flex items-center gap-3 mb-4">
                      {isCurrent ? (
                        <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider rounded-full flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> Active Draw
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-white/10 text-muted-foreground text-xs font-bold uppercase tracking-wider rounded-full">
                          {draw.status}
                        </span>
                      )}
                      <span className="text-white font-medium">{draw.month} {draw.year}</span>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Jackpot Amount</p>
                        <p className={cn("text-3xl font-bold", isCurrent ? "text-primary gold-glow" : "text-white")}>
                          ${draw.jackpotAmount.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Prize Pool</p>
                          <p className="font-medium text-white">${draw.prizePool.toLocaleString()}</p>
                        </div>
                        {draw.rolloverAmount > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Rollover</p>
                            <p className="font-medium text-primary">+${draw.rolloverAmount.toLocaleString()}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right info */}
                  <div className="flex-1 flex flex-col justify-center">
                    
                    {/* Winning Numbers */}
                    {draw.status === "published" ? (
                      <div className="mb-6">
                        <p className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                          <Trophy className="w-4 h-4" /> Winning Numbers
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {winningNums.map((num, i) => (
                            <div key={i} className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/80 to-primary text-primary-foreground font-bold text-xl flex items-center justify-center shadow-lg">
                              {num}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mb-6">
                        <p className="text-sm text-muted-foreground mb-3">Winning Numbers</p>
                        <div className="flex gap-2">
                          {[1,2,3,4,5].map((i) => (
                            <div key={i} className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-bold text-white/30 text-xl">
                              ?
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* My Entry */}
                    <div className="bg-background/50 p-4 rounded-2xl border border-white/5">
                      <p className="text-sm font-medium text-white mb-3">Your Entry</p>
                      {myEntry ? (
                        <div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {myNums.map((num, i) => {
                              const isMatch = winningNums.includes(num);
                              return (
                                <div 
                                  key={i} 
                                  className={cn(
                                    "w-10 h-10 rounded-lg flex items-center justify-center font-bold border",
                                    isMatch && draw.status === "published"
                                      ? "bg-primary/20 border-primary text-primary"
                                      : "bg-card border-white/10 text-white"
                                  )}
                                >
                                  {num}
                                </div>
                              )
                            })}
                          </div>
                          {draw.status === "published" && (
                            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-white/10">
                              <span className="text-sm text-muted-foreground">Matches: <strong className="text-white">{myEntry.matchCount}</strong></span>
                              {myEntry.isWinner && (
                                <span className="text-sm font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded">
                                  Won ${myEntry.prizeAmount?.toLocaleString()}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No entry found for this draw.</p>
                      )}
                    </div>

                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
