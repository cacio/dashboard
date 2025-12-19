import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardLayout } from "./components/DashboardLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Empresas from "./pages/Empresas";
import Usuarios from "./pages/Usuarios";
import Vincular from "./pages/Vincular";
import RelatorioNfe from "./pages/RelatorioNfe";
import ConfiguracaoNfe from "./pages/ConfiguracaoNfe";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        <ProtectedRoute>
          <DashboardLayout>
            <Home />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/empresas">
        <ProtectedRoute>
          <DashboardLayout>
            <Empresas />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/usuarios">
        <ProtectedRoute>
          <DashboardLayout>
            <Usuarios />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/vincular">
        <ProtectedRoute>
          <DashboardLayout>
            <Vincular />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/relatorio-nfe">
        <ProtectedRoute>
          <DashboardLayout>
            <RelatorioNfe />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/configuracao-nfe">
        <ProtectedRoute>
          <DashboardLayout>
            <ConfiguracaoNfe />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
