import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import SiteAnalysis from "./pages/SiteAnalysis";
import TreeRegistration from "./pages/TreeRegistration";
import Alerts from "./pages/Alerts";
import SatelliteDashboard from "./pages/SatelliteDashboard";

function Router() {
  return (
    <Switch>
      {/* Public landing page */}
      <Route path={"/"} component={Home} />
      
      {/* Dashboard routes - protected by DashboardLayout */}
      <Route path={"/dashboard"}>
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      
      <Route path={"/projects"}>
        <DashboardLayout>
          <Projects />
        </DashboardLayout>
      </Route>
      
      <Route path={"/projects/:id"}>
        {(params) => (
          <DashboardLayout>
            <ProjectDetail projectId={parseInt(params.id)} />
          </DashboardLayout>
        )}
      </Route>
      
      <Route path={"/site-analysis"}>
        <DashboardLayout>
          <SiteAnalysis />
        </DashboardLayout>
      </Route>
      
      <Route path={"/register-tree"}>
        <DashboardLayout>
          <TreeRegistration />
        </DashboardLayout>
      </Route>
      
      <Route path={"/alerts"}>
        <DashboardLayout>
          <Alerts />
        </DashboardLayout>
      </Route>
      
      <Route path={"/satellite"}>
        <DashboardLayout>
          <SatelliteDashboard />
        </DashboardLayout>
      </Route>
      
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
