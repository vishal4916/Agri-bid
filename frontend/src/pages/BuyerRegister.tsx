import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { registerUser } from "../api";
import { Check, X, Shield, MessageSquare, AlertCircle } from "lucide-react";

const BuyerRegister = () => {
  const [form, setForm] = useState({ business: "", email: "", contact: "", license: "", location: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Password Requirements State
  const [passRequirements, setPassRequirements] = useState({
    length: false,
    upper: false,
    lower: false,
    digit: false,
    special: false
  });

  // OTP Verification Simulation State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [userInputOtp, setUserInputOtp] = useState(["", "", "", ""]);
  const [countdown, setCountdown] = useState(30);

  // Monitor password change for requirements check
  useEffect(() => {
    const pwd = form.password;
    setPassRequirements({
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      digit: /\d/.test(pwd),
      special: /[@$!%*?&#]/.test(pwd)
    });
  }, [form.password]);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showOtpModal && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [showOtpModal, countdown]);

  const isPasswordValid = () => {
    return Object.values(passRequirements).every(req => req === true);
  };

  // Indian GSTIN Validator Helper
  const isValidGSTIN = (gstin: string) => {
    const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return re.test(gstin.toUpperCase());
  };

  const handleRegisterClick = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Basic validation
    if (!form.business.trim()) return toast.error("Please enter your business name");
    if (!form.email.trim()) return toast.error("Please enter your email");
    if (!form.contact.trim()) return toast.error("Please enter your contact number");
    if (!form.license.trim()) return toast.error("Please enter your GST Identification Number (GSTIN)");
    if (!form.location.trim()) return toast.error("Please enter your business location");

    // 2. Format Checks
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(form.email)) {
      return toast.error("Please enter a valid email address");
    }

    const cleanedPhone = form.contact.replace(/\D/g, "");
    // Strip 91 or 0 prefix to get raw 10 digits
    let rawPhone = cleanedPhone;
    if (rawPhone.length === 12 && rawPhone.startsWith("91")) rawPhone = rawPhone.substring(2);
    if (rawPhone.length === 11 && rawPhone.startsWith("0")) rawPhone = rawPhone.substring(1);
    
    if (!/^[6-9]\d{9}$/.test(rawPhone)) {
      return toast.error("Please enter a valid 10-digit Indian contact number (starts with 6-9)");
    }

    if (!isValidGSTIN(form.license)) {
      return toast.error("Invalid GSTIN format. Standard format is e.g. 27AAAAA1111A1Z1 (15-character Indian GST format)");
    }

    if (!isPasswordValid()) {
      return toast.error("Password does not meet the safety requirements");
    }

    // Trigger OTP Simulation
    triggerOtpSimulation();
  };

  const triggerOtpSimulation = () => {
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(otp);
    setUserInputOtp(["", "", "", ""]);
    setCountdown(30);
    setShowOtpModal(true);
    
    // Simulate SMS and Email delivery with a toast notice
    toast.info(
      <div className="flex flex-col gap-1">
        <span className="font-semibold text-primary">Simulated OTP Sent!</span>
        <span className="text-xs">SMS sent to +91 {form.contact}</span>
        <span className="text-xs">Email sent to {form.email}</span>
        <span className="mt-1 px-2 py-1 bg-primary/20 text-primary font-bold text-center rounded text-sm tracking-widest">
          {otp}
        </span>
      </div>,
      { duration: 10000 }
    );
  };

  const handleOtpInputChange = (index: number, val: string) => {
    if (isNaN(Number(val))) return;
    const newOtp = [...userInputOtp];
    newOtp[index] = val.substring(val.length - 1); // Only take last digit
    setUserInputOtp(newOtp);

    // Auto-focus next input
    if (val && index < 3) {
      const nextEl = document.getElementById(`otp-${index + 1}`);
      nextEl?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !userInputOtp[index] && index > 0) {
      const prevEl = document.getElementById(`otp-${index - 1}`);
      prevEl?.focus();
    }
  };

  const handleVerifyAndSubmit = async () => {
    const code = userInputOtp.join("");
    if (code.length < 4) {
      return toast.error("Please enter the complete 4-digit verification code");
    }

    if (code !== generatedOtp) {
      return toast.error("Invalid verification code. Please check and try again.");
    }

    // OTP Validated -> Proceed with actual server API registration
    setIsLoading(true);
    const profileData = {
      role: "buyer" as const,
      name: form.business,
      phone: form.contact,
      location: form.location,
      email: form.email,
      password: form.password,
      gst_number: form.license.toUpperCase(),
    };

    try {
      const response = await registerUser(profileData);
      if (response.id) {
        localStorage.setItem("userProfile", JSON.stringify({ 
          ...profileData, 
          contact: form.contact, 
          business: form.business, 
          license: form.license.toUpperCase(),
          id: response.id, 
          type: "buyer" 
        }));
        toast.success("Identity and GST credentials validated! Welcome to Agri Bid.");
        setShowOtpModal(false);
        setTimeout(() => navigate("/profile"), 1000);
      } else {
        toast.error(response.message || "Registration failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error during registration");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background py-16 px-4">
      <div className="w-full max-w-lg mx-auto">
        <div className="bg-card rounded-xl border border-border p-8 shadow-md relative overflow-hidden">
          {/* Decorative security band */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-600 to-primary" />
          
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <Shield className="h-6 w-6" />
            </div>
          </div>

          <h1 className="text-2xl font-display font-bold text-center mb-1">Buyer Registration</h1>
          <p className="text-sm text-muted-foreground text-center mb-6">Create a verified buyer account to bid on and source crop batches</p>

          <form onSubmit={handleRegisterClick} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="business">Business / Corporate Name</Label>
                <Input id="business" placeholder="Company name" value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} required />
              </div>
              <div>
                <Label htmlFor="email">Corporate Email Address</Label>
                <Input id="email" type="email" placeholder="buyer@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contact">Contact Number</Label>
                <Input id="contact" type="tel" placeholder="e.g. 9876543210" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required />
                <span className="text-[10px] text-muted-foreground">10-digit Indian number</span>
              </div>
              <div>
                <Label htmlFor="license">GST Identification Number (GSTIN)</Label>
                <Input id="license" placeholder="e.g. 27AAAAA1111A1Z1" value={form.license} onChange={(e) => setForm({ ...form, license: e.target.value })} required />
                <span className="text-[10px] text-muted-foreground">15-digit alphanumeric format</span>
              </div>
            </div>

            <div>
              <Label htmlFor="location">Business Location / HQ Address</Label>
              <Input id="location" placeholder="City, State" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </div>

            <div>
              <Label htmlFor="password">Create Secure Password</Label>
              <Input id="password" type="password" placeholder="Create a strong password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              
              {/* Real-time Password Strength Requirements */}
              <div className="mt-3 p-3 bg-muted/50 rounded-lg border border-border/80 space-y-1.5">
                <span className="text-xs font-semibold text-foreground/80 block mb-1">Password Strength Checklist:</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                  <div className="flex items-center text-xs">
                    {passRequirements.length ? <Check className="h-3.5 w-3.5 text-green-500 mr-1.5 stroke-[3px]" /> : <X className="h-3.5 w-3.5 text-muted-foreground/60 mr-1.5" />}
                    <span className={passRequirements.length ? "text-foreground" : "text-muted-foreground"}>8+ Characters</span>
                  </div>
                  <div className="flex items-center text-xs">
                    {passRequirements.upper ? <Check className="h-3.5 w-3.5 text-green-500 mr-1.5 stroke-[3px]" /> : <X className="h-3.5 w-3.5 text-muted-foreground/60 mr-1.5" />}
                    <span className={passRequirements.upper ? "text-foreground" : "text-muted-foreground"}>1 Uppercase Letter</span>
                  </div>
                  <div className="flex items-center text-xs">
                    {passRequirements.lower ? <Check className="h-3.5 w-3.5 text-green-500 mr-1.5 stroke-[3px]" /> : <X className="h-3.5 w-3.5 text-muted-foreground/60 mr-1.5" />}
                    <span className={passRequirements.lower ? "text-foreground" : "text-muted-foreground"}>1 Lowercase Letter</span>
                  </div>
                  <div className="flex items-center text-xs">
                    {passRequirements.digit ? <Check className="h-3.5 w-3.5 text-green-500 mr-1.5 stroke-[3px]" /> : <X className="h-3.5 w-3.5 text-muted-foreground/60 mr-1.5" />}
                    <span className={passRequirements.digit ? "text-foreground" : "text-muted-foreground"}>1 Number</span>
                  </div>
                  <div className="flex items-center text-xs">
                    {passRequirements.special ? <Check className="h-3.5 w-3.5 text-green-500 mr-1.5 stroke-[3px]" /> : <X className="h-3.5 w-3.5 text-muted-foreground/60 mr-1.5" />}
                    <span className={passRequirements.special ? "text-foreground" : "text-muted-foreground"}>1 Special Character (@$!%*?&#)</span>
                  </div>
                </div>
              </div>
            </div>

            <Button type="submit" variant="cta" className="w-full mt-4" size="lg">Verify GST & Register</Button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-6">
            Are you a farmer? <Link to="/register/farmer" className="text-primary font-medium hover:underline">Register here</Link>
          </p>
        </div>
      </div>

      {/* Interactive OTP Verification Simulation Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card w-full max-w-md rounded-xl border border-border shadow-xl p-6 relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                <MessageSquare className="h-6 w-6" />
              </div>
              
              <h2 className="text-xl font-bold font-display">Credential Verification</h2>
              <p className="text-sm text-muted-foreground mt-2 px-4">
                We have sent a 4-digit verification code to your email <strong className="text-foreground">{form.email}</strong> and SMS to <strong className="text-foreground">{form.contact}</strong>.
              </p>

              {/* Pin Code Box Grid */}
              <div className="flex gap-3 my-6">
                {userInputOtp.map((num, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    maxLength={1}
                    value={num}
                    onChange={(e) => handleOtpInputChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className="w-12 h-12 text-center text-xl font-bold bg-muted border border-border rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg mb-6">
                <AlertCircle className="h-3.5 w-3.5 stroke-[2.5px]" />
                <span>Simulated Sandbox Environment</span>
              </div>

              <div className="w-full space-y-3">
                <Button 
                  onClick={handleVerifyAndSubmit} 
                  variant="cta" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Verifying..." : "Verify & Complete Registration"}
                </Button>

                <div className="flex justify-between items-center text-xs text-muted-foreground px-1">
                  <span>Didn't receive the code?</span>
                  {countdown > 0 ? (
                    <span>Resend in <strong className="text-foreground">{countdown}s</strong></span>
                  ) : (
                    <button 
                      onClick={triggerOtpSimulation}
                      className="text-primary font-semibold hover:underline bg-transparent border-none p-0 cursor-pointer"
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuyerRegister;
