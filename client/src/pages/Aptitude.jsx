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
  getSessions,
  createSession,
  updateSession,
  deleteSession,
  getAptitudeStats,
  getWeakTopics,
  getPracticeHistory,
} from "../services/aptitudeService";

import AptitudeStats from
  "../components/aptitude/AptitudeStats";

import AptitudeFilters from
  "../components/aptitude/AptitudeFilters";

import AptitudeForm from
  "../components/aptitude/AptitudeForm";

import AptitudeTable from
  "../components/aptitude/AptitudeTable";

import AccuracyChart from
  "../components/aptitude/AccuracyChart";

import TopicProgress from
  "../components/aptitude/TopicProgress";

import WeakTopics from
  "../components/aptitude/WeakTopics";

import DeleteConfirmation from
  "../components/aptitude/DeleteConfirmation";

import "../styles/aptitude.css";

const INITIAL_FILTERS = {
  category: "",
  topic: "",
  difficulty: "",
  from: "",
  to: "",
};

const PAGE_SIZE = 10;

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors) && errors.length > 0) {
    return errors
      .map((item) => item.message)
      .join(". ");
  }

  return (
    error.response?.data?.message ||
    error.userMessage ||
    error.message ||
    "Something went wrong."
  );
}

export default function Aptitude() {
  const [sessions, setSessions] = useState([]);

  const [stats, setStats] = useState(null);

  const [history, setHistory] = useState([]);

  const [weakData, setWeakData] = useState(null);

  const [threshold, setThreshold] = useState(60);

  const [minAttempts, setMinAttempts] = useState(10);

  const [filters, setFilters] =
    useState(INITIAL_FILTERS);

  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] = useState(1);

  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);

  const [summaryLoading, setSummaryLoading] =
    useState(true);

  const [weakLoading, setWeakLoading] =
    useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [summaryError, setSummaryError] =
    useState("");

  const [weakError, setWeakError] = useState("");

  const [modalError, setModalError] = useState("");

  const [success, setSuccess] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [modal, setModal] = useState(null);

  const [selectedSession, setSelectedSession] =
    useState(null);

  // Load overall statistics and practice history
  useEffect(() => {
    let cancelled = false;

    const loadSummary = async () => {
      setSummaryLoading(true);
      setSummaryError("");

      try {
        const [
          statsResponse,
          historyResponse,
        ] = await Promise.all([
          getAptitudeStats(),
          getPracticeHistory(),
        ]);

        if (cancelled) return;

        setStats(statsResponse);

        setHistory(
          historyResponse.history || []
        );

      } catch (err) {
        if (!cancelled) {
          setSummaryError(getErrorMessage(err));
        }

      } finally {
        if (!cancelled) {
          setSummaryLoading(false);
        }
      }
    };

    loadSummary();

    return () => {
      cancelled = true;
    };

  }, [refreshKey]);

  // Load weak topic analysis
  useEffect(() => {
    let cancelled = false;

    const loadWeakTopics = async () => {
      setWeakLoading(true);
      setWeakError("");

      try {
        const response = await getWeakTopics({
          threshold,
          minAttempts,
        });

        if (!cancelled) {
          setWeakData(response);
        }

      } catch (err) {
        if (!cancelled) {
          setWeakError(getErrorMessage(err));
        }

      } finally {
        if (!cancelled) {
          setWeakLoading(false);
        }
      }
    };

    loadWeakTopics();

    return () => {
      cancelled = true;
    };

  }, [threshold, minAttempts, refreshKey]);

  // Load filtered and paginated sessions
  useEffect(() => {
    let cancelled = false;

    const loadSessions = async () => {
      setLoading(true);
      setError("");

      try {
        if (
          filters.from &&
          filters.to &&
          filters.from > filters.to
        ) {
          throw new Error(
            "From date cannot be later than To date."
          );
        }

        const params = {
          page,
          limit: PAGE_SIZE,
        };

        if (filters.category) {
          params.category = filters.category;
        }

        if (filters.topic) {
          params.topic = filters.topic;
        }

        if (filters.difficulty) {
          params.difficulty = filters.difficulty;
        }

        if (filters.from) {
          params.from = new Date(
            `${filters.from}T00:00:00`
          ).toISOString();
        }

        if (filters.to) {
          params.to = new Date(
            `${filters.to}T23:59:59.999`
          ).toISOString();
        }

        const response = await getSessions(params);

        if (cancelled) return;

        if (!Array.isArray(response.sessions)) {
          throw new Error(
            "Unexpected aptitude API response."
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

        setSessions(response.sessions);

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
    };

    loadSessions();

    return () => {
      cancelled = true;
    };

  }, [filters, page, refreshKey]);

  // Hide success messages automatically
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

    setFilters((previous) => {
      const next = {
        ...previous,
        [name]: value,
      };

      if (name === "category") {
        next.topic = "";
      }

      return next;
    });
  };

  const resetFilters = () => {
    setPage(1);
    setFilters({ ...INITIAL_FILTERS });
  };

  const openModal = (type, session = null) => {
    setSelectedSession(session);
    setModalError("");
    setModal(type);
  };

  const closeModal = () => {
    setSelectedSession(null);
    setModalError("");
    setModal(null);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setModalError("");

    try {
      if (selectedSession) {
        await updateSession(
          selectedSession._id,
          payload
        );

        setSuccess(
          "Practice session updated successfully."
        );

      } else {
        await createSession(payload);

        setSuccess(
          "Practice session added successfully."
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
    if (!selectedSession) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteSession(selectedSession._id);

      setSuccess(
        "Practice session deleted successfully."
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
    <div className="apt-page">

      <div className="apt-page-header">

        <div>
          <h1>Aptitude Preparation</h1>

          <p>
            Practise consistently, analyse your mistakes
            and improve your performance.
          </p>
        </div>

        <div className="apt-header-actions">

          <button
            type="button"
            className="apt-secondary-button"
            onClick={refresh}
            disabled={
              loading ||
              summaryLoading ||
              weakLoading ||
              saving
            }
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="apt-primary-button"
            onClick={() => openModal("form")}
            disabled={saving}
          >
            <Plus size={19} />
            Add Session
          </button>

        </div>

      </div>

      {success && (
        <div className="apt-success" role="status">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {summaryError && (
        <div className="apt-error" role="alert">
          <AlertCircle size={19} />
          {summaryError}
        </div>
      )}

      {summaryLoading && !stats && (
        <div className="apt-panel apt-empty">
          <div className="apt-spinner" />
          <p>Loading performance statistics...</p>
        </div>
      )}

      {stats && (
        <>

          <AptitudeStats
            overview={stats.overview}
          />

          <AccuracyChart
            overview={stats.overview}
            history={history}
          />

          <TopicProgress
            categoryWise={stats.categoryWise}
            topicWise={stats.topicWise}
            difficultyWise={stats.difficultyWise}
          />

        </>
      )}

      <WeakTopics
        data={weakData}
        threshold={threshold}
        minAttempts={minAttempts}
        onThresholdChange={setThreshold}
        onMinAttemptsChange={setMinAttempts}
        loading={weakLoading}
        error={weakError}
      />

      <AptitudeFilters
        filters={filters}
        onChange={changeFilter}
        onReset={resetFilters}
      />

      {error && (
        <div className="apt-panel apt-empty" role="alert">

          <AlertCircle size={36} />

          <h3>Unable to load sessions</h3>

          <p>{error}</p>

          <button
            type="button"
            className="apt-primary-button"
            onClick={refresh}
          >
            Try Again
          </button>

        </div>
      )}

      {loading ? (

        <div className="apt-panel apt-empty" role="status">

          <div className="apt-spinner" />

          <p>Loading practice sessions...</p>

        </div>

      ) : !error && (

        <AptitudeTable
          sessions={sessions}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          busy={saving}
          onEdit={(session) =>
            openModal("form", session)
          }
          onDelete={(session) =>
            openModal("delete", session)
          }
        />

      )}

      {modal === "form" && (
        <AptitudeForm
          key={selectedSession?._id || "new"}
          session={selectedSession}
          onClose={closeModal}
          onSubmit={handleSave}
          saving={saving}
          error={modalError}
        />
      )}

      {modal === "delete" && (
        <DeleteConfirmation
          session={selectedSession}
          onClose={closeModal}
          onConfirm={handleDelete}
          deleting={saving}
          error={modalError}
        />
      )}

    </div>
  );
}