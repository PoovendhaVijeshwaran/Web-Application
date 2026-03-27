import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, HeartHandshake, Target, Trophy } from "lucide-react";

export default function Home() {
  const { isAuthenticated, login } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-40 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Beautiful golf course at sunset" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8 max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-4">
              <Trophy className="w-4 h-4" />
              <span>Join the Ultimate Golfing Community</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white tracking-tight leading-tight">
              Play Golf. Win Prizes. <br/>
              <span className="gold-gradient-text">Change Lives.</span>
            </h1>
            
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Turn your latest 5 golf scores into lottery numbers. Win huge monthly jackpots while supporting charities that matter to you.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              {isAuthenticated ? (
                <Link 
                  href="/dashboard" 
                  className="w-full sm:w-auto px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full text-lg transition-all transform hover:-translate-y-1 gold-glow hover-gold-glow flex items-center justify-center gap-2"
                >
                  Go to Dashboard <ArrowRight className="w-5 h-5" />
                </Link>
              ) : (
                <button 
                  onClick={login}
                  className="w-full sm:w-auto px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full text-lg transition-all transform hover:-translate-y-1 gold-glow hover-gold-glow flex items-center justify-center gap-2"
                >
                  Start Winning Today <ArrowRight className="w-5 h-5" />
                </button>
              )}
              <a 
                href="#how-it-works"
                className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-full border border-white/10 text-lg transition-all"
              >
                How it Works
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-card/50 relative border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4">Three simple steps</h2>
            <p className="text-muted-foreground text-lg">Your hobby just became rewarding.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                title: "1. Play & Track",
                desc: "Log your golf scores (1-45). Your last 5 scores automatically become your entry numbers for the monthly draw."
              },
              {
                icon: Trophy,
                title: "2. Win Jackpots",
                desc: "Match 3, 4, or 5 numbers in our monthly draw to win massive cash prizes from the community pool."
              },
              {
                icon: HeartHandshake,
                title: "3. Give Back",
                desc: "A percentage of every subscription goes directly to your selected charity. You choose who you support."
              }
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="glass-card p-8 rounded-3xl text-center hover:-translate-y-2 transition-transform duration-300"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-display font-bold text-white mb-4">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full pointer-events-none opacity-20" />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-6">
            Ready to hit the green?
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Subscribe for $9.99/month. Includes automatic entry into all monthly draws and continuous support for your favorite charity.
          </p>
          
          <div className="glass-card p-8 md:p-12 rounded-[3rem] border border-primary/20 max-w-md mx-auto relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[50px] rounded-full" />
            
            <h3 className="text-2xl font-display font-bold text-white mb-2">Pro Membership</h3>
            <div className="flex items-end justify-center gap-1 mb-8">
              <span className="text-5xl font-bold text-white">$9.99</span>
              <span className="text-muted-foreground mb-2">/mo</span>
            </div>
            
            <ul className="space-y-4 mb-8 text-left">
              {['Automatic draw entries', 'Charity contribution tracking', 'Advanced score history', 'Priority payout processing'].map((feat, i) => (
                <li key={i} className="flex items-center gap-3 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            
            {!isAuthenticated && (
              <button 
                onClick={login}
                className="w-full py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl text-lg transition-all gold-glow"
              >
                Sign Up Now
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
