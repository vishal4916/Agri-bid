import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wheat, Search, Timer, TrendingUp, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import BiddingModal from "@/components/BiddingModal";
import { getCrops, placeBid, getImageUrl, getMessages, sendMessage } from "../api";
import { io } from "socket.io-client";
import wheatImg from "@/assets/Sharbati-wheat.jpg";
import riceImg from "@/assets/basmati-rice.jpg";
import tomatoesImg from "@/assets/tomatoes.jpg";
import potatoImg from "@/assets/potato.webp";
import onionImg from "@/assets/onions.jpg";
import sugarcaneImg from "@/assets/sugarcane.jpg";
import cottonImg from "@/assets/Cotton.jpg";
import soybeanImg from "@/assets/soyabean.jpg";
import produceImg from "@/assets/agri-produce.jpg";
import cerealsImg from "@/assets/cerals.jpg";
import wheatGrainsImg from "@/assets/wheat-grains.jpg";
import basmatiSpecialImg from "@/assets/Basmat_rice.jpg";

const initialCrops = [
  { id: 1, name: "Wheat (Sharbati)", farmer: "Ramesh Patel", location: "Gujarat", qty: "500 Qt", base: 2200, currentBid: 2450, bids: 12, timeLeft: "2h 30m", rating: 4.6, reviews: 120, image: wheatImg },
  { id: 2, name: "Basmati Rice", farmer: "Gurpreet Singh", location: "Punjab", qty: "300 Qt", base: 3500, currentBid: 3800, bids: 8, timeLeft: "4h 15m", rating: 4.8, reviews: 96, image: riceImg },
  { id: 3, name: "Fresh Tomatoes", farmer: "Anita Devi", location: "Maharashtra", qty: "200 Qt", base: 1800, currentBid: 2100, bids: 15, timeLeft: "1h 45m", rating: 4.3, reviews: 140, image: tomatoesImg },
  { id: 4, name: "Potatoes", farmer: "Suresh Kumar", location: "UP", qty: "400 Qt", base: 1200, currentBid: 1350, bids: 6, timeLeft: "6h 00m", rating: 4.1, reviews: 62, image: potatoImg },
  { id: 5, name: "Onions", farmer: "Manoj Jadhav", location: "Nashik", qty: "350 Qt", base: 1500, currentBid: 1700, bids: 10, timeLeft: "3h 20m", rating: 4.2, reviews: 80, image: onionImg },
  { id: 6, name: "Sugarcane", farmer: "Vikram Reddy", location: "Karnataka", qty: "1000 Qt", base: 350, currentBid: 400, bids: 4, timeLeft: "8h 10m", rating: 4.0, reviews: 28, image: sugarcaneImg },
  { id: 7, name: "Cotton", farmer: "Bhagwati Lal", location: "Rajasthan", qty: "200 Qt", base: 6500, currentBid: 6800, bids: 3, timeLeft: "5h 00m", rating: 4.5, reviews: 35, image: cottonImg },
  { id: 8, name: "Soybean", farmer: "Dinesh Yadav", location: "MP", qty: "250 Qt", base: 4200, currentBid: 4500, bids: 5, timeLeft: "3h 45m", rating: 4.4, reviews: 45, image: soybeanImg },
  { id: 9, name: "Cereals Mix", farmer: "Pradeep Sharma", location: "Haryana", qty: "600 Qt", base: 1800, currentBid: 2050, bids: 9, timeLeft: "5h 30m", rating: 4.3, reviews: 55, image: cerealsImg },
  { id: 10, name: "Wheat Grains", farmer: "Kamlesh Verma", location: "Punjab", qty: "800 Qt", base: 2500, currentBid: 2750, bids: 11, timeLeft: "7h 00m", rating: 4.7, reviews: 88, image: wheatGrainsImg },
  { id: 11, name: "Basmati Special", farmer: "Harjit Kaur", location: "Amritsar", qty: "150 Qt", base: 4800, currentBid: 5100, bids: 7, timeLeft: "2h 00m", rating: 4.9, reviews: 72, image: basmatiSpecialImg },
];

interface BidRecord {
  cropName: string;
  bidAmount: number;
  timestamp: string;
}

interface CropReview {
  cropId: number;
  cropName: string;
  userName: string;
  rating: number;
  comment: string;
  timestamp: string;
}

const Marketplace = () => {
  const [search, setSearch] = useState("");
  const [crops, setCrops] = useState<any[]>([]);
  const [bidModalOpen, setBidModalOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [userBids, setUserBids] = useState<BidRecord[]>([]);
  const [cropReviews, setCropReviews] = useState<CropReview[]>([]);
  const [activeReviewCrop, setActiveReviewCrop] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");

  // Live Chat Drawer States
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [chatPartner, setChatPartner] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [typedMessage, setTypedMessage] = useState("");

  const navigate = useNavigate();
  const filtered = crops.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  // Determine role safely
  const savedProfile = localStorage.getItem("userProfile");
  const parsedProfile = savedProfile ? JSON.parse(savedProfile) : null;
  const isBuyer = parsedProfile ? parsedProfile.type === "buyer" : true; 

  const getImageForCrop = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('basmati special')) return basmatiSpecialImg;
    if (lowerName.includes('wheat grain')) return wheatGrainsImg;
    if (lowerName.includes('cereal')) return cerealsImg;
    if (lowerName.includes('wheat')) return wheatImg;
    if (lowerName.includes('basmati') || lowerName.includes('rice')) return riceImg;
    if (lowerName.includes('tomato')) return tomatoesImg;
    if (lowerName.includes('potato')) return potatoImg;
    if (lowerName.includes('onion')) return onionImg;
    if (lowerName.includes('sugarcane')) return sugarcaneImg;
    if (lowerName.includes('cotton')) return cottonImg;
    if (lowerName.includes('soybean')) return soybeanImg;
    return produceImg;
  };

  const isValidImageUrl = (url: any) => {
    if (!url || typeof url !== 'string') return false;
    const clean = url.trim().toLowerCase();
    return clean !== '' && 
           clean !== 'null' && 
           clean !== 'undefined' && 
           clean !== 'test' && 
           (clean.startsWith('data:') || clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('/'));
  };

  const loadCrops = () => {
    // Transform initial crops to have simulated farmer_id
    const transformedInitial = initialCrops.map((c) => ({
      ...c,
      farmer_id: c.id + 9,
      quality_status: 'unverified',
    }));
    setCrops(transformedInitial);

    getCrops()
      .then(data => {
        if (!data || data.length === 0) return;

        // Transform DB crops and merge
        const transformedDBCrops = data.map((crop: any) => ({
          ...crop,
          farmer_id: crop.farmer_id,
          base: crop.base_price || crop.base,
          currentBid: crop.current_bid || crop.currentBid || 0,
          bids: crop.bids || 0,
          timeLeft: crop.ends_at ? "Ended" : "2h 30m",
          image: isValidImageUrl(crop.image_url) ? getImageUrl(crop.image_url) : getImageForCrop(crop.name),
          rating: crop.rating || 4.5,
          reviews: crop.reviews || 0,
          quality_status: crop.quality_status || 'unverified',
          verifier_notes: crop.verifier_notes || null,
          verified_at: crop.verified_at || null
        }));

        // Merge: keep initialCrops that aren't in DB, plus all DB crops
        const dbNames = new Set(transformedDBCrops.map((c: any) => c.name.toLowerCase()));
        const uniqueInitial = transformedInitial.filter(c => !dbNames.has(c.name.toLowerCase()));
        setCrops([...uniqueInitial, ...transformedDBCrops]);
      })
      .catch(() => {
        // Fallback already loaded
      });
  };

  // Socket.io Real-Time Bid Updates Integration
  useEffect(() => {
    loadCrops();
    const savedBids = typeof window !== "undefined" ? localStorage.getItem("userBids") : null;
    if (savedBids) {
      setUserBids(JSON.parse(savedBids));
    }

    const savedReviews = typeof window !== "undefined" ? localStorage.getItem("cropReviews") : null;
    if (savedReviews) {
      setCropReviews(JSON.parse(savedReviews));
    }

    // Connect to backend WebSocket server
    const hostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
    const socket = io(`http://${hostname}:5000`);

    socket.on("crop:bid_update", (update: any) => {
      setCrops((prevCrops) =>
        prevCrops.map((c) => {
          if (c.id === update.id) {
            return {
              ...c,
              currentBid: update.current_bid,
              current_bid: update.current_bid,
              bids: update.bids,
            };
          }
          return c;
        })
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Poll chat messages while drawer is open
  useEffect(() => {
    if (!chatDrawerOpen || !chatPartner) return;

    const fetchDMs = () => {
      getMessages(chatPartner.id)
        .then((data) => {
          setChatMessages(data);
        })
        .catch((err) => {
          console.error("Error loading chat messages:", err);
        });
    };

    fetchDMs();
    const interval = setInterval(fetchDMs, 2000);

    return () => clearInterval(interval);
  }, [chatDrawerOpen, chatPartner]);

  const handleOpenChat = (crop: any) => {
    if (!parsedProfile) {
      toast.error("Please login or register to chat with farmers.");
      navigate("/login");
      return;
    }

    const partnerId = crop.farmer_id || (crop.id + 9);
    
    if (parsedProfile.id === partnerId) {
      toast.error("You cannot chat with yourself.");
      return;
    }

    setChatPartner({
      id: partnerId,
      name: crop.farmer || "Farmer Partner",
      cropName: crop.name,
      cropId: crop.id
    });
    setChatMessages([]);
    setChatDrawerOpen(true);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !chatPartner) return;

    try {
      const sent = await sendMessage({
        receiverId: chatPartner.id,
        cropId: chatPartner.cropId,
        message: typedMessage.trim()
      });
      setChatMessages((prev) => [...prev, sent]);
      setTypedMessage("");
      
      // Auto scroll chat box
      setTimeout(() => {
        const box = document.getElementById("chat-message-box");
        if (box) box.scrollTop = box.scrollHeight;
      }, 100);
    } catch (err: any) {
      toast.error("Failed to send: " + err.message);
    }
  };

  const handleAddReview = (crop: any) => {
    if (!parsedProfile) {
      toast.error("Please login as buyer to leave a review");
      navigate("/login");
      return;
    }

    if (parsedProfile.type !== "buyer") {
      toast.error("Only buyers can leave reviews");
      return;
    }

    if (!reviewComment.trim()) {
      toast.error("Please write feedback before submitting");
      return;
    }

    const nextReviews = [
      ...cropReviews,
      {
        cropId: crop.id,
        cropName: crop.name,
        userName: parsedProfile.name || "Anonymous",
        rating: reviewRating,
        comment: reviewComment.trim(),
        timestamp: new Date().toISOString(),
      },
    ];

    setCropReviews(nextReviews);
    localStorage.setItem("cropReviews", JSON.stringify(nextReviews));

    setCrops((prev) =>
      prev.map((item) => {
        if (item.id !== crop.id) return item;
        const totalReviews = item.reviews || 0;
        const totalRating = (item.rating || 0) * totalReviews;
        const updatedReviews = totalReviews + 1;
        const updatedRating = Number(((totalRating + reviewRating) / updatedReviews).toFixed(1));

        return {
          ...item,
          rating: updatedRating,
          reviews: updatedReviews,
        };
      })
    );

    setReviewRating(5);
    setReviewComment("");
    setActiveReviewCrop(null);
    toast.success(`Review submitted for ${crop.name}`);
  };

  const handleUpdateBid = async (cropId: number, newBidAmount: number) => {
    try {
      const activeUserId = parsedProfile?.id || 2; 
      await placeBid(cropId, { userId: activeUserId, role: 'buyer', amount: newBidAmount });
      
      const selected = crops.find((crop) => crop.id === cropId);
      if (selected) {
        toast.success(`Successfully placed bid of ₹${newBidAmount}/Qt on ${selected.name}`);
        const nextBids = [
          ...userBids,
          {
            cropName: selected.name,
            bidAmount: newBidAmount,
            timestamp: new Date().toISOString(),
          },
        ];
        setUserBids(nextBids);
        localStorage.setItem("userBids", JSON.stringify(nextBids));
      }
      
      loadCrops();
    } catch (err) {
      toast.error('Failed to place bid. Ensure you bid higher than current and are not bidding on your own listing.');
    }
  };

  const handleBidClick = (cropName: string, crop: any) => {
    if (!parsedProfile) {
      toast.error("Please register to place a bid");
      navigate("/register/buyer");
      return;
    }
    if (parsedProfile.type !== "buyer") {
      toast.error("Only buyers can place bids");
      return;
    }
    setSelectedCrop(crop);
    setBidModalOpen(true);
  };

  const handleBuyNowClick = (cropName: string, price: number) => {
    if (!parsedProfile) {
      toast.error("Please register to buy");
      navigate("/register/buyer");
      return;
    }
    if (parsedProfile.type !== "buyer") {
      toast.error("Only buyers can purchase");
      return;
    }
    toast.success(`Purchasing ${cropName} at ₹${price}/Qt!`);
  };

  const handleDeleteBid = (index: number, bid: BidRecord) => {
    const nextBids = userBids.filter((_, i) => i !== index);
    setUserBids(nextBids);
    localStorage.setItem("userBids", JSON.stringify(nextBids));

    const crop = crops.find((item) => item.name === bid.cropName);
    if (crop) {
      setCrops((prev) =>
        prev.map((item) =>
          item.name === bid.cropName
            ? {
                ...item,
                bids: Math.max(0, item.bids - 1),
                currentBid: item.currentBid === bid.bidAmount ? item.base : item.currentBid,
              }
            : item
        )
      );
    }

    toast.success(`Deleted bid for ${bid.cropName}`);
  };

  return (
    <div>
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-2">Marketplace</h1>
              <p className="text-primary-foreground/80 text-lg">Browse live auctions and place your bids on fresh agricultural produce.</p>
            </div>
            {!isBuyer && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate("/my-crops")}
                className="ml-4 whitespace-nowrap"
              >
                My Crops
              </Button>
            )}
          </div>
        </div>
      </section>

      {isBuyer && userBids.length > 0 && (
        <section className="py-10 bg-background">
          <div className="container">
            <h2 className="text-2xl font-display font-bold mb-4">Your Bid History</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userBids.map((bid, idx) => (
                <div key={`${bid.cropName}-${idx}`} className="bg-card p-4 rounded-lg border border-border shadow-sm">
                  <h3 className="font-semibold">{bid.cropName}</h3>
                  <p className="text-sm text-muted-foreground">Bid: ₹{bid.bidAmount}/Qt</p>
                  <p className="text-xs text-muted-foreground">{new Date(bid.timestamp).toLocaleString()}</p>
                  <div className="mt-2 flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleBuyNowClick(bid.cropName, bid.bidAmount)}>
                      Buy Now @ ₹{bid.bidAmount}/Qt
                    </Button>
                    <Button variant="destructive" size="sm" className="flex-1" onClick={() => handleDeleteBid(idx, bid)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-10 bg-background">
        <div className="container">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search crops..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-primary-foreground text-foreground"
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((crop) => {
            const noBids = crop.bids === 0;
            const ended = crop.timeLeft === "Ended";
            return (
              <div key={crop.id} className="bg-card rounded-lg border border-border overflow-hidden hover:shadow-lg transition-shadow flex flex-col justify-between">
                <div>
                  <div className="relative h-40 overflow-hidden bg-muted">
                    <img
                      src={crop.image ?? wheatImg}
                      alt={crop.name}
                      className="w-full h-full object-cover"
                    />
                    {!ended && (
                      <span className="absolute top-3 right-3 flex items-center gap-1 text-xs bg-foreground/80 text-primary-foreground px-2 py-1 rounded-full">
                        <Timer className="h-3 w-3" /> {crop.timeLeft}
                      </span>
                    )}
                    {ended && (
                      <span className="absolute top-3 right-3 text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
                        Auction Ended
                      </span>
                    )}
                  </div>
                  <div className="p-5 pb-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg mb-0.5">{crop.name}</h3>
                        <p className="text-xs text-muted-foreground mb-1">{crop.farmer} • {crop.location}</p>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3">{crop.qty}</p>

                    {/* Premium Verified Quality Stamp */}
                    {crop.quality_status === 'verified' && (
                      <div className="flex flex-col gap-1.5 mt-1 mb-3">
                        <div className="flex items-center gap-1">
                          <span 
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 shadow-sm cursor-help"
                            title="Certified Grade inspected and sealed by Agri-Bid Auditors"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Verified Quality
                          </span>
                        </div>
                        {crop.verifier_notes && (
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded p-1.5 italic">
                            Report: "{crop.verifier_notes}"
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-xs mb-3">
                      <span className="text-yellow-400">★ ★ ★ ★ ☆</span>
                      <span className="ml-2 text-muted-foreground">4.5 (10)</span>
                    </div>

                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Base Price</span>
                      <span className="font-medium">₹{crop.base}/Qt</span>
                    </div>

                    {!noBids && (
                      <div className="flex items-center justify-between text-sm mb-3">
                        <span className="text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Current Bid</span>
                        <span className="font-bold text-primary">₹{crop.currentBid}/Qt</span>
                      </div>
                    )}

                    <div className="text-xs text-muted-foreground mb-4">{crop.bids} bids placed</div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  {ended && noBids ? (
                    <div className="space-y-2">
                      <Button variant="cta" size="sm" className="w-full" onClick={() => handleBuyNowClick(crop.name, crop.base)}>Buy Now @ ₹{crop.base}/Qt</Button>
                      <Button variant="secondary" size="sm" className="w-full" disabled>Auction Closed</Button>
                    </div>
                  ) : ended ? (
                    <Button variant="secondary" size="sm" className="w-full" disabled>Auction Closed</Button>
                  ) : (
                    <div className="space-y-2">
                      <Button variant="cta" size="sm" className="w-full" onClick={() => handleBidClick(crop.name, crop)}>Place Bid</Button>
                      <Button variant="secondary" size="sm" className="w-full" onClick={() => handleBuyNowClick(crop.name, crop.base)}>Buy Now @ ₹{crop.base}/Qt</Button>
                    </div>
                  )}

                  {/* Chat with Farmer Action */}
                  <div className="mt-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-border/80 text-muted-foreground hover:text-foreground flex items-center justify-center gap-1.5"
                      onClick={() => handleOpenChat(crop)}
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Chat with Farmer
                    </Button>
                  </div>

                  {parsedProfile && (
                    <div className="mt-4 border-t border-border pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setActiveReviewCrop(activeReviewCrop === crop.id ? null : crop.id)}
                      >
                        {activeReviewCrop === crop.id ? "Hide Review Form" : "Add Review"}
                      </Button>

                      {activeReviewCrop === crop.id && (
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">Your Rating:</span>
                            <select
                              value={reviewRating}
                              onChange={(e) => setReviewRating(Number(e.target.value))}
                              className="rounded border border-border p-1 bg-background text-sm"
                            >
                              {[5,4,3,2,1].map((r) => (
                                <option key={r} value={r}>{r} stars</option>
                              ))}
                            </select>
                          </div>
                          <textarea
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Tell others about the quality and experience..."
                            className="w-full rounded border border-border p-2 text-sm text-foreground bg-background"
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button variant="cta" size="sm" className="flex-1" onClick={() => handleAddReview(crop)}>
                              Submit Review
                            </Button>
                            <Button variant="secondary" size="sm" className="flex-1" onClick={() => setActiveReviewCrop(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}

                      <div className="mt-3">
                        <h4 className="text-sm font-semibold mb-1">Recent Reviews</h4>
                        {cropReviews.filter((r) => r.cropId === crop.id).slice(-2).map((review) => (
                          <div key={review.timestamp} className="text-xs text-muted-foreground p-2 border rounded mb-1 bg-muted/20">
                            <div className="font-medium text-foreground">{review.userName} • {review.rating}★</div>
                            <div>{review.comment}</div>
                            <div className="text-[10px] text-muted-foreground">{new Date(review.timestamp).toLocaleString()}</div>
                          </div>
                        ))}
                        {cropReviews.filter((r) => r.cropId === crop.id).length === 0 && (
                          <p className="text-xs text-muted-foreground">No reviews yet. Be the first to review!</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground mt-12">No crops found matching your search.</p>
        )}
      </section>

      {selectedCrop && (
        <BiddingModal
          open={bidModalOpen}
          onOpenChange={setBidModalOpen}
          cropName={selectedCrop.name}
          cropId={selectedCrop.id}
          currentBid={selectedCrop.currentBid}
          basePrice={selectedCrop.base}
          onBidPlaced={(bidAmount) => handleUpdateBid(selectedCrop.id, bidAmount)}
        />
      )}

      {/* Sliding Beautiful Glassmorphic Chat Drawer */}
      {chatDrawerOpen && chatPartner && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          {/* Overlay Click to close */}
          <div className="absolute inset-0" onClick={() => setChatDrawerOpen(false)} />
          
          {/* Main Slide-in Chat Frame */}
          <div className="relative w-full max-w-md h-full bg-card/95 border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-primary text-primary-foreground">
              <div>
                <h3 className="font-semibold text-lg">{chatPartner.name}</h3>
                <p className="text-[11px] opacity-85">Crop: {chatPartner.cropName}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-primary-foreground hover:bg-white/10"
                onClick={() => setChatDrawerOpen(false)}
              >
                Close
              </Button>
            </div>
            
            {/* Messages Body */}
            <div 
              id="chat-message-box" 
              className="flex-1 p-4 overflow-y-auto space-y-3 bg-muted/40"
            >
              {chatMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-6">
                  <MessageSquare className="h-10 w-10 text-muted-foreground/30 mb-2 animate-bounce" />
                  <p className="font-medium text-sm">Farmer Secure Chatroom</p>
                  <p className="text-xs text-muted-foreground max-w-xs mt-1">Ask details about crop quality, warehousing, and transportation directly!</p>
                </div>
              ) : (
                chatMessages.map((msg, idx) => {
                  const isMe = msg.sender_id === parsedProfile?.id;
                  
                  return (
                    <div 
                      key={msg.id || idx} 
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-lg px-3.5 py-2 text-sm shadow-sm ${
                        isMe 
                          ? 'bg-primary text-primary-foreground rounded-br-none font-medium' 
                          : 'bg-card text-card-foreground border border-border rounded-bl-none'
                      }`}>
                        <p>{msg.message}</p>
                        <span className="block text-[9px] opacity-75 mt-1 text-right">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Message Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-card flex gap-2">
              <Input
                placeholder="Ask about crop quality, logistics..."
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                className="flex-1 bg-muted/50 border-border text-foreground focus-visible:ring-primary"
              />
              <Button type="submit" variant="cta" size="sm">
                Send
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
