import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const NICHES = [
  "Fine Art Artist",
  "Graphic Designer",
  "Performing Artist",
  "Car Designer",
  "Other",
];

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    zipCode: "",
    niche: "",
    nicheOther: "",
  });
  const [loading, setLoading] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.username || !form.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            name: form.name,
            username: form.username,
          },
        },
      });
      if (error) throw error;

      // Update profile with extra fields
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").update({
          zip_code: form.zipCode,
          niche: form.niche === "Other" ? "Other" : form.niche,
          niche_other: form.niche === "Other" ? form.nicheOther : null,
        }).eq("user_id", user.id);
      }

      toast.success("Account created! Please check your email to verify.");
      navigate("/login");
    } catch (err: any) {
      toast.error(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <div className="max-w-2xl mx-auto px-6 py-12 animate-fade-in">
        <h1 className="text-3xl font-heading font-bold mb-1">Sign up</h1>
        <p className="text-muted-foreground mb-8">
          Already have an account?{" "}
          <Link to="/login" className="bg-secondary px-3 py-1 rounded-full text-sm font-medium text-secondary-foreground hover:bg-accent transition-colors">
            Login here
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { label: "Name", field: "name", type: "text" },
            { label: "Email", field: "email", type: "email" },
            { label: "Username", field: "username", type: "text" },
            { label: "Password", field: "password", type: "password" },
            { label: "Zip Code", field: "zipCode", type: "text" },
          ].map(({ label, field, type }) => (
            <div key={field} className="flex items-center gap-4">
              <Label className="w-32 text-right text-sm font-medium shrink-0">
                {label}
              </Label>
              <Input
                type={type}
                value={(form as any)[field]}
                onChange={(e) => update(field, e.target.value)}
                className="bg-secondary border-0"
              />
            </div>
          ))}

          {/* Niche dropdown */}
          <div className="flex items-start gap-4">
            <Label className="w-32 text-right text-sm font-medium shrink-0 pt-2">
              What is your niche?
              <span className="block text-xs text-muted-foreground mt-0.5">
                (What medium do you use? What kind of artist are you?)
              </span>
            </Label>
            <div className="flex-1 space-y-2">
              <select
                value={form.niche}
                onChange={(e) => update("niche", e.target.value)}
                className="w-full h-10 px-3 bg-secondary border-0 rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select your niche</option>
                {NICHES.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              {form.niche === "Other" && (
                <Input
                  placeholder="Type your niche"
                  value={form.nicheOther}
                  onChange={(e) => update("nicheOther", e.target.value)}
                  className="bg-secondary border-0"
                />
              )}
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <Button type="submit" disabled={loading} className="w-48 h-12 text-base font-heading">
              {loading ? "Creating..." : "Next"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
