import { Link } from "react-router-dom";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";

const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center gap-10 animate-fade-in">
        {/* Logo circle */}
        <div className="w-44 h-44 rounded-full bg-secondary flex items-center justify-center">
          <span className="text-2xl font-heading font-bold text-secondary-foreground">LOGO</span>
        </div>

        {/* Buttons */}
        <div className="w-72 flex flex-col gap-4">
          <Link to="/login">
            <Button variant="secondary" className="w-full h-14 text-lg font-heading">
              Login
            </Button>
          </Link>
          <Link to="/signup">
            <Button variant="secondary" className="w-full h-14 text-lg font-heading">
              Sign-up
            </Button>
          </Link>
        </div>

        <Link
          to="/forgot-password"
          className="text-sm text-muted-foreground underline hover:text-foreground transition-colors"
        >
          Forgot Password?
        </Link>
      </div>
    </div>
  );
};

export default Landing;
