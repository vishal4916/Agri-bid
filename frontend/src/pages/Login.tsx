import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { loginUser } from "../api";

const Login = () => {
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!password) {
        toast.error("Please enter your password");
        setIsLoading(false);
        return;
      }

      const response = await loginUser({ contact, password });
      
      if (response.token) {
        const userProfileInfo = {
            ...response.user,
            contact: response.user.phone,
            type: response.user.role
        };
        localStorage.setItem("userProfile", JSON.stringify(userProfileInfo));
        localStorage.setItem("token", response.token);
        
        toast.success("Login successful! Welcome back.");
        setTimeout(() => navigate("/profile"), 1000);
      } else {
        toast.error(response.message || "Invalid contact number or password");
      }
    } catch (error: any) {
      toast.error(error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background py-16">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-card rounded-lg border border-border p-8 shadow-sm">
          <h1 className="text-2xl font-display font-bold text-center mb-2">Login</h1>
          <p className="text-sm text-muted-foreground text-center mb-6">Sign in to your Agri Bid account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="contact">Contact Number / Phone</Label>
              <Input
                id="contact"
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              variant="cta" 
              className="w-full" 
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-6">
            Don't have an account?{" "}
            <span className="flex gap-2 justify-center mt-2">
              <Link to="/register/buyer" className="text-primary font-medium hover:underline">
                Register as Buyer
              </Link>
              <span className="text-muted-foreground">/</span>
              <Link to="/register/farmer" className="text-primary font-medium hover:underline">
                Register as Farmer
              </Link>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
