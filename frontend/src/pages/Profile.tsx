import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { 
  MessageSquare, 
  ShieldCheck, 
  User, 
  CheckCircle2, 
  ClipboardList, 
  Send, 
  Wheat, 
  FileText, 
  SlidersHorizontal 
} from "lucide-react";
import { 
  getChatPartners, 
  getMessages, 
  sendMessage, 
  getCrops, 
  verifyCrop, 
  getImageUrl 
} from "../api";

interface UserProfile {
  id?: number;
  type: "buyer" | "farmer";
  business?: string;
  contact: string;
  license?: string;
  name?: string;
  address?: string;
  cropType?: string;
}

const Profile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "messages" | "auditor">("profile");
  const navigate = useNavigate();

  // Messages Inbox Tab State
  const [partners, setPartners] = useState<any[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<any>(null);
  const [inboxMessages, setInboxMessages] = useState<any[]>([]);
  const [inboxTyped, setInboxTyped] = useState("");
  const [loadingInbox, setLoadingInbox] = useState(false);

  // Quality Auditor Tab State
  const [allCrops, setAllCrops] = useState<any[]>([]);
  const [auditorMode, setAuditorMode] = useState(false);
  const [selectedAuditCrop, setSelectedAuditCrop] = useState<any>(null);
  const [auditNotes, setAuditNotes] = useState("");
  const [moistureLevel, setMoistureLevel] = useState("12%");
  const [grainGrade, setGrainGrade] = useState("Grade A");
  const [auditPurity, setAuditPurity] = useState("98% Pure");

  useEffect(() => {
    const savedProfile = localStorage.getItem("userProfile");
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  // Fetch partners when messages tab is selected
  useEffect(() => {
    if (activeTab !== "messages") return;
    setLoadingInbox(true);
    getChatPartners()
      .then((data) => {
        setPartners(data);
        setLoadingInbox(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingInbox(false);
      });
  }, [activeTab]);

  // Poll messages while active chat selected in inbox
  useEffect(() => {
    if (activeTab !== "messages" || !selectedPartner) return;

    const fetchInboxDMs = () => {
      getMessages(selectedPartner.id)
        .then((data) => {
          setInboxMessages(data);
        })
        .catch((err) => {
          console.error(err);
        });
    };

    fetchInboxDMs();
    const interval = setInterval(fetchInboxDMs, 2000);
    return () => clearInterval(interval);
  }, [activeTab, selectedPartner]);

  // Fetch crops for Auditor tab
  const loadAllCrops = () => {
    getCrops()
      .then((data) => {
        setAllCrops(data);
      })
      .catch((err) => {
        console.error("Error loading crops:", err);
      });
  };

  useEffect(() => {
    if (activeTab === "auditor") {
      loadAllCrops();
    }
  }, [activeTab]);

  const handleLogout = () => {
    localStorage.removeItem("userProfile");
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleSendInboxMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inboxTyped.trim() || !selectedPartner) return;

    try {
      const sent = await sendMessage({
        receiverId: selectedPartner.id,
        message: inboxTyped.trim()
      });
      setInboxMessages((prev) => [...prev, sent]);
      setInboxTyped("");
      
      setTimeout(() => {
        const box = document.getElementById("inbox-chat-box");
        if (box) box.scrollTop = box.scrollHeight;
      }, 100);
    } catch (err: any) {
      toast.error("Failed to send: " + err.message);
    }
  };

  const handleSubmitAudit = async (cropId: number) => {
    try {
      await verifyCrop(cropId, { quality_status: 'pending' });
      toast.success("Crop listing successfully submitted for verification audit!");
      loadAllCrops();
    } catch (err: any) {
      toast.error("Failed to submit audit: " + err.message);
    }
  };

  const handleApproveInspection = async (cropId: number) => {
    try {
      const fullReport = `${grainGrade} | Moisture: ${moistureLevel} | Purity: ${auditPurity} | inspector report: ${auditNotes || 'Standard Passed'}`;
      await verifyCrop(cropId, { quality_status: 'verified', verifier_notes: fullReport });
      toast.success("Inspection successfully sealed! Crop listed as Verified Quality.");
      setSelectedAuditCrop(null);
      setAuditNotes("");
      loadAllCrops();
    } catch (err: any) {
      toast.error("Failed to approve: " + err.message);
    }
  };

  // 🚨 If no profile
  if (!profile) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-background py-16">
        <div className="w-full max-w-md mx-auto text-center">
          <h1 className="text-2xl font-display font-bold mb-4">No Profile Found</h1>
          <p className="text-muted-foreground mb-6">
            Please register to create your profile.
          </p>

          <div className="flex gap-4 justify-center">
            <Button asChild>
              <Link to="/register/buyer">Register as Buyer</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/register/farmer">Register as Farmer</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isBuyer = profile.type === "buyer";

  // ✅ Safe initials generator
  const initials = (
    isBuyer ? profile.business : profile.name
  )
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "U";

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background py-16">
      <div className="w-full max-w-4xl mx-auto px-4">
        <div className="bg-card rounded-lg border border-border p-8 shadow-sm">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div className="flex items-center gap-6">
              <Avatar className="w-20 h-20 border-2 border-primary/20">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${initials}`}
                />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div>
                <h1 className="text-3xl font-display font-bold mb-2">
                  {isBuyer ? profile.business : profile.name}
                </h1>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {isBuyer ? "Buyer Member" : "Farmer Member"}
                  </Badge>
                  <Badge className="bg-emerald-500 text-white">Identity Verified</Badge>
                </div>
              </div>
            </div>

            <Button asChild variant="outline">
              <Link to="/">Back to Home</Link>
            </Button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-border mb-8 bg-muted/30 rounded p-1">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-2.5 text-center text-sm font-semibold rounded transition-all flex items-center justify-center gap-2 ${
                activeTab === "profile" 
                  ? "bg-card text-foreground border border-border shadow-xs" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <User className="h-4 w-4" />
              My Profile
            </button>
            <button
              onClick={() => setActiveTab("messages")}
              className={`flex-1 py-2.5 text-center text-sm font-semibold rounded transition-all flex items-center justify-center gap-2 ${
                activeTab === "messages" 
                  ? "bg-card text-foreground border border-border shadow-xs" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Messages Inbox
            </button>
            <button
              onClick={() => setActiveTab("auditor")}
              className={`flex-1 py-2.5 text-center text-sm font-semibold rounded transition-all flex items-center justify-center gap-2 ${
                activeTab === "auditor" 
                  ? "bg-card text-foreground border border-border shadow-xs" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Quality Control
            </button>
          </div>

          {/* ACTIVE TAB CONTENTS */}

          {/* 1. Profile Information */}
          {activeTab === "profile" && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contact */}
                <div className="bg-muted/40 border border-border/50 rounded-lg p-6">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Contact Information
                  </h3>
                  <p className="text-lg font-medium">{profile.contact}</p>
                </div>

                {/* Info Fields */}
                {isBuyer ? (
                  <div className="bg-muted/40 border border-border/50 rounded-lg p-6">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                      Business License / GSTIN
                    </h3>
                    <p className="text-lg font-medium font-mono text-primary uppercase">{profile.license || "Not Provided"}</p>
                  </div>
                ) : (
                  <>
                    <div className="bg-muted/40 border border-border/50 rounded-lg p-6">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Location / Registered Farm Address
                      </h3>
                      <p className="text-lg font-medium">{profile.address || "Not Provided"}</p>
                    </div>

                    <div className="bg-muted/40 border border-border/50 rounded-lg p-6">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Primary Seed Crop
                      </h3>
                      <p className="text-lg font-medium capitalize">{profile.cropType || "Organic Produce"}</p>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Account Status
                  </p>
                  <Badge className="bg-green-500 hover:bg-green-600 text-white">Active License</Badge>
                </div>

                <Button variant="destructive" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            </div>
          )}

          {/* 2. Messages Inbox split view */}
          {activeTab === "messages" && (
            <div className="border border-border rounded-lg overflow-hidden flex flex-col md:flex-row h-[500px]">
              {/* Left sidebar partners list */}
              <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-border flex flex-col bg-muted/20">
                <div className="p-3 border-b border-border bg-card">
                  <h3 className="font-semibold text-sm">Active Channels</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto">
                  {loadingInbox ? (
                    <p className="text-center text-xs text-muted-foreground p-8">Loading channels...</p>
                  ) : partners.length === 0 ? (
                    <p className="text-center text-xs text-muted-foreground p-8">No active chats. Inquire with farmers from the marketplace crop listings.</p>
                  ) : (
                    partners.map((partner) => {
                      const isSelected = selectedPartner?.id === partner.id;
                      return (
                        <div
                          key={partner.id}
                          onClick={() => {
                            setSelectedPartner(partner);
                            setInboxMessages([]);
                          }}
                          className={`p-3.5 border-b border-border/40 cursor-pointer transition-colors ${
                            isSelected 
                              ? "bg-primary/5 text-primary border-l-4 border-l-primary" 
                              : "hover:bg-muted/40"
                          }`}
                        >
                          <h4 className="font-semibold text-sm">{partner.name}</h4>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-[10px] uppercase text-muted-foreground font-semibold tracking-wider">
                              {partner.role}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {partner.location}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right main message chat pane */}
              <div className="flex-1 flex flex-col h-full bg-card">
                {selectedPartner ? (
                  <>
                    {/* Chat Header */}
                    <div className="p-3 border-b border-border bg-muted/10 flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold text-sm">{selectedPartner.name}</h4>
                        <p className="text-[10px] text-muted-foreground">Secure direct line encrypted</p>
                      </div>
                      <Badge variant="outline" className="capitalize text-[10px]">{selectedPartner.role}</Badge>
                    </div>

                    {/* Messages Scroll Area */}
                    <div 
                      id="inbox-chat-box" 
                      className="flex-1 p-4 overflow-y-auto space-y-3 bg-muted/10"
                    >
                      {inboxMessages.length === 0 ? (
                        <p className="text-center text-xs text-muted-foreground my-8">Loading conversation history...</p>
                      ) : (
                        inboxMessages.map((msg, idx) => {
                          const isMe = msg.sender_id === profile.id;
                          return (
                            <div 
                              key={msg.id || idx} 
                              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[80%] rounded-lg px-3.5 py-2 text-sm shadow-sm ${
                                isMe 
                                  ? 'bg-primary text-primary-foreground rounded-br-none' 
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

                    {/* Input message form */}
                    <form onSubmit={handleSendInboxMessage} className="p-3 border-t border-border bg-card flex gap-2">
                      <Input
                        placeholder="Type secure reply..."
                        value={inboxTyped}
                        onChange={(e) => setInboxTyped(e.target.value)}
                        className="flex-1 bg-muted/30 border-border text-foreground"
                      />
                      <Button type="submit" variant="cta" size="sm">
                        <Send className="h-4 w-4" />
                      </Button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-muted-foreground bg-muted/5">
                    <MessageSquare className="h-12 w-12 text-muted-foreground/20 mb-3" />
                    <h3 className="font-semibold text-sm">Select a Channel</h3>
                    <p className="text-xs max-w-xs mt-1 text-muted-foreground">Select a conversation partner from the active channels list to exchange direct messages.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. Quality Control verification workflow */}
          {activeTab === "auditor" && (
            <div>
              {/* Auditor Mode Toggle */}
              <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div>
                  <h3 className="font-bold text-base flex items-center gap-1.5 text-primary">
                    <ShieldCheck className="h-5 w-5" />
                    Agri-Bid Certified Quality Gate
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Toggle inspector privileges to run mock inspections and issue lab grade marks.</p>
                </div>
                <div className="flex items-center gap-2 bg-card border border-border p-2 rounded-lg self-start sm:self-center">
                  <span className="text-xs font-semibold">Simulate Auditor Mode</span>
                  <input 
                    type="checkbox" 
                    checked={auditorMode}
                    onChange={(e) => {
                      setAuditorMode(e.target.checked);
                      setSelectedAuditCrop(null);
                    }}
                    className="h-4 w-4 accent-primary rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Auditor view: Conduct verification */}
              {auditorMode ? (
                <div>
                  <div className="mb-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Pending Verification Registry</h3>
                    {allCrops.filter(c => c.quality_status !== 'verified').length === 0 ? (
                      <p className="text-sm text-muted-foreground py-6 border rounded-lg text-center bg-muted/10">No pending listings requiring inspection.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {allCrops.filter(c => c.quality_status !== 'verified').map((crop) => (
                          <div key={crop.id} className="bg-card border border-border rounded-lg p-4 shadow-xs flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-sm">{crop.name}</h4>
                                <Badge variant={crop.quality_status === 'pending' ? 'default' : 'secondary'} className="text-[10px] capitalize">
                                  {crop.quality_status === 'pending' ? 'Pending Review' : 'Unverified'}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">Farmer: {crop.farmer || 'Member'} • Qty: {crop.qty}</p>
                              <p className="text-xs text-muted-foreground mt-1">Starting Bid: ₹{crop.base_price || crop.base}/Qt</p>
                            </div>
                            
                            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-primary">System ID: #{crop.id}</span>
                              <Button
                                size="sm"
                                variant="cta"
                                onClick={() => {
                                  setSelectedAuditCrop(crop);
                                  setAuditNotes("");
                                }}
                              >
                                <SlidersHorizontal className="h-3.5 w-3.5 mr-1" />
                                Inspect Listing
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Laboratory Form for selected crop */}
                  {selectedAuditCrop && (
                    <div className="mt-6 border border-primary/20 rounded-lg p-5 bg-card/90 shadow-md animate-in slide-in-from-bottom duration-300">
                      <div className="flex items-center gap-2 mb-4 border-b border-border pb-3">
                        <ClipboardList className="h-5 w-5 text-primary" />
                        <div>
                          <h4 className="font-bold text-sm text-foreground">Official Laboratory grading: {selectedAuditCrop.name}</h4>
                          <p className="text-[11px] text-muted-foreground">Submit authentic analysis to instantly issue emerald certified quality seal.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Moisture Level</label>
                          <select 
                            value={moistureLevel} 
                            onChange={(e) => setMoistureLevel(e.target.value)}
                            className="w-full bg-muted border border-border rounded p-1.5 text-xs focus:ring-1 focus:ring-primary"
                          >
                            <option value="11.5%">11.5% (Ideal Dry)</option>
                            <option value="12.0%">12.0% (Standard)</option>
                            <option value="12.8%">12.8% (Borderline)</option>
                            <option value="14.0%">14.0% (High Dampness)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold mb-1">Grain Quality Grade</label>
                          <select 
                            value={grainGrade} 
                            onChange={(e) => setGrainGrade(e.target.value)}
                            className="w-full bg-muted border border-border rounded p-1.5 text-xs focus:ring-1 focus:ring-primary"
                          >
                            <option value="Grade A">Grade A Premium</option>
                            <option value="Grade B">Grade B Select</option>
                            <option value="Grade C">Grade C Standard</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold mb-1">Purity Percentage</label>
                          <select 
                            value={auditPurity} 
                            onChange={(e) => setAuditPurity(e.target.value)}
                            className="w-full bg-muted border border-border rounded p-1.5 text-xs focus:ring-1 focus:ring-primary"
                          >
                            <option value="99.5% Pure">99.5% Purity</option>
                            <option value="98.0% Pure">98.0% Purity</option>
                            <option value="95.0% Pure">95.0% Standard</option>
                          </select>
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-xs font-semibold mb-1">Auditor Laboratory Report Notes</label>
                        <textarea
                          placeholder="Provide details on grain size, weight density, warehousing standards, and chemical tests..."
                          value={auditNotes}
                          onChange={(e) => setAuditNotes(e.target.value)}
                          className="w-full bg-muted border border-border rounded p-2 text-xs h-20 text-foreground"
                        />
                      </div>

                      <div className="flex gap-3 justify-end pt-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => setSelectedAuditCrop(null)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="cta" 
                          size="sm" 
                          onClick={() => handleApproveInspection(selectedAuditCrop.id)}
                        >
                          Approve and Seal Certification
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Farmer View: Submit own crops */
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">My Crop Verification Registry</h3>
                  {allCrops.filter(c => c.farmer_id === profile.id).length === 0 ? (
                    <div className="text-center py-8 border rounded-lg bg-muted/10">
                      <Wheat className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">You have not listed any crops yet.</p>
                      <Button asChild size="sm" variant="outline" className="mt-3">
                        <Link to="/my-crops">List a New Crop</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {allCrops.filter(c => c.farmer_id === profile.id).map((crop) => (
                        <div key={crop.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between flex-wrap sm:flex-nowrap gap-3">
                          <div>
                            <h4 className="font-bold text-sm flex items-center gap-1.5">
                              {crop.name}
                              {crop.quality_status === 'verified' && (
                                <Badge className="bg-emerald-500 text-white text-[9px] gap-0.5 py-0">
                                  <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                                </Badge>
                              )}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-0.5">Qty: {crop.qty} • Starting: ₹{crop.base_price || crop.base}/Qt</p>
                            {crop.quality_status === 'verified' && crop.verifier_notes && (
                              <p className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded mt-1 italic w-fit">
                                Note: {crop.verifier_notes}
                              </p>
                            )}
                          </div>

                          <div className="flex gap-2">
                            {crop.quality_status === 'unverified' && (
                              <Button
                                size="sm"
                                variant="cta"
                                onClick={() => handleSubmitAudit(crop.id)}
                              >
                                Submit for Verification Audit
                              </Button>
                            )}

                            {crop.quality_status === 'pending' && (
                              <Badge className="bg-amber-100 text-amber-800 border border-amber-200 text-xs">
                                Pending Auditor Lab Review
                              </Badge>
                            )}

                            {crop.quality_status === 'verified' && (
                              <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs">
                                Certified Seal Granted
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Profile;