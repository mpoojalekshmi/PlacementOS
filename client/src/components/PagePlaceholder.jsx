
import { Construction } from "lucide-react";

function PagePlaceholder({ title, description, icon: Icon }) {
    return (
        <section className="page-container">

            <div className="page-heading">
                <h1>{title}</h1>

                <p className="text-muted">
                    {description}
                </p>
            </div>

            <div className="card placeholder-card">

                <div className="placeholder-icon">
                    {Icon && <Icon size={36} />}
                </div>

                <h2>{title}</h2>

                <p className="text-muted">
                    {description}
                </p>

                <span className="badge badge-warning">
                    <Construction size={14} />
                    Under Development
                </span>

                <p className="text-muted">
                    Backend integration will be added
                    in the upcoming phases.
                </p>

            </div>

        </section>
    );
}

export default PagePlaceholder;
