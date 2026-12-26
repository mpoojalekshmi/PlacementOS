
import {
    GraduationCap,
    BriefcaseBusiness,
    Code2,
    Calculator,
    CalendarDays,
    Building2,
    LayoutDashboard,
    ArrowRight,
    CheckCircle2,
    Target,
    TrendingUp,
    Layers
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const features = [
    {
        icon: BriefcaseBusiness,
        title: "Job Application Tracker",
        description:
            "Manage job applications, track interview stages, monitor deadlines and organize career opportunities.",
        color: "indigo"
    },
    {
        icon: Code2,
        title: "DSA Tracker",
        description:
            "Track coding problems, organize topics, record solutions and schedule revisions.",
        color: "blue"
    },
    {
        icon: Calculator,
        title: "Aptitude Practice",
        description:
            "Record practice sessions, measure accuracy and identify topics that need improvement.",
        color: "orange"
    },
    {
        icon: CalendarDays,
        title: "Study Planner",
        description:
            "Plan daily tasks, manage priorities, track study hours and build consistent learning habits.",
        color: "green"
    },
    {
        icon: Building2,
        title: "Company Preparation",
        description:
            "Organize target companies, recruitment rounds, interview questions and preparation checklists.",
        color: "purple"
    },
    {
        icon: LayoutDashboard,
        title: "Smart Analytics",
        description:
            "Visualize your progress, monitor placement readiness and understand your preparation performance.",
        color: "pink"
    }
];

const benefits = [
    {
        icon: Layers,
        title: "One Workspace",
        description:
            "Keep your entire placement preparation organized in one place."
    },
    {
        icon: Target,
        title: "Goal-Oriented Preparation",
        description:
            "Focus on your weaknesses and work towards measurable goals."
    },
    {
        icon: TrendingUp,
        title: "Track Your Growth",
        description:
            "Understand your progress and improve your preparation consistently."
    }
];

function SetupPreview() {
    const { isAuthenticated } = useAuth();

    const startPath = isAuthenticated
        ? "/dashboard"
        : "/register";

    return (
        <div className="landing-page">

            {/* Navigation */}

            <header className="landing-navbar">
                <div className="landing-container landing-nav-inner">

                    <Link
                        to="/"
                        className="landing-brand"
                    >
                        <div className="landing-brand-icon">
                            <GraduationCap size={24} />
                        </div>

                        <span>PlacementOS</span>
                    </Link>

                    <nav
                        className="landing-nav-links"
                        aria-label="Main navigation"
                    >
                        <a href="#features">Features</a>
                        <a href="#benefits">Why PlacementOS?</a>
                    </nav>

                    <div className="landing-nav-actions">

                        {!isAuthenticated && (
                            <Link
                                to="/login"
                                className="landing-login-link"
                            >
                                Log in
                            </Link>
                        )}

                        <Link
                            to={startPath}
                            className="landing-button landing-primary landing-small"
                        >
                            {isAuthenticated
                                ? "Dashboard"
                                : "Get Started"}

                            <ArrowRight size={16} />
                        </Link>

                    </div>
                </div>
            </header>

            <main>

                {/* Hero section */}

                <section className="landing-hero">

                    <div className="landing-container landing-hero-content">

                        <div className="landing-hero-badge">
                            <span className="landing-badge-dot" />
                            Your career preparation workspace
                        </div>

                        <h1>
                            Prepare smarter.
                            <span>Get placement-ready.</span>
                        </h1>

                        <p className="landing-hero-description">
                            Track applications, master coding
                            skills, improve aptitude and organize
                            your entire placement journey in one
                            powerful workspace.
                        </p>

                        <div className="landing-hero-actions">

                            <Link
                                to={startPath}
                                className="landing-button landing-primary"
                            >
                                {isAuthenticated
                                    ? "Open Dashboard"
                                    : "Start Preparing"}

                                <ArrowRight size={19} />
                            </Link>

                            <a
                                href="#features"
                                className="landing-button landing-secondary"
                            >
                                Explore Features
                            </a>

                        </div>

                        <div className="landing-hero-points">

                            <span>
                                <CheckCircle2 size={17} />
                                All-in-one workspace
                            </span>

                            <span>
                                <CheckCircle2 size={17} />
                                Personalized tracking
                            </span>

                            <span>
                                <CheckCircle2 size={17} />
                                Progress analytics
                            </span>

                        </div>
                    </div>
                </section>

                {/* Features */}

                <section
                    id="features"
                    className="landing-features landing-section"
                >
                    <div className="landing-container">

                        <div className="landing-section-heading">

                            <span className="landing-eyebrow">
                                POWERFUL FEATURES
                            </span>

                            <h2>
                                Everything you need to get placed
                            </h2>

                            <p>
                                Six integrated modules designed
                                to support every stage of your
                                placement preparation.
                            </p>

                        </div>

                        <div className="landing-feature-grid">

                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <article
                                        className="landing-feature-card"
                                        key={feature.title}
                                    >
                                        <div
                                            className={
                                                `landing-feature-icon ${feature.color}`
                                            }
                                        >
                                            <Icon size={25} />
                                        </div>

                                        <h3>{feature.title}</h3>

                                        <p>
                                            {feature.description}
                                        </p>
                                    </article>
                                );
                            })}

                        </div>
                    </div>
                </section>

                {/* Benefits */}

                <section
                    id="benefits"
                    className="landing-benefits landing-section"
                >
                    <div className="landing-container">

                        <div className="landing-section-heading">

                            <span className="landing-eyebrow">
                                BUILT FOR STUDENTS
                            </span>

                            <h2>
                                Turn preparation into progress
                            </h2>

                            <p>
                                Spend less time organizing and
                                more time developing your skills.
                            </p>

                        </div>

                        <div className="landing-benefit-grid">

                            {benefits.map((benefit) => {
                                const Icon = benefit.icon;

                                return (
                                    <article
                                        className="landing-benefit-card"
                                        key={benefit.title}
                                    >
                                        <div className="landing-benefit-icon">
                                            <Icon size={28} />
                                        </div>

                                        <h3>{benefit.title}</h3>

                                        <p>
                                            {benefit.description}
                                        </p>
                                    </article>
                                );
                            })}

                        </div>
                    </div>
                </section>

                {/* Call to action */}

                <section className="landing-cta-section">

                    <div className="landing-container">

                        <div className="landing-cta">

                            <GraduationCap size={42} />

                            <h2>
                                Your next opportunity starts here.
                            </h2>

                            <p>
                                Build your skills, stay consistent
                                and take control of your placement
                                preparation.
                            </p>

                            <Link
                                to={startPath}
                                className="landing-button landing-white"
                            >
                                {isAuthenticated
                                    ? "Continue Preparing"
                                    : "Create Your Account"}

                                <ArrowRight size={19} />
                            </Link>

                        </div>
                    </div>
                </section>

            </main>

            {/* Footer */}

            <footer className="landing-footer">

                <div className="landing-container landing-footer-inner">

                    <Link
                        to="/"
                        className="landing-brand"
                    >
                        <div className="landing-brand-icon">
                            <GraduationCap size={21} />
                        </div>

                        <span>PlacementOS</span>
                    </Link>

                    <p>
                        Built for future engineers.
                    </p>

                    <span>
                        © {new Date().getFullYear()} PlacementOS
                    </span>

                </div>
            </footer>

        </div>
    );
}

export default SetupPreview;
