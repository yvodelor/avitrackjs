
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import appRoutes from "./Routes";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
          {appRoutes.map((r) => (
            <Route
              key={r.path}
              path={r.path}
              element={
                r.protected ? (
                  <ProtectedRoute>{r.element}</ProtectedRoute>
                ) : (
                  r.element
                )
              }
            />
          ))}
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
