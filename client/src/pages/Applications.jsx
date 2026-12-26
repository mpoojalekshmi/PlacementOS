import {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "../services/applicationService";

import ApplicationStats from
  "../components/applications/ApplicationStats";

import ApplicationFilters from
  "../components/applications/ApplicationFilters";

import ApplicationTable from
  "../components/applications/ApplicationTable";

import ApplicationForm from
  "../components/applications/ApplicationForm";

import DeleteConfirmation from
  "../components/applications/DeleteConfirmation";

import "../styles/applications.css";

function extractApplications(response) {
  const candidates = [
    response,
    response?.applications,
    response?.data,
    response?.data?.applications,
    response?.data?.items,
    response?.items,
  ];

  const records = candidates.find(Array.isArray);

  if (!records) {
    throw new Error(
      "Unexpected application API response."
    );
  }

  return records;
}

function getErrorMessage(error) {
  return (
    error.userMessage ||
    error.response?.data?.message ||
    error.message ||
    "Something went wrong."
  );
}

export default function Applications() {
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [modalError, setModalError] = useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [jobType, setJobType] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [editingApplication, setEditingApplication] =
    useState(null);

  const [deletingApplication, setDeletingApplication] =
    useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getApplications();

      const records = extractApplications(response);

      setApplications(records);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const handleAdd = () => {
    setEditingApplication(null);
    setModalError("");
    setShowForm(true);
  };

  const handleEdit = (application) => {
    setEditingApplication(application);
    setModalError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingApplication(null);
    setModalError("");
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setModalError("");

    try {
      if (editingApplication) {
        await updateApplication(
          editingApplication._id,
          payload
        );

        setSuccessMessage(
          "Application updated successfully."
        );

      } else {
        await createApplication(payload);

        setSuccessMessage(
          "Application added successfully."
        );
      }

      closeForm();

      await fetchApplications();

    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (application) => {
    setDeletingApplication(application);
    setModalError("");
  };

  const closeDeleteModal = () => {
    setDeletingApplication(null);
    setModalError("");
  };

  const confirmDelete = async () => {
    if (!deletingApplication) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteApplication(
        deletingApplication._id
      );

      setSuccessMessage(
        "Application deleted successfully."
      );

      closeDeleteModal();

      await fetchApplications();

    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setJobType("");
  };

  const filteredApplications = applications.filter(
    (application) => {
      const query = search.trim().toLowerCase();

      const searchableText = [
        application.company,
        application.role,
        application.location,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchableText.includes(query);

      const matchesStatus =
        !status || application.status === status;

      const matchesJobType =
        !jobType || application.jobType === jobType;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesJobType
      );
    }
  );

  return (
    <div className="app-page">

      <div className="app-page-header">

        <div>
          <h1>Job Applications</h1>

          <p>
            Manage and track your placement opportunities.
          </p>
        </div>

        <div className="app-header-actions">

          <button
            type="button"
            className="app-secondary-button"
            onClick={fetchApplications}
            disabled={loading || saving}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="app-primary-button"
            onClick={handleAdd}
            disabled={saving}
          >
            <Plus size={19} />
            Add Application
          </button>

        </div>

      </div>

      {successMessage && (
        <div className="app-success-message" role="status">
          <CheckCircle2 size={19} />
          {successMessage}
        </div>
      )}

      {!loading && !error && (
        <ApplicationStats
          applications={applications}
        />
      )}

      <ApplicationFilters
        search={search}
        status={status}
        jobType={jobType}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onJobTypeChange={setJobType}
        onReset={resetFilters}
      />

      <section className="app-table-panel">

        <div className="app-table-heading">
          <h3>All Applications</h3>

          {!loading && !error && (
            <span>
              {filteredApplications.length} of{" "}
              {applications.length} loaded records
            </span>
          )}
        </div>

        {loading ? (

          <div className="app-loading" role="status">
            <div className="app-spinner" />
            <p>Loading applications...</p>
          </div>

        ) : error ? (

          <div className="app-empty-state" role="alert">

            <AlertCircle size={40} />

            <h3>Unable to load applications</h3>

            <p>{error}</p>

            <button
              type="button"
              className="app-primary-button"
              onClick={fetchApplications}
            >
              Try Again
            </button>

          </div>

        ) : (

          <ApplicationTable
            applications={filteredApplications}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

        )}

      </section>

      {showForm && (
        <ApplicationForm
          key={editingApplication?._id || "new"}
          application={editingApplication}
          onClose={closeForm}
          onSubmit={handleSave}
          saving={saving}
          error={modalError}
        />
      )}

      {deletingApplication && (
        <DeleteConfirmation
          application={deletingApplication}
          onClose={closeDeleteModal}
          onConfirm={confirmDelete}
          deleting={saving}
          error={modalError}
        />
      )}

    </div>
  );
}