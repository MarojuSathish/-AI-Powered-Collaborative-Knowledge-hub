import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { logout } from "../store/slices/authSlice";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth || {});

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Knowledge Hub
        </Typography>

        <Box>
        {token ? (
  <>
    <Button color="inherit" component={RouterLink} to="/dashboard">
      Dashboard
    </Button>
    <Button color="inherit" component={RouterLink} to="/documents">
      Documents
    </Button>
    <Button color="inherit" component={RouterLink} to="/docs/new">
      Add Doc
    </Button>
    <Button color="inherit" component={RouterLink} to="/search">
      Search
    </Button>
    <Button color="inherit" component={RouterLink} to="/qa">
      Q&A
    </Button>

    {user && (
      <Typography variant="body1" component="span" sx={{ mx: 2 }}>
        ({user.role})
      </Typography>
    )}

    <Button color="inherit" onClick={handleLogout}>
      Logout
    </Button>
  </>
) : (
  <>
    <Button color="inherit" component={RouterLink} to="/login">
      Login
    </Button>
    <Button color="inherit" component={RouterLink} to="/register">
      Register
    </Button>
  </>
)}

        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
