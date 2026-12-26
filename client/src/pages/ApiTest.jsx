
import { useState } from "react";

import api from "../api/axios.js";

import { loginUser } from "../services/authService.js";

import { getDashboard } from "../services/dashboardService.js";
import "../styles/api-test.css";
import {
    getToken,
    setToken,
    removeToken
} from "../utils/tokenStorage.js";

function ApiTest() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [hasToken, setHasToken] = useState(
        Boolean(getToken())
    );

    const execute = async (action) => {

        setLoading(true);
        setError("");
        setResult(null);

        try {

            const data = await action();

            setResult(data);

        } catch (err) {

            setError(
                err.userMessage ||
                err.message ||
                "Something went wrong."
            );

        } finally {

            setHasToken(Boolean(getToken()));
            setLoading(false);
        }
    };

    const testConnection = () => {

        execute(async () => {

            const response = await api.get("/", {
                baseURL: api.defaults.baseURL.replace(
                    /\/api\/?$/,
                    ""
                ),
                skipAuth: true
            });

            return response.data;
        });
    };

    const testLogin = (event) => {

        event.preventDefault();

        execute(async () => {

            const data = await loginUser({
                email,
                password
            });

            const token =
                data.token || data.data?.token;

            if (typeof token !== "string" || !token) {
                throw new Error(
                    "Login response does not contain the expected token."
                );
            }

            setToken(token);
            setPassword("");

            return {
                success: true,
                message: "Login successful. JWT stored."
            };
        });
    };

    const testDashboard = () => {

        execute(async () => {

            return await getDashboard();

        });
    };

    const clearToken = () => {

        removeToken();

        setHasToken(false);
        setError("");

        setResult({
            message: "Stored token removed."
        });
    };

    return (

        <main className="api-test-page">

            <div className="page-heading">

                <h1>PlacementOS API Testing</h1>

                <p className="text-muted">
                    Verify frontend and backend communication.
                </p>

            </div>

            <section className="card">

                <h2 className="card-title">
                    Connection Status
                </h2>

                <p className="text-muted">
                    API: {api.defaults.baseURL}
                </p>

                <p className="api-token-status">

                    JWT Status:{" "}

                    <span
                        className={
                            hasToken
                                ? "badge badge-success"
                                : "badge badge-warning"
                        }
                    >
                        {hasToken ? "Available" : "Not available"}
                    </span>

                </p>

                <button
                    className="btn btn-primary"
                    onClick={testConnection}
                    disabled={loading}
                >
                    Test Backend Connection
                </button>

            </section>

            <section className="card">

                <h2 className="card-title">
                    Test Login API
                </h2>

                <form onSubmit={testLogin}>

                    <div className="form-group">

                        <label
                            className="form-label"
                            htmlFor="test-email"
                        >
                            Email
                        </label>

                        <input
                            id="test-email"
                            className="form-control"
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label
                            className="form-label"
                            htmlFor="test-password"
                        >
                            Password
                        </label>

                        <input
                            id="test-password"
                            className="form-control"
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        Test Login
                    </button>

                </form>

            </section>

            <section className="card">

                <h2 className="card-title">
                    Protected API Testing
                </h2>

                <div className="api-test-actions">

                    <button
                        className="btn btn-primary"
                        onClick={testDashboard}
                        disabled={loading}
                    >
                        Fetch Dashboard
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={clearToken}
                        disabled={loading}
                    >
                        Clear Token
                    </button>

                </div>

            </section>

            <section className="card" aria-live="polite">

                <h2 className="card-title">
                    API Response
                </h2>

                {loading && (
                    <p>Sending request...</p>
                )}

                {error && (
                    <div className="api-error">
                        {error}
                    </div>
                )}

                {result && (
                    <pre className="api-response">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                )}

                {!loading && !error && !result && (
                    <p className="text-muted">
                        Send a request to view its response.
                    </p>
                )}

            </section>

        </main>
    );
}

export default ApiTest;
