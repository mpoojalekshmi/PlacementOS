import { useEffect, useState } from "react";

import {
    Plus,
    RefreshCw,
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import {
    getCompanies,
    getCompanyById,
    createCompany,
    updateCompany,
    deleteCompany,
    getCompanyStats,
    preparationAPI
} from "../services/companyService";

import CompanyStats from "../components/companies/CompanyStats";
import CompanyCard from "../components/companies/CompanyCard";

import CompanyForm, {
    PRIORITIES
} from "../components/companies/CompanyForm";

import CompanyDetails from "../components/companies/CompanyDetails";
import PreparationItemForm from "../components/companies/PreparationItemForm";
import CompanyAnalytics from "../components/companies/CompanyAnalytics";
import DeleteConfirmation from "../components/companies/DeleteConfirmation";

import "../styles/companies.css";

function getError(error) {
    const data = error?.response?.data;

    if (Array.isArray(data?.errors) && data.errors.length) {
        return data.errors
            .map((item) => item.message)
            .join(" • ");
    }

    return (
        data?.message ||
        error?.userMessage ||
        error?.message ||
        "Something went wrong. Please try again."
    );
}

export default function Companies() {
    const [companies, setCompanies] = useState([]);
    const [stats, setStats] = useState(null);

    const [selectedId, setSelectedId] = useState(null);
    const [selectedCompany, setSelectedCompany] = useState(null);

    const [priority, setPriority] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);

    const [listError, setListError] = useState("");
    const [statsError, setStatsError] = useState("");
    const [detailError, setDetailError] = useState("");

    const [modal, setModal] = useState(null);
    const [saving, setSaving] = useState(false);
    const [modalError, setModalError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    function refresh() {
        setRefreshKey((previous) => previous + 1);
    }

    // Fetch company summaries
    useEffect(() => {
        let active = true;

        async function loadCompanies() {
            setLoading(true);
            setListError("");

            try {
                const params = {
                    page,
                    limit: 9
                };

                if (priority) {
                    params.priority = priority;
                }

                const data = await getCompanies(params);

                if (!active) return;

                if (page > Math.max(1, data.totalPages)) {
                    setPage(Math.max(1, data.totalPages));
                    return;
                }

                setCompanies(data.companies ?? []);
                setTotal(data.total ?? 0);
                setTotalPages(data.totalPages ?? 0);

            } catch (error) {
                if (active) {
                    setListError(getError(error));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadCompanies();

        return () => {
            active = false;
        };

    }, [priority, page, refreshKey]);

    // Fetch company statistics
    useEffect(() => {
        let active = true;

        async function loadStats() {
            setStatsLoading(true);
            setStatsError("");

            try {
                const data = await getCompanyStats();

                if (active) {
                    setStats(data);
                }

            } catch (error) {
                if (active) {
                    setStatsError(getError(error));
                }
            } finally {
                if (active) {
                    setStatsLoading(false);
                }
            }
        }

        loadStats();

        return () => {
            active = false;
        };

    }, [refreshKey]);

    // Fetch individual company details
    useEffect(() => {
        if (!selectedId) {
            setSelectedCompany(null);
            setDetailLoading(false);
            return;
        }

        let active = true;

        async function loadDetails() {
            setDetailLoading(true);
            setDetailError("");

            try {
                const data = await getCompanyById(selectedId);

                if (active) {
                    setSelectedCompany(data.company);
                }

            } catch (error) {
                if (active) {
                    setDetailError(getError(error));
                }
            } finally {
                if (active) {
                    setDetailLoading(false);
                }
            }
        }

        loadDetails();

        return () => {
            active = false;
        };

    }, [selectedId, refreshKey]);

    // Automatically dismiss success messages
    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    function openModal(type, data = {}) {
        setModalError("");
        setActionError("");

        setModal({
            type,
            ...data
        });
    }

    function closeModal() {
        if (saving) return;

        setModal(null);
        setModalError("");
    }

    function viewCompany(company) {
        setSelectedCompany(null);
        setActionError("");
        setDetailError("");
        setSelectedId(company._id);
    }

    function goBack() {
        setSelectedId(null);
        setSelectedCompany(null);
        setActionError("");
    }

    // Reusable mutation handler
    async function runMutation(
        action,
        message,
        afterSuccess
    ) {
        if (saving) return;

        setSaving(true);
        setModalError("");
        setActionError("");

        try {
            await action();

            if (afterSuccess) {
                afterSuccess();
            }

            setModal(null);
            setSuccess(message);

            refresh();

        } catch (error) {
            if (modal) {
                setModalError(getError(error));
            } else {
                setActionError(getError(error));
            }
        } finally {
            setSaving(false);
        }
    }

    // Create or update company
    function handleCompanySave(data) {
        const editing = Boolean(modal.company);

        return runMutation(
            () => editing
                ? updateCompany(modal.company._id, data)
                : createCompany(data),

            editing
                ? "Company updated successfully."
                : "Company added successfully.",

            () => {
                if (!editing) {
                    setPriority("");
                    setPage(1);
                }
            }
        );
    }

    // Delete company
    function handleCompanyDelete() {
        const id = modal.company._id;

        return runMutation(
            () => deleteCompany(id),

            "Company deleted successfully.",

            () => {
                if (selectedId === id) {
                    goBack();
                }
            }
        );
    }

    // Create or update preparation item
    function handleItemSave(data) {
        const api = preparationAPI[modal.field];

        return runMutation(
            () => modal.item
                ? api.update(
                    selectedId,
                    modal.item._id,
                    data
                )
                : api.add(selectedId, data),

            modal.item
                ? "Preparation item updated."
                : "Preparation item added."
        );
    }

    // Delete preparation item
    function handleItemDelete() {
        return runMutation(
            () => preparationAPI[modal.field].remove(
                selectedId,
                modal.item._id
            ),

            "Preparation item deleted."
        );
    }

    // Update round status, practice status or checklist
    function handleQuickUpdate(field, item, data) {
        return runMutation(
            () => preparationAPI[field].update(
                selectedId,
                item._id,
                data
            ),

            "Preparation progress updated."
        );
    }

    const nextOrder = Math.min(
        100,
        Math.max(
            0,
            ...(selectedCompany?.rounds ?? [])
                .map((round) => round.order)
        ) + 1
    );

    return (
        <main className="cp-page">

            {/* Page Header */}
            <header className="cp-page-header">
                <div>
                    <div className="cp-eyebrow">
                        <Building2 size={17} />
                        CAREER PREPARATION
                    </div>

                    <h1>Company Preparation</h1>

                    <p>
                        Organize company targets, interview
                        preparation and recruitment readiness.
                    </p>
                </div>

                <div className="cp-header-actions">

                    <button
                        className="cp-btn cp-btn-secondary"
                        onClick={refresh}
                        disabled={
                            saving ||
                            loading ||
                            statsLoading ||
                            detailLoading
                        }
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    {!selectedId && (
                        <button
                            className="cp-btn cp-btn-primary"
                            onClick={() =>
                                openModal("companyForm")
                            }
                        >
                            <Plus size={19} />
                            Add Company
                        </button>
                    )}

                </div>
            </header>

            {/* Success Message */}
            {success && (
                <div className="cp-success" role="status">
                    <CheckCircle2 size={19} />
                    {success}
                </div>
            )}

            {/* Error Message */}
            {actionError && (
                <div className="cp-error" role="alert">
                    {actionError}

                    <button
                        className="cp-btn cp-btn-secondary"
                        onClick={() => {
                            setActionError("");
                            refresh();
                        }}
                    >
                        Refresh Data
                    </button>
                </div>
            )}

            {/* Company List View */}
            {!selectedId ? (
                <>

                    {/* Statistics */}
                    {statsError ? (
                        <div className="cp-error">
                            {statsError}
                        </div>

                    ) : statsLoading ? (
                        <div className="cp-card cp-empty">
                            <div className="cp-spinner" />
                            Loading statistics...
                        </div>

                    ) : (
                        <CompanyStats
                            overview={stats?.overview}
                        />
                    )}

                    {/* Company Filter */}
                    <section className="cp-card cp-list-header">
                        <div>
                            <h2>Target Companies</h2>
                            <p>{total} matching companies</p>
                        </div>

                        <label className="cp-field">
                            <span>Filter by Priority</span>

                            <select
                                value={priority}
                                onChange={(e) => {
                                    setPriority(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="">
                                    All Priorities
                                </option>

                                {PRIORITIES.map((value) => (
                                    <option key={value}>
                                        {value}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </section>

                    {/* Company Cards */}
                    {listError ? (
                        <div className="cp-error">
                            {listError}

                            <button
                                className="cp-btn cp-btn-secondary"
                                onClick={refresh}
                            >
                                Retry
                            </button>
                        </div>

                    ) : loading ? (
                        <div className="cp-card cp-empty">
                            <div className="cp-spinner" />
                            Loading companies...
                        </div>

                    ) : companies.length === 0 ? (
                        <div className="cp-card cp-empty">
                            <Building2 size={44} />

                            <h3>No companies found</h3>

                            <p>
                                Add your target companies or
                                change the priority filter.
                            </p>
                        </div>

                    ) : (
                        <div className="cp-company-grid">

                            {companies.map((company) => (
                                <CompanyCard
                                    key={company._id}
                                    company={company}
                                    onView={viewCompany}
                                    onEdit={(value) =>
                                        openModal("companyForm", {
                                            company: value
                                        })
                                    }
                                    onDelete={(value) =>
                                        openModal("deleteCompany", {
                                            company: value
                                        })
                                    }
                                />
                            ))}

                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="cp-pagination">

                            <button
                                className="cp-btn cp-btn-secondary"
                                disabled={page <= 1 || loading}
                                onClick={() => setPage(page - 1)}
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <span>
                                Page {page} of {totalPages}
                            </span>

                            <button
                                className="cp-btn cp-btn-secondary"
                                disabled={
                                    page >= totalPages || loading
                                }
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                                <ChevronRight size={16} />
                            </button>

                        </div>
                    )}

                    {/* Analytics */}
                    {!statsLoading && !statsError && (
                        <CompanyAnalytics stats={stats} />
                    )}

                </>

            ) : detailError ? (

                <div className="cp-card">

                    <div className="cp-error">
                        {detailError}
                    </div>

                    <div className="cp-header-actions">

                        <button
                            className="cp-btn cp-btn-secondary"
                            onClick={goBack}
                        >
                            Back to Companies
                        </button>

                        <button
                            className="cp-btn cp-btn-primary"
                            onClick={refresh}
                        >
                            Retry
                        </button>

                    </div>
                </div>

            ) : selectedCompany ? (

                /* Individual Company Preparation */

                <CompanyDetails
                    key={selectedCompany._id}
                    company={selectedCompany}
                    onBack={goBack}
                    onEdit={(company) =>
                        openModal("companyForm", { company })
                    }
                    onAddItem={(field) =>
                        openModal("itemForm", { field })
                    }
                    onEditItem={(field, item) =>
                        openModal("itemForm", { field, item })
                    }
                    onDeleteItem={(field, item) =>
                        openModal("deleteItem", { field, item })
                    }
                    onUpdateItem={handleQuickUpdate}
                    busy={saving || detailLoading}
                />

            ) : (

                <div className="cp-card cp-empty">
                    <div className="cp-spinner" />
                    Loading company preparation...
                </div>

            )}

            {/* Create and Edit Company Modal */}
            {modal?.type === "companyForm" && (
                <CompanyForm
                    key={modal.company?._id ?? "new"}
                    company={modal.company}
                    onSave={handleCompanySave}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

            {/* Preparation Item Modal */}
            {modal?.type === "itemForm" && (
                <PreparationItemForm
                    key={`${modal.field}-${modal.item?._id ?? "new"}`}
                    type={modal.field}
                    item={modal.item}
                    nextOrder={nextOrder}
                    onSave={handleItemSave}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

            {/* Delete Company Modal */}
            {modal?.type === "deleteCompany" && (
                <DeleteConfirmation
                    title={modal.company.name}
                    isCompany={true}
                    onConfirm={handleCompanyDelete}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

            {/* Delete Preparation Item Modal */}
            {modal?.type === "deleteItem" && (
                <DeleteConfirmation
                    title={
                        modal.item.name ||
                        modal.item.question ||
                        modal.item.title
                    }
                    isCompany={false}
                    onConfirm={handleItemDelete}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

        </main>
    );
}
