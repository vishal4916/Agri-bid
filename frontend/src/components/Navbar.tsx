import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Phone, User } from "lucide-react";
import logo from "@/assets/logo.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [profileInitials, setProfileInitials] = useState("");
  const [isFarmer, setIsFarmer] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkProfile = () => {
      const savedProfile = localStorage.getItem("userProfile");
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        const name = profile.business || profile.name || "";
        const initials = name.split(" ").map((word: string) => word[0]).join("").toUpperCase();
        setProfileInitials(initials);
        setIsFarmer(profile.type === "farmer");
        setHasProfile(true);
      } else {
        setHasProfile(false);
        setIsFarmer(false);
      }
    };

    checkProfile();
    window.addEventListener("storage", checkProfile);
    return () => window.removeEventListener("storage", checkProfile);
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="Agri Bid" className="h-9 w-9" />
          <span className="font-display text-xl font-bold text-primary">Agri Bid</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? "text-primary bg-primary/10"
                  : "text-foreground/70 hover:text-primary hover:bg-primary/5"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <a href="tel:+911234567890" className="flex items-center gap-1.5 text-sm font-medium text-primary">
            <Phone className="h-4 w-4" />
            Call Now
          </a>
          {hasProfile && isFarmer && (
            <Link to="/my-crops">
              <Button variant="outline" size="sm">My Crops</Button>
            </Link>
          )}
          {hasProfile ? (
            <Link to="/profile" className="flex items-center">
              <Avatar className="h-9 w-9 cursor-pointer hover:opacity-80 transition-opacity">
                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${profileInitials}`} />
                <AvatarFallback>{profileInitials}</AvatarFallback>
              </Avatar>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="outline" size="sm">Login</Button>
              </Link>
              <Link to="/register/farmer">
                <Button variant="cta" size="sm">Register</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-border bg-card pb-4 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={`block px-6 py-3 text-sm font-medium ${
                location.pathname === link.to ? "text-primary bg-primary/10" : "text-foreground/70"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="px-6 pt-2 flex flex-col gap-2">
            <a href="tel:+911234567890" className="flex items-center gap-2 text-sm font-medium text-primary py-2">
              <Phone className="h-4 w-4" /> Call Now
            </a>
            {hasProfile && isFarmer && (
              <Link to="/my-crops" onClick={() => setOpen(false)}>
                <Button variant="outline" className="w-full">My Crops</Button>
              </Link>
            )}
            {hasProfile ? (
              <Link to="/profile" onClick={() => setOpen(false)} className="w-full">
                <Button variant="cta" className="w-full flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${profileInitials}`} />
                    <AvatarFallback>{profileInitials}</AvatarFallback>
                  </Avatar>
                  View Profile
                </Button>
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">Login</Button>
                </Link>
                <Link to="/register/farmer" onClick={() => setOpen(false)}>
                  <Button variant="cta" className="w-full">Register</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
