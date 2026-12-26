import { lazy, Suspense } from "react";
import "./styles/page-loader.css";
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

import DashboardLayout from "./layouts/DashboardLayout.jsx";

import "./styles/setup.css";
import "./styles/routing.css";

// Lazy-loaded pages
const SetupPreview = lazy(() =>
    import("./pages/SetupPreview.jsx")
);

const Login = lazy(() =>
    import("./pages/Login.jsx")
);

const Register = lazy(() =>
    import("./pages/Register.jsx")
);

const NotFound = lazy(() =>
    import("./pages/NotFound.jsx")
);

const Dashboard = lazy(() =>
    import("./pages/Dashboard.jsx")
);

const Applications = lazy(() =>
    import("./pages/Applications.jsx")
);

const DSATracker = lazy(() =>
    import("./pages/DSATracker.jsx")
);

const Aptitude = lazy(() =>
    import("./pages/Aptitude.jsx")
);

const StudyPlanner = lazy(() =>
    import("./pages/StudyPlanner.jsx")
);

const Companies = lazy(() =>
    import("./pages/Companies.jsx")
);

const Profile = lazy(() =>
    import("./pages/Profile.jsx")
);

// Development-only API testing page
const ApiTest = import.meta.env.DEV
    ? lazy(() => import("./pages/ApiTest.jsx"))
    : null;

// Loading component
function PageLoader() {
    return (
        <div
            className="pos-page-loader"
            role="status"
        >
            <div className="pos-page-spinner" />

            <p>Loading PlacementOS...</p>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>

            <Suspense fallback={<PageLoader />}>

                <Routes>

                    {/* Landing page */}
                    <Route
                        path="/"
                        element={<SetupPreview />}
                    />

                    {/* Public routes */}
                    <Route element={<PublicRoute />}>

                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        <Route
                            path="/register"
                            element={<Register />}
                        />

                    </Route>

                    {/* Protected routes */}
                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/dashboard"
                            element={<DashboardLayout />}
                        >

                            <Route
                                index
                                element={<Dashboard />}
                            />

                            <Route
                                path="applications"
                                element={<Applications />}
                            />

                            <Route
                                path="dsa"
                                element={<DSATracker />}
                            />

                            <Route
                                path="aptitude"
                                element={<Aptitude />}
                            />

                            <Route
                                path="planner"
                                element={<StudyPlanner />}
                            />

                            <Route
                                path="companies"
                                element={<Companies />}
                            />

                            <Route
                                path="profile"
                                element={<Profile />}
                            />

                        </Route>

                    </Route>

                    {/* Development-only route */}
                    {import.meta.env.DEV && ApiTest && (
                        <Route
                            path="/api-test"
                            element={<ApiTest />}
                        />
                    )}

                    {/* Unknown routes */}
                    <Route
                        path="*"
                        element={<NotFound />}
                    />

                </Routes>

            </Suspense>

        </BrowserRouter>
    );
}

export default App;
