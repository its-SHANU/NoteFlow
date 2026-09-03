import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Notes from "./pages/Notes";

function App() {
  const [page, setPage] = useState(() => {
    // If token exists in localStorage, go straight to notes
    return localStorage.getItem("token") ? "notes" : "login";
  });

  const handleAuthSuccess = () => {
    setPage("notes");
  };

  const handleLogout = () => {
    setPage("login");
  };

  if (page === "notes") {
    return <Notes onLogout={handleLogout} />;
  }

  if (page === "register") {
    return (
      <Register
        onSwitchToLogin={() => setPage("login")}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <Login
      onSwitchToRegister={() => setPage("register")}
      onAuthSuccess={handleAuthSuccess}
    />
  );
}

export default App;