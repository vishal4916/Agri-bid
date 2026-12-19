import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Trash2, Plus, Check, X } from "lucide-react";
import { getCrops, createCrop } from "../api";

interface Crop {
  id: string;
  name: string;
  quantity: number;
  grade: string;
  basePrice: number;
  addedDate: string;
  imageUrl?: string;
}

const MyCrops = () => {
  const navigate = useNavigate();
  const [crops, setCrops] = useState<Crop[]>([]);
  const userProfile = localStorage.getItem("userProfile");
  const profile = userProfile ? JSON.parse(userProfile) : null;

    const [formData, setFormData] = useState({
    cropName: profile?.cropType || "",
    quantity: "",
    grade: "A",
    basePrice: "",
    image: "" // Base64 image string
  });
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 1. Strict MIME Type check
      const validTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        toast.error("Invalid file format. Only JPEG, PNG, and WEBP images are allowed.");
        // Clear input
        e.target.value = "";
        return;
      }
      
      // 2. Strict file size check (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image file size must be less than 2MB.");
        e.target.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
        toast.success("Crop image successfully verified and loaded.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCrop = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile || profile.type !== "farmer") {
      toast.error("Only farmers can add crops. Please log in as farmer.");
      return;
    }

    if (!formData.cropName || !formData.quantity || !formData.basePrice) {
      toast.error("Please fill in all fields");
      return;
    }

    const payload = {
      userId: profile.id,
      role: 'farmer',
      name: formData.cropName,
      qty: formData.quantity + " Qt",
      base_price: parseInt(formData.basePrice),
      description: `Grade ${formData.grade}`,
      image_url: formData.image || undefined
    };

    try {
      const response = await createCrop(payload);
      if (response.id) {
        toast.success(`${formData.cropName} added successfully!`);
        setFormData({ cropName: "", quantity: "", grade: "A", basePrice: "", image: "" });
        loadMyCrops();
      } else {
        toast.error(response.message || "Failed to add crop");
      }
    } catch (err: any) {
      console.error("Error adding crop:", err);
      toast.error(err?.message || "Network error while adding crop");
    }
  };

  const handleDeleteCrop = (id: string) => {
    // Ideally we would have a delete API, but for now just update UI
    setCrops(crops.filter((crop) => crop.id !== id));
    toast.success("Crop removed successfully");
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

  const loadMyCrops = async () => {
    try {
      const allCrops = await getCrops();
      if (profile?.id) {
        const myCrops = allCrops
          .filter((c: any) => c.farmer_id === profile.id)
          .map((c: any) => ({
            id: c.id.toString(),
            name: c.name,
            quantity: parseInt(c.qty) || 0,
            grade: c.description || "A",
            basePrice: c.base_price,
            addedDate: c.created_at ? new Date(c.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
            imageUrl: isValidImageUrl(c.image_url) ? c.image_url : undefined
          }));
        setCrops(myCrops);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Load saved crops on mount
  useEffect(() => {
    loadMyCrops();
  }, []);

  return (
    <div>
      {/* Header */}
      <section className="bg-primary text-primary-foreground py-12">
        <div className="container text-center">
          <h1 className="text-4xl font-display font-bold mb-2">My Crops</h1>
          <p className="text-primary-foreground/80 text-lg">Manage and list your crops for sale</p>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Crop Form */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-20">
              <h2 className="text-xl font-display font-bold mb-6">Add New Crop</h2>
              {profile?.type === "farmer" && (
                <p className="text-sm text-muted-foreground mb-4">
                  Logged in as farmer {profile.name}. Your primary crop is <strong>{profile.cropType}</strong>.
                  Provide quantity and base price to list new stock in marketplace.
                </p>
              )}
              <form onSubmit={handleAddCrop} className="space-y-4">
                <div>
                  <Label htmlFor="cropName">Crop Name</Label>
                  <Input
                    id="cropName"
                    placeholder="e.g., Wheat, Rice"
                    value={formData.cropName}
                    onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="quantity">Quantity (Quintals)</Label>
                  <Input
                    id="quantity"
                    type="number"
                    placeholder="e.g., 500"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="grade">Grade</Label>
                  <Select value={formData.grade} onValueChange={(value) => setFormData({ ...formData, grade: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Grade A (Premium)</SelectItem>
                      <SelectItem value="B">Grade B (Good)</SelectItem>
                      <SelectItem value="C">Grade C (Standard)</SelectItem>
                      <SelectItem value="D">Grade D (Average)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="basePrice">Base Price (₹/Quintal)</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    placeholder="e.g., 2200"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cropImage" className="font-semibold text-foreground/90">Crop Product Image</Label>
                  
                  {!formData.image ? (
                    <div className="border border-dashed border-border rounded-lg p-4 bg-muted/40 hover:bg-muted/60 transition-colors flex flex-col items-center justify-center text-center">
                      <Input
                        id="cropImage"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <label 
                        htmlFor="cropImage"
                        className="cursor-pointer px-4 py-2 bg-primary/10 text-primary font-medium rounded-lg text-sm hover:bg-primary/20 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Plus className="h-4 w-4" />
                        Choose Crop Image
                      </label>
                      <span className="text-[10px] text-muted-foreground mt-2 block">JPEG, PNG, WEBP (Max 2MB)</span>
                    </div>
                  ) : (
                    <div className="relative border border-border rounded-lg overflow-hidden bg-muted p-2">
                      <div className="w-full h-32 overflow-hidden rounded border border-border bg-background flex items-center justify-center">
                        <img 
                          src={formData.image} 
                          alt="Crop Preview" 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      
                      {/* Image Verification Status Badge */}
                      <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                        <div className="flex items-center text-xs font-semibold text-green-600 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full">
                          <Check className="h-3.5 w-3.5 mr-1 stroke-[3px]" />
                          Verified Image
                        </div>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, image: "" }));
                            const inputEl = document.getElementById("cropImage") as HTMLInputElement;
                            if (inputEl) inputEl.value = "";
                            toast.info("Crop image removed.");
                          }}
                          className="text-destructive hover:bg-destructive/10 h-7 text-xs font-medium px-2"
                        >
                          <X className="h-3.5 w-3.5 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <Button type="submit" variant="cta" className="w-full" size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Crop
                </Button>
              </form>
            </Card>
          </div>

          {/* Crops List */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold">Your Listed Crops ({crops.length})</h2>
            </div>

            {crops.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground mb-4">No crops listed yet. Add your first crop to get started!</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {crops.map((crop) => (
                  <Card key={crop.id} className="p-6 hover:shadow-lg transition-shadow">
                    {crop.imageUrl && (
                      <div className="w-full h-40 mb-4 overflow-hidden rounded-md border border-border">
                        <img src={crop.imageUrl} alt={crop.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{crop.name}</h3>
                        <p className="text-sm text-muted-foreground">Added on {crop.addedDate}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCrop(crop.id)}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Quantity</span>
                        <span className="font-semibold">{crop.quantity} Qt</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Grade</span>
                        <span className="font-semibold px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                          {crop.grade}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t border-border">
                        <span className="text-sm text-muted-foreground">Base Price</span>
                        <span className="text-lg font-bold text-primary">₹{crop.basePrice}/Qt</span>
                      </div>
                    </div>

                    <Button variant="secondary" className="w-full mt-4">
                      Start Auction
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MyCrops;
