import "./App.css";
import React, { useEffect } from "react";
import { pagesConfig } from "./pages.config";
import {
  createBrowserRouter,
  RouterProvider,
  Route,
  Routes,
  ScrollRestoration,
  useNavigationType,
  useLocation,
} from "react-router-dom";
import PageNotFound from "./lib/PageNotFound";
import ErrorBoundary from "@/components/ErrorBoundary";
import RouterErrorBoundary from "@/components/RouterErrorBoundary";
import DefaultHome from "./pages/Home";

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0] ?? 'Home';
const MainPage = Pages[mainPageKey] ?? DefaultHome;

const LayoutWrapper = ({ currentPageName }) =>
  Layout ? <Layout currentPageName={currentPageName} /> : null;

function ScrollBehavior() {
  const navType = useNavigationType();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) return;
    if (navType === "PUSH" || navType === "REPLACE") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [navType, location.pathname, location.search, location.hash]);

  return null;
}

function MeetingFlowRoutes() {
  return (
    <Routes>
      <Route element={<LayoutWrapper currentPageName={mainPageKey} />}>
        <Route index element={<MainPage />} />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

function RootShell() {
  return (
    <>
      <ScrollRestoration getKey={(location) => location.pathname + location.search} />
      <ScrollBehavior />
      <MeetingFlowRoutes />
    </>
  );
}

const router = createBrowserRouter([
  {
    path: "*",
    element: <RootShell />,
    errorElement: <RouterErrorBoundary />,
  },
]);

function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}

export default App;
