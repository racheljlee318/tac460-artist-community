import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const NavBar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="w-full bg-secondary px-6 py-3 flex items-center justify-end gap-6 font-body text-sm">
      <Link to="/" className="text-foreground hover:text-muted-foreground transition-colors">
        Home
      </Link>
      <Link to="/explore" className="text-foreground hover:text-muted-foreground transition-colors">
        Explore
      </Link>
      <Link to="/social-events" className="text-foreground hover:text-muted-foreground transition-colors">
        Social Events
      </Link>
      {user ? (
        <>
          <Link to="/mypage" className="text-foreground hover:text-muted-foreground transition-colors">
            My Page
          </Link>
          <button
            onClick={handleLogout}
            className="text-foreground underline hover:text-muted-foreground transition-colors"
          >
            Logout
          </button>
        </>
      ) : (
        <Link to="/login" className="text-foreground hover:text-muted-foreground transition-colors">
          Login
        </Link>
      )}
    </nav>
  );
};

export default NavBar;
