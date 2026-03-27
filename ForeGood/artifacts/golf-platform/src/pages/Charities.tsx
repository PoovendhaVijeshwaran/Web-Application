import { useState } from "react";
import { useGetCharities, useSelectCharity, useGetMyProfile, useUpdateDonationPercentage } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Heart, Search, CheckCircle2, TrendingUp } from "lucide-react";

export default function Charities() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  
  const { data: charities, isLoading } = useGetCharities({ search: search || undefined, category: category || undefined });
  const { data: profile } = useGetMyProfile();

  const selectMutation = useSelectCharity({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
        toast({ title: "Charity updated", description: "Your support has been redirected." });
      }
    }
  });

  const donationMutation = useUpdateDonationPercentage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
        toast({ title: "Donation amount updated" });
      }
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/10 flex items-center justify-center mb-6">
          <Heart className="w-8 h-8 text-rose-500" />
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
          Choose Who You Support
        </h1>
        <p className="text-lg text-muted-foreground">
          Every subscription matters. Select a charity below and we'll route a percentage of your monthly fee directly to their cause.
        </p>
      </div>

      {/* Control Bar */}
      <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="flex w-full md:w-auto gap-4">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search charities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-background border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-background border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-primary outline-none min-w-[150px]"
          >
            <option value="">All Categories</option>
            <option value="health">Health & Medical</option>
            <option value="education">Education</option>
            <option value="environment">Environment</option>
            <option value="community">Community</option>
          </select>
        </div>

        {profile?.selectedCharityId && (
          <div className="flex items-center gap-4 w-full md:w-auto bg-white/5 px-4 py-2 rounded-xl border border-white/10">
            <span className="text-sm font-medium text-white">Donation %:</span>
            <input 
              type="range" 
              min="10" max="100" step="5"
              value={profile.donationPercentage}
              onChange={(e) => donationMutation.mutate({ data: { percentage: parseInt(e.target.value) } })}
              className="w-32 accent-primary"
            />
            <span className="text-primary font-bold">{profile.donationPercentage}%</span>
          </div>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-80 bg-white/5 animate-pulse rounded-3xl" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {charities?.map((charity) => {
            const isSelected = profile?.selectedCharityId === charity.id;
            
            return (
              <div 
                key={charity.id} 
                className={`glass-card rounded-3xl overflow-hidden transition-all duration-300 flex flex-col ${isSelected ? 'ring-2 ring-primary shadow-[0_0_30px_-5px_rgba(245,158,11,0.3)] transform -translate-y-1' : 'hover:-translate-y-1'}`}
              >
                <div className="h-48 relative">
                  <img 
                    src={charity.imageUrl || `${import.meta.env.BASE_URL}images/charity-abstract.png`}
                    alt={charity.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-background/80 backdrop-blur border border-white/10 rounded-full text-xs font-medium text-white capitalize">
                      {charity.category}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground p-1.5 rounded-full">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{charity.name}</h3>
                  <p className="text-sm text-muted-foreground mb-6 flex-1 line-clamp-3">
                    {charity.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
                    <div className="flex items-center gap-2 text-sm text-white">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span>Raised: <span className="font-bold">${charity.totalRaised.toLocaleString()}</span></span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => selectMutation.mutate({ data: { charityId: charity.id } })}
                    disabled={isSelected || selectMutation.isPending}
                    className={`w-full py-3 rounded-xl font-semibold transition-all ${
                      isSelected 
                        ? 'bg-primary/10 text-primary cursor-default'
                        : 'bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20'
                    }`}
                  >
                    {isSelected ? "Currently Supporting" : "Support this Charity"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
