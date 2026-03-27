import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Menu, X, Trophy, LogOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();
  const { user, isAuthenticated, login, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/draws", label: "Draws" },
    { href: "/charities", label: "Charities" },
    { href: "/winnings", label: "Winnings" },
  ];

  if (user?.role === "admin") {
    navLinks.push({ href: "/admin", label: "Admin Panel" });
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 group-hover:gold-glow transition-all duration-300">
                <Trophy className="w-5 h-5 text-primary" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-white group-hover:gold-gradient-text transition-all duration-300">
                GolfPrize
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {isAuthenticated && (
              <div className="flex items-center gap-6">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "text-sm font-medium transition-colors duration-200 hover:text-primary relative py-2",
                      location === link.href ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {link.label}
                    {location === link.href && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                      />
                    )}
                  </Link>
                ))}
              </div>
            )}
            
            <div className="flex items-center gap-4 pl-6 border-l border-white/10">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.username || 'G'}&background=F59E0B&color=0f172a`}
                      alt="Profile" 
                      className="w-8 h-8 rounded-full border border-primary/20"
                    />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={logout}
                    className="text-muted-foreground hover:text-white"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Button 
                  onClick={login}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-full px-6 gold-glow hover-gold-glow transition-all"
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-muted-foreground hover:text-white transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden border-t border-white/5 bg-card/95 backdrop-blur-xl absolute top-full left-0 w-full"
        >
          <div className="px-4 py-6 space-y-4">
            {isAuthenticated ? (
              <>
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "block px-4 py-3 rounded-xl text-base font-medium transition-colors",
                      location === link.href 
                        ? "bg-primary/10 text-primary border border-primary/20" 
                        : "text-muted-foreground hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-4 mt-4 border-t border-white/5">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-muted-foreground hover:text-white"
                    onClick={() => { setIsMobileMenuOpen(false); logout(); }}
                  >
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <Button 
                onClick={() => { setIsMobileMenuOpen(false); login(); }}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl py-6"
              >
                Sign In
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
}
