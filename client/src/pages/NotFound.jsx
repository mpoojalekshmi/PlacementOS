
import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";

function NotFound() {
    return (
        <main className="public-page">

            <section className="card public-card">

                <div className="public-logo">
                    <Compass size={36} />
                </div>

                <h1 className="error-code">404</h1>

                <h2>Page Not Found</h2>

                <p className="text-muted">
                    The page you are looking for
                    does not exist or may have been moved.
                </p>

                <Link
                    to="/"
                    className="btn btn-primary"
                >
                    <ArrowLeft size={18} />
                    Back to Home
                </Link>

                <Link
                    to="/dashboard"
                    className="btn btn-secondary"
                >
                    Go to Dashboard
                </Link>

            </section>

        </main>
    );
}

export default NotFound;
