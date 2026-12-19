import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, TrendingUp, Users, Wheat, Timer, Phone } from "lucide-react";
import heroImg from "@/assets/hero-farm.jpg";
import wheatImg from "@/assets/Sharbati-wheat.jpg";
import riceImg from "@/assets/basmati-rice.jpg";
import tomatoesImg from "@/assets/tomatoes.jpg";
import potatoImg from "@/assets/potato.webp";
import onionImg from "@/assets/onions.jpg";
import sugarcaneImg from "@/assets/sugarcane.jpg";
import cottonImg from "@/assets/Cotton.jpg";
import soybeanImg from "@/assets/soyabean.jpg";
import produceImg from "@/assets/agri-produce.jpg";

const stats = [
  { value: "10,000+", label: "Registered Farmers" },
  { value: "5,000+", label: "Business Buyers" },
  { value: "₹50Cr+", label: "Traded Value" },
  { value: "98%", label: "Satisfaction Rate" },
];

const benefits = [
  { icon: TrendingUp, title: "Fair Prices", desc: "Competitive bidding ensures the best market price for your produce." },
  { icon: ShieldCheck, title: "No Middlemen", desc: "Direct farmer-to-buyer transactions eliminate unnecessary costs." },
  { icon: Users, title: "Wide Network", desc: "Access thousands of verified buyers and sellers across India." },
  { icon: Timer, title: "Fast Transactions", desc: "Digital process ensures quick bidding and secure payments." },
];

const featuredCrops = [
  { name: "Wheat", qty: "500 Quintals", price: "₹2,200/Qt", bids: 12, image: wheatImg },
  { name: "Rice (Basmati)", qty: "300 Quintals", price: "₹3,500/Qt", bids: 8, image: riceImg },
  { name: "Tomatoes", qty: "200 Quintals", price: "₹1,800/Qt", bids: 15, image: tomatoesImg },
  { name: "Potatoes", qty: "400 Quintals", price: "₹1,200/Qt", bids: 6, image: potatoImg },
];

const testimonials = [
  { name: "Ramesh Patel", role: "Farmer, Gujarat", text: "Agri Bid helped me get 30% more for my wheat crop. No middlemen, just fair bidding!" },
  { name: "Priya Foods Ltd.", role: "Buyer, Maharashtra", text: "We source fresh produce directly from farmers at competitive prices. Great platform!" },
  { name: "Suresh Kumar", role: "Farmer, Punjab", text: "Simple to use. I listed my rice and got bids within hours. Highly recommended." },
];

const Index = () => {
  const userProfile = typeof window !== "undefined" ? localStorage.getItem("userProfile") : null;
  const parsedProfile = userProfile ? JSON.parse(userProfile) : null;

  const [reviews, setReviews] = useState<Array<{ name: string; crop: string; rating: number; comment: string }>>([]);
  const [reviewForm, setReviewForm] = useState({ crop: "", rating: 5, comment: "" });

  useEffect(() => {
    const savedReviews = localStorage.getItem("userReviews");
    if (savedReviews) {
      setReviews(JSON.parse(savedReviews));
    }
  }, []);

  const addReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedProfile || parsedProfile.type !== "buyer") {
      alert("Only registered buyers can add reviews after purchase.");
      return;
    }
    if (!reviewForm.crop || !reviewForm.comment) {
      alert("Please enter crop and comment.");
      return;
    }
    const newReview = {
      name: parsedProfile.name || "Buyer",
      crop: reviewForm.crop,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    };
    const next = [newReview, ...reviews];
    setReviews(next);
    localStorage.setItem("userReviews", JSON.stringify(next));
    setReviewForm({ crop: "", rating: 5, comment: "" });
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="Agricultural farmland" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/30" />
        </div>
        <div className="container relative z-10 py-20">
          <div className="max-w-2xl animate-fade-in">
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-semibold mb-6">
              🌾 India's Digital Agricultural Marketplace
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-extrabold leading-tight mb-6 text-primary-foreground">
              Sell Your Crops at the <span className="text-accent">Best Price</span>
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl">
              Connect directly with buyers through transparent bidding. No middlemen, fair prices, instant transactions.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register/farmer">
                <Button variant="hero" size="lg">
                  List Your Crops <ArrowRight className="ml-1 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/marketplace">
                <Button variant="outline-light" size="lg">
                  Start Bidding
                </Button>
              </Link>
              <a href="tel:+911234567890">
                <Button variant="outline-light" size="lg">
                  <Phone className="h-4 w-4 mr-1" /> Call Us
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary text-primary-foreground py-10">
        <div className="container grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-3xl md:text-4xl font-bold font-display">{s.value}</div>
              <div className="text-sm text-primary-foreground/70 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-background">
        <div className="container text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">How Agri Bid Works</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">Simple, transparent, and efficient. Get started in minutes.</p>
        </div>
        <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { step: "01", title: "Register", desc: "Sign up as a Farmer or Buyer in minutes." },
            { step: "02", title: "List Crops", desc: "Farmers add produce with base price and images." },
            { step: "03", title: "Place Bids", desc: "Buyers compete with transparent bids." },
            { step: "04", title: "Sell & Earn", desc: "Highest bid wins. Secure digital transaction." },
          ].map((item) => (
            <div key={item.step} className="text-center group">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary font-display text-2xl font-bold flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold mb-2 font-display">{item.title}</h3>
              <p className="text-muted-foreground text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-secondary/50">
        <div className="container text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">Why Choose Agri Bid?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">Built for farmers and buyers who want transparency and fair deals.</p>
        </div>
        <div className="container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b) => (
            <div key={b.title} className="bg-card rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border border-border">
              <b.icon className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-display text-lg font-semibold mb-2">{b.title}</h3>
              <p className="text-sm text-muted-foreground">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="py-20 bg-background">
        <div className="container text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">Featured Products</h2>
          <p className="text-muted-foreground">Active auctions from verified farmers</p>
        </div>
        <div className="container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCrops.map((crop) => (
            <div key={crop.name} className="bg-card rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative h-40 overflow-hidden">
                <img src={crop.image ?? produceImg} alt={crop.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/25" />
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-lg mb-1">{crop.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">{crop.qty}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary">{crop.price}</span>
                  <span className="text-xs text-muted-foreground">{crop.bids} bids</span>
                </div>
                <Link to="/marketplace">
                  <Button variant="cta" size="sm" className="w-full mt-4">Place Bid</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-secondary/50">
        <div className="container text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">What People Say</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">Real feedback from buyers and sellers using Agri Bid to trade crop batches.</p>
        </div>

        <div className="container grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-card rounded-lg p-6 shadow-sm border border-border">
              <p className="text-muted-foreground italic mb-4">"{t.text}"</p>
              <div>
                <div className="font-semibold">{t.name}</div>
                <div className="text-sm text-muted-foreground">{t.role}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="container grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {reviews.length > 0 ? reviews.map((r, idx) => (
            <div key={`${r.name}-${idx}`} className="bg-card rounded-lg p-6 shadow-sm border border-border">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <span className="font-semibold">{r.name}</span> reviewed <span className="font-semibold">{r.crop}</span>
                </div>
                <div className="text-xs text-yellow-500">{Array.from({ length: r.rating }, (_, i) => "★").join("")}</div>
              </div>
              <p className="text-sm text-muted-foreground">{r.comment}</p>
            </div>
          )) : (
            <div className="bg-card rounded-lg p-6 shadow-sm border border-border md:col-span-2">
              <p className="text-muted-foreground">No buyer reviews yet. Be the first to add one!</p>
            </div>
          )}
        </div>

        <div className="container max-w-2xl mx-auto bg-card rounded-lg p-6 border border-border">
          <h3 className="text-xl font-display font-semibold mb-4">Submit Your Product Review</h3>
          <form onSubmit={addReview} className="space-y-3">
            <input
              type="text"
              className="w-full border border-border rounded px-3 py-2"
              placeholder="Crop purchased (e.g., Wheat, Rice)"
              value={reviewForm.crop}
              onChange={(e) => setReviewForm({ ...reviewForm, crop: e.target.value })}
              required
            />
            <div className="flex items-center gap-3">
              <label className="text-sm">Rating:</label>
              <select
                className="border border-border rounded px-2 py-1"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} star{r !== 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <textarea
              className="w-full border border-border rounded px-3 py-2"
              rows={4}
              placeholder="Write your review about the product experience..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              required
            />
            <Button type="submit" variant="cta" className="w-full">Submit Review</Button>
          </form>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground text-center">
        <div className="container max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-foreground/80 mb-8">Join thousands of farmers and buyers already trading on Agri Bid.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register/farmer">
              <Button variant="hero" size="lg">Register as Farmer</Button>
            </Link>
            <Link to="/register/buyer">
              <Button variant="outline-light" size="lg">Register as Buyer</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
