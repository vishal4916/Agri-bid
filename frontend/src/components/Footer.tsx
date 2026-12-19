import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-display text-xl font-bold mb-3">Agri Bid</h3>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              Connecting farmers directly with buyers through transparent digital bidding. Fair prices, no middlemen.
            </p>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><Link to="/" className="hover:text-accent transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-accent transition-colors">How It Works</Link></li>
              <li><Link to="/marketplace" className="hover:text-accent transition-colors">Marketplace</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold mb-3">Register</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><Link to="/register/farmer" className="hover:text-accent transition-colors">Farmer Registration</Link></li>
              <li><Link to="/register/buyer" className="hover:text-accent transition-colors">Buyer Registration</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold mb-3">Contact</h4>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-accent" /> +91 12345 67890</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-accent" /> info@agribid.in</li>
              <li className="flex items-start gap-2"><MapPin className="h-4 w-4 text-accent mt-0.5" /> Agricultural Hub, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} Agri Bid. All rights reserved. Empowering Farmers, Enabling Growth.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
