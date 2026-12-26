import {
  useEffect,
  useState,
} from "react";

import {
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  getProblems,
  createProblem,
  updateProblem,
  deleteProblem,
  getDSAStats,
  getDueRevisions,
  completeRevision,
} from "../services/dsaService";

import DSAStats from
  "../components/dsa/DSAStats";

import DSAFilters from
  "../components/dsa/DSAFilters";

import DSATable from
  "../components/dsa/DSATable";

import DSAForm from
  "../components/dsa/DSAForm";

import DSAProgress from
  "../components/dsa/DSAProgress";

import RevisionCard, {
  RevisionModal,
} from "../components/dsa/RevisionCard";

import DeleteConfirmation from
  "../components/dsa/DeleteConfirmation";

import "../styles/dsa.css";

const INITIAL_FILTERS = {
  search: "",
  topic: "",
  difficulty: "",
  status: "",
  platform: "",
  revisionRequired: "",
};

const PAGE_SIZE = 10;

function getErrorMessage(error) {
  const validationErrors =
    error.response?.data?.errors;

  if (
    Array.isArray(validationErrors) &&
    validationErrors.length > 0
  ) {
    return validationErrors
      .map((item) => item.message)
      .join(". ");
  }

  return (
    error.userMessage ||
    error.response?.data?.message ||
    error.message ||
    "Something went wrong."
  );
}

export default function DSATracker() {
  const [problems, setProblems] =
    useState([]);

  const [stats, setStats] =
    useState(null);

  const [revisions, setRevisions] =
    useState([]);

  const [revisionTotal, setRevisionTotal] =
    useState(0);

  const [filters, setFilters] =
    useState(INITIAL_FILTERS);

  const [page, setPage] =
    useState(1);

  const [totalPages, setTotalPages] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [modalError, setModalError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [modal, setModal] =
    useState(null);

  const [selectedProblem, setSelectedProblem] =
    useState(null);

  // Load statistics and due revisions
  useEffect(() => {
    let cancelled = false;

    const loadSummary = async () => {
      try {
        const [
          statsResponse,
          revisionResponse,
        ] = await Promise.all([
          getDSAStats(),
          getDueRevisions(),
        ]);

        if (cancelled) return;

        setStats(statsResponse);

        setRevisions(
          revisionResponse.problems || []
        );

        setRevisionTotal(
          revisionResponse.total ?? 0
        );

      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      }
    };

    loadSummary();

    return () => {
      cancelled = true;
    };

  }, [refreshKey]);

  // Load paginated and filtered problems
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const params = {
          page,
          limit: PAGE_SIZE,
        };

        Object.entries(filters).forEach(
          ([key, value]) => {
            if (value !== "") {
              params[key] =
                key === "search"
                  ? value.trim()
                  : value;
            }
          }
        );

        const response =
          await getProblems(params);

        if (cancelled) return;

        if (!Array.isArray(response.problems)) {
          throw new Error(
            "Unexpected DSA API response."
          );
        }

        const availablePages = Math.max(
          response.totalPages ?? 1,
          1
        );

        if (page > availablePages) {
          setPage(availablePages);
          return;
        }

        setProblems(response.problems);

        setTotal(response.total ?? 0);

        setTotalPages(availablePages);

      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };

  }, [filters, page, refreshKey]);

  // Automatically hide success messages
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);

  }, [success]);

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const changeFilter = (name, value) => {
    setPage(1);

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters({ ...INITIAL_FILTERS });
  };

  const openModal = (type, problem = null) => {
    setModalError("");
    setSelectedProblem(problem);
    setModal(type);
  };

  const closeModal = () => {
    setModal(null);
    setSelectedProblem(null);
    setModalError("");
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setModalError("");

    try {
      if (selectedProblem) {
        await updateProblem(
          selectedProblem._id,
          payload
        );

        setSuccess(
          "Problem updated successfully."
        );

      } else {
        await createProblem(payload);

        setSuccess(
          "Problem added successfully."
        );

        resetFilters();
      }

      closeModal();
      refresh();

    } catch (err) {
      setModalError(getErrorMessage(err));

    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedProblem) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteProblem(
        selectedProblem._id
      );

      setSuccess(
        "Problem deleted successfully."
      );

      closeModal();
      refresh();

    } catch (err) {
      setModalError(getErrorMessage(err));

    } finally {
      setSaving(false);
    }
  };

  const handleRevision = async (payload) => {
    if (!selectedProblem) return;

    setSaving(true);
    setModalError("");

    try {
      await completeRevision(
        selectedProblem._id,
        payload
      );

      setSuccess(
        "Revision completed successfully."
      );

      closeModal();
      refresh();

    } catch (err) {
      setModalError(getErrorMessage(err));

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dsa-page">

      <div className="dsa-page-header">

        <div>
          <h1>DSA Problem Tracker</h1>

          <p>
            Master data structures and algorithms,
            one problem at a time.
          </p>
        </div>

        <div className="dsa-header-actions">

          <button
            type="button"
            className="dsa-secondary-button"
            onClick={refresh}
            disabled={loading || saving}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="dsa-primary-button"
            onClick={() => openModal("form")}
            disabled={saving}
          >
            <Plus size={19} />
            Add Problem
          </button>

        </div>

      </div>

      {success && (
        <div className="dsa-success" role="status">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {stats && (
        <>
          <DSAStats
            overview={stats.overview}
          />

          <DSAProgress
            difficultyWise={stats.difficultyWise}
            topicWise={stats.topicWise}
          />

          <RevisionCard
            problems={revisions}
            total={revisionTotal}
            busy={saving}
            onRevise={(problem) =>
              openModal("revision", problem)
            }
          />
        </>
      )}

      <DSAFilters
        filters={filters}
        onChange={changeFilter}
        onReset={resetFilters}
      />

      {error && (
        <div className="dsa-panel dsa-empty" role="alert">

          <AlertCircle size={38} />

          <h3>Unable to load DSA data</h3>

          <p>{error}</p>

          <button
            type="button"
            className="dsa-primary-button"
            onClick={refresh}
          >
            Try Again
          </button>

        </div>
      )}

      {loading ? (

        <div className="dsa-panel dsa-empty" role="status">

          <div className="dsa-spinner" />

          <p>Loading problems...</p>

        </div>

      ) : !error && (

        <DSATable
          problems={problems}
          page={page}
          totalPages={totalPages}
          total={total}
          busy={saving}
          onPageChange={setPage}
          onEdit={(problem) =>
            openModal("form", problem)
          }
          onDelete={(problem) =>
            openModal("delete", problem)
          }
          onRevise={(problem) =>
            openModal("revision", problem)
          }
        />

      )}

      {modal === "form" && (
        <DSAForm
          key={selectedProblem?._id || "new"}
          problem={selectedProblem}
          onClose={closeModal}
          onSubmit={handleSave}
          saving={saving}
          error={modalError}
        />
      )}

      {modal === "delete" && (
        <DeleteConfirmation
          problem={selectedProblem}
          onClose={closeModal}
          onConfirm={handleDelete}
          deleting={saving}
          error={modalError}
        />
      )}

      {modal === "revision" && (
        <RevisionModal
          problem={selectedProblem}
          onClose={closeModal}
          onConfirm={handleRevision}
          saving={saving}
          error={modalError}
        />
      )}

    </div>
  );
}