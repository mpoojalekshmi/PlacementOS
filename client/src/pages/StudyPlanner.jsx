
import { useEffect, useState } from "react";

import {
    Plus,
    RefreshCw,
    CalendarDays,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    getTaskStats,
    getOverdueTasks,
    getStudySchedule
} from "../services/taskService";

import TaskStats from "../components/planner/TaskStats";

import TaskFilters, {
    EMPTY_FILTERS
} from "../components/planner/TaskFilters";

import TaskForm from "../components/planner/TaskForm";
import TaskTable from "../components/planner/TaskTable";
import StudySchedule from "../components/planner/StudySchedule";
import OverdueTasks from "../components/planner/OverdueTasks";
import ProductivityChart from "../components/planner/ProductivityChart";
import CompleteTaskModal from "../components/planner/CompleteTaskModal";
import DeleteConfirmation from "../components/planner/DeleteConfirmation";

import "../styles/planner.css";

function todayIST() {
    return new Date(
        Date.now() + 330 * 60000
    ).toISOString().slice(0, 10);
}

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

export default function StudyPlanner() {
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState(null);
    const [overdueTasks, setOverdueTasks] = useState([]);
    const [schedule, setSchedule] = useState(null);

    const [filters, setFilters] = useState({
        ...EMPTY_FILTERS
    });

    const [date, setDate] = useState(todayIST);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [scheduleLoading, setScheduleLoading] = useState(true);

    const [listError, setListError] = useState("");
    const [summaryError, setSummaryError] = useState("");
    const [scheduleError, setScheduleError] = useState("");

    const [modal, setModal] = useState(null);
    const [saving, setSaving] = useState(false);
    const [modalError, setModalError] = useState("");
    const [success, setSuccess] = useState("");

    function refresh() {
        setRefreshKey((previous) => previous + 1);
    }

    // Fetch paginated task list
    useEffect(() => {
        let active = true;

        async function loadTasks() {
            setLoading(true);
            setListError("");

            try {
                const params = {
                    page,
                    limit: 10
                };

                Object.entries(filters).forEach(([key, value]) => {
                    if (value) params[key] = value;
                });

                const data = await getTasks(params);

                if (!active) return;

                if (page > Math.max(1, data.totalPages)) {
                    setPage(Math.max(1, data.totalPages));
                    return;
                }

                setTasks(data.tasks ?? []);
                setTotal(data.total ?? 0);
                setTotalPages(data.totalPages ?? 0);

            } catch (error) {
                if (active) {
                    setListError(getError(error));
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadTasks();

        return () => {
            active = false;
        };

    }, [filters, page, refreshKey]);

    // Fetch productivity statistics and overdue tasks
    useEffect(() => {
        let active = true;

        async function loadSummary() {
            setSummaryLoading(true);
            setSummaryError("");

            try {
                const [statsData, overdueData] = await Promise.all([
                    getTaskStats(),
                    getOverdueTasks()
                ]);

                if (!active) return;

                setStats(statsData);
                setOverdueTasks(overdueData.tasks ?? []);

            } catch (error) {
                if (active) {
                    setSummaryError(getError(error));
                }
            } finally {
                if (active) setSummaryLoading(false);
            }
        }

        loadSummary();

        return () => {
            active = false;
        };

    }, [refreshKey]);

    // Fetch selected day's study schedule
    useEffect(() => {
        let active = true;

        async function loadSchedule() {
            setScheduleLoading(true);
            setScheduleError("");
            setSchedule(null);

            try {
                const data = await getStudySchedule(date);

                if (active) {
                    setSchedule(data);
                }

            } catch (error) {
                if (active) {
                    setScheduleError(getError(error));
                }
            } finally {
                if (active) setScheduleLoading(false);
            }
        }

        loadSchedule();

        return () => {
            active = false;
        };

    }, [date, refreshKey]);

    // Automatically dismiss success notification
    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    function changeFilter(name, value) {
        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));

        setPage(1);
    }

    function resetFilters() {
        setFilters({ ...EMPTY_FILTERS });
        setPage(1);
    }

    function openModal(type, task = null) {
        setModalError("");
        setModal({ type, task });
    }

    function closeModal() {
        if (saving) return;

        setModal(null);
        setModalError("");
    }

    // Handle create, update, delete and complete operations
    async function runMutation(action, message, reset = false) {
        setSaving(true);
        setModalError("");

        try {
            await action();

            setModal(null);
            setSuccess(message);

            if (reset) {
                resetFilters();
            }

            refresh();

        } catch (error) {
            setModalError(getError(error));

        } finally {
            setSaving(false);
        }
    }

    function handleSave(data) {
        const editing = modal.type === "edit";

        return runMutation(
            () => editing
                ? updateTask(modal.task._id, data)
                : createTask(data),

            editing
                ? "Task updated successfully."
                : "Task created successfully.",

            !editing
        );
    }

    function handleComplete(data) {
        return runMutation(
            () => completeTask(modal.task._id, data),
            "Task completed successfully!"
        );
    }

    function handleDelete() {
        return runMutation(
            () => deleteTask(modal.task._id),
            "Task deleted successfully."
        );
    }

    const onEdit = (task) => openModal("edit", task);

    const onComplete = (task) => openModal("complete", task);

    const onDelete = (task) => openModal("delete", task);

    return (
        <main className="tp-page">

            {/* Page Header */}
            <header className="tp-page-header">
                <div>
                    <div className="tp-eyebrow">
                        <CalendarDays size={17} />
                        PRODUCTIVITY
                    </div>

                    <h1>Study Planner</h1>

                    <p>
                        Plan your preparation, manage deadlines
                        and track your study progress.
                    </p>
                </div>

                <div className="tp-header-actions">
                    <button
                        className="tp-btn tp-btn-secondary"
                        onClick={refresh}
                        disabled={
                            loading ||
                            summaryLoading ||
                            scheduleLoading
                        }
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        className="tp-btn tp-btn-primary"
                        onClick={() => openModal("create")}
                    >
                        <Plus size={20} />
                        Add Task
                    </button>
                </div>
            </header>

            {/* Success Message */}
            {success && (
                <div className="tp-success" role="status">
                    <CheckCircle2 size={19} />
                    {success}
                </div>
            )}

            {/* Productivity Statistics */}
            {summaryError ? (
                <div className="tp-error">
                    <AlertCircle size={18} />
                    {summaryError}
                </div>

            ) : summaryLoading ? (
                <div className="tp-card tp-empty">
                    <div className="tp-spinner" />
                    Loading productivity statistics...
                </div>

            ) : (
                <TaskStats overview={stats?.overview} />
            )}

            {/* Daily Schedule and Overdue Tasks */}
            <div className="tp-two-columns">

                <StudySchedule
                    date={date}
                    onDateChange={setDate}
                    schedule={schedule}
                    loading={scheduleLoading}
                    error={scheduleError}
                    onComplete={onComplete}
                />

                {summaryLoading ? (
                    <div className="tp-card tp-empty">
                        Loading overdue tasks...
                    </div>

                ) : summaryError ? (
                    <div className="tp-card tp-error">
                        Unable to load overdue tasks.
                    </div>

                ) : (
                    <OverdueTasks
                        tasks={overdueTasks}
                        onEdit={onEdit}
                        onComplete={onComplete}
                    />
                )}

            </div>

            {/* Task Filters */}
            <TaskFilters
                filters={filters}
                onChange={changeFilter}
                onReset={resetFilters}
            />

            {/* Task Table */}
            {listError ? (
                <div className="tp-error">
                    {listError}

                    <button
                        className="tp-btn tp-btn-secondary"
                        onClick={refresh}
                    >
                        Retry
                    </button>
                </div>

            ) : (
                <TaskTable
                    tasks={tasks}
                    loading={loading}
                    page={page}
                    total={total}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onComplete={onComplete}
                />
            )}

            {/* Productivity Analytics */}
            {!summaryLoading && !summaryError && (
                <ProductivityChart stats={stats} />
            )}

            {/* Create and Edit Task Modal */}
            {(modal?.type === "create" ||
                modal?.type === "edit") && (
                <TaskForm
                    key={modal.task?._id ?? "new"}
                    task={modal.task}
                    onSave={handleSave}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

            {/* Complete Task Modal */}
            {modal?.type === "complete" && (
                <CompleteTaskModal
                    task={modal.task}
                    onConfirm={handleComplete}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

            {/* Delete Task Modal */}
            {modal?.type === "delete" && (
                <DeleteConfirmation
                    task={modal.task}
                    onConfirm={handleDelete}
                    onClose={closeModal}
                    saving={saving}
                    error={modalError}
                />
            )}

        </main>
    );
}
