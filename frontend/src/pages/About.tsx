import { Target, Eye, Heart, Sprout } from "lucide-react";

const About = () => {
  return (
    <div>
      {/* Hero */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">About Agri Bid</h1>
          <p className="text-primary-foreground/80 text-lg">
            Revolutionizing agricultural trade by connecting farmers directly with buyers through transparent digital bidding.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-background">
        <div className="container grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-card rounded-lg p-8 border border-border">
            <Target className="h-12 w-12 text-primary mb-4" />
            <h2 className="text-2xl font-display font-bold mb-3">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To empower farmers with fair pricing and eliminate dependence on middlemen by providing a transparent, digital auction platform for agricultural produce.
            </p>
          </div>
          <div className="bg-card rounded-lg p-8 border border-border">
            <Eye className="h-12 w-12 text-accent mb-4" />
            <h2 className="text-2xl font-display font-bold mb-3">Our Vision</h2>
            <p className="text-muted-foreground leading-relaxed">
              To become India's most trusted agricultural marketplace where every farmer receives the true value of their hard work.
            </p>
          </div>
        </div>
      </section>

      {/* Problems */}
      <section className="py-20 bg-secondary/50">
        <div className="container max-w-3xl text-center mb-12">
          <h2 className="text-3xl font-display font-bold mb-3">The Problem We're Solving</h2>
          <p className="text-muted-foreground">Indian farmers face critical challenges that reduce their earnings and livelihoods.</p>
        </div>
        <div className="container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl">
          {[
            "Dependence on middlemen who take large cuts",
            "Lack of transparent pricing in local mandis",
            "Limited access to large wholesale buyers",
            "Delayed payments causing financial stress",
            "Local mandi price manipulation",
            "No digital tools for price discovery",
          ].map((problem) => (
            <div key={problem} className="bg-card rounded-lg p-5 border border-border flex items-start gap-3">
              <Heart className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">{problem}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solution */}
      <section className="py-20 bg-background">
        <div className="container max-w-3xl text-center">
          <Sprout className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-display font-bold mb-4">How Agri Bid Helps</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Agri Bid provides a transparent digital auction system where farmers list their produce, set a base price, and buyers compete through open bidding. The highest bid wins, ensuring fair price discovery. If no bids are received, a Buy Now option lets buyers purchase at a fixed price — no produce goes unsold.
          </p>
        </div>
      </section>
    </div>
  );
};

export default About;
