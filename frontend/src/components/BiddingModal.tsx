import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";

interface BiddingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cropName: string;
  cropId: number;
  currentBid: number;
  basePrice: number;
  onBidPlaced: (bidAmount: number) => void;
}

const BiddingModal = ({ open, onOpenChange, cropName, cropId, currentBid, basePrice, onBidPlaced }: BiddingModalProps) => {
  const [bidAmount, setBidAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const minimumBid = currentBid > 0 ? currentBid + 50 : basePrice;

  const handleSubmit = () => {
    if (!bidAmount) {
      toast.error("Please enter a bid amount");
      return;
    }

    const bid = parseInt(bidAmount);
    if (bid < minimumBid) {
      toast.error(`Bid must be at least ₹${minimumBid}/Qt`);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      toast.success(`Bid of ₹${bid}/Qt placed successfully for ${cropName}!`);
      
      // Update the crop bid in the parent component
      onBidPlaced(bid);
      
      // Save bid to localStorage
      const userBids = localStorage.getItem("userBids") ? JSON.parse(localStorage.getItem("userBids")!) : [];
      userBids.push({
        cropName,
        bidAmount: bid,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem("userBids", JSON.stringify(userBids));
      
      setBidAmount("");
      onOpenChange(false);
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Place Bid for {cropName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Base Price</Label>
            <p className="text-lg font-semibold text-primary">₹{basePrice}/Qt</p>
          </div>

          <div>
            <Label>Current Highest Bid</Label>
            <p className="text-lg font-semibold text-primary">
              ₹{currentBid > 0 ? currentBid : "No bids yet"}/Qt
            </p>
          </div>

          <div className="border-t pt-4">
            <Label htmlFor="bidAmount">Your Bid (Minimum: ₹{minimumBid}/Qt)</Label>
            <Input
              id="bidAmount"
              type="number"
              placeholder={`Enter amount (minimum ₹${minimumBid})`}
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              min={minimumBid}
              disabled={isSubmitting}
            />
          </div>
        </div>
        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="cta"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Placing Bid..." : "Place Bid"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BiddingModal;
