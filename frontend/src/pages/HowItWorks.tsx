import { Upload, Gavel, Trophy, Banknote, ShoppingCart, ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const steps = [
  { icon: Upload, title: "Farmer Lists Produce", desc: "Register and list your crops with quantity, base price, and images. Your listing goes live instantly." },
  { icon: Gavel, title: "Buyers Place Bids", desc: "Verified buyers browse listings and place competitive bids. All bids are transparent and visible." },
  { icon: Trophy, title: "Highest Bid Wins", desc: "When the auction timer ends, the highest bidder wins. Both parties are notified instantly." },
  { icon: Banknote, title: "Secure Transaction", desc: "Payment is processed securely. Farmer gets paid directly — no middlemen, no delays." },
];

const HowItWorks = () => {
  return (
    <div>
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">How It Works</h1>
          <p className="text-primary-foreground/80 text-lg">
            A simple 4-step process to sell or buy agricultural produce at the fairest price.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 bg-background">
        <div className="container max-w-2xl">
          {steps.map((step, i) => (
            <div key={step.title}>
              <div className="flex gap-6 items-start">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step {i + 1}</span>
                  <h3 className="text-xl font-display font-bold mt-1 mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </div>
              </div>
              {i < steps.length - 1 && (
                <div className="flex justify-start pl-7 py-4">
                  <ArrowDown className="h-6 w-6 text-border" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* No bid scenario */}
      <section className="py-20 bg-secondary/50">
        <div className="container max-w-2xl text-center">
          <ShoppingCart className="h-14 w-14 text-accent mx-auto mb-4" />
          <h2 className="text-3xl font-display font-bold mb-4">What If No Bids Are Received?</h2>
          <p className="text-muted-foreground text-lg mb-6">
            Don't worry — if an auction ends with no bids, the system automatically enables a <strong>Buy Now</strong> option. Buyers can purchase the produce directly at the farmer's listed price. No crop goes unsold on Agri Bid.
          </p>
          <Link to="/register/farmer">
            <Button variant="cta" size="lg">Get Started Today</Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;
