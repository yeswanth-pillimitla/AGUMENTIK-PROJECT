import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../features/auth/authSlice';
import { LogOut, LayoutDashboard, LogIn, UserPlus, CheckCircle2 } from 'lucide-react';

function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/');
  };

  return (
    <header className="header">
      <div className="logo">
        <Link to="/">
          <CheckCircle2 size={24} color="#6366f1" />
          <span>SmartQueue</span>
        </Link>
      </div>
      <nav>
        <ul>
          {user ? (
            <>
              <li>
                <Link to="/" className="nav-link">
                  <LayoutDashboard size={18} /> Dashboard
                </Link>
              </li>
              <li>
                <button className="btn btn-logout" onClick={onLogout}>
                  <LogOut size={18} /> Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="nav-link">
                  <LogIn size={18} /> Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="nav-link">
                  <UserPlus size={18} /> Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
