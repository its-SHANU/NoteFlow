import { useEffect, useState } from "react";
import API from "../api";
import "./Notes.css";

function Notes({ onLogout }) {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [creating, setCreating] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // ── Active sidebar tab ──
  const [activeTab, setActiveTab] = useState("notes"); // "notes" | "tasks"

  // ── Task state ──
  const [taskSubTab, setTaskSubTab] = useState("my"); // "my" | "assigned"
  const [myTasks, setMyTasks] = useState([]);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assigneeEmail: "",
    deadline: "",
    priority: "medium",
  });
  const [creatingTask, setCreatingTask] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [taskSearchQuery, setTaskSearchQuery] = useState("");

  // Get user info from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userInitial = user.name ? user.name.charAt(0).toUpperCase() : "U";

  // ══════════════════════════════════════
  //  NOTES LOGIC (unchanged)
  // ══════════════════════════════════════

  const fetchNotes = async () => {
    try {
      const response = await API.get("/api/notes");
      setNotes(response.data);
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!title || !content) return;
    setCreating(true);

    try {
      const response = await API.post("/api/notes", { title, content });
      setNotes((prev) => [response.data, ...prev]);
      setTitle("");
      setContent("");
      setShowModal(false);
    } catch (error) {
      console.error("Error creating note:", error);
      alert(error.response?.data?.message || "Failed to create note");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await API.delete(`/api/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
      setOpenMenu(null);
    } catch (error) {
      console.error("Error deleting note:", error);
      alert("Failed to delete note");
    }
  };

  // ══════════════════════════════════════
  //  TASKS LOGIC
  // ══════════════════════════════════════

  const fetchMyTasks = async () => {
    try {
      const response = await API.get("/api/tasks/my");
      setMyTasks(response.data);
    } catch (error) {
      console.error("Error fetching my tasks:", error);
    }
  };

  const fetchAssignedTasks = async () => {
    try {
      const response = await API.get("/api/tasks/assigned");
      setAssignedTasks(response.data);
    } catch (error) {
      console.error("Error fetching assigned tasks:", error);
    }
  };

  // Fetch tasks when switching to tasks tab
  useEffect(() => {
    if (activeTab === "tasks") {
      fetchMyTasks();
      fetchAssignedTasks();
    }
  }, [activeTab]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setTaskError("");
    setCreatingTask(true);

    try {
      const response = await API.post("/api/tasks", taskForm);
      setAssignedTasks((prev) => [response.data, ...prev]);
      setTaskForm({
        title: "",
        description: "",
        assigneeEmail: "",
        deadline: "",
        priority: "medium",
      });
      setShowTaskModal(false);
      // Also refresh my tasks in case user assigned to themselves
      fetchMyTasks();
    } catch (error) {
      console.error("Error creating task:", error);
      setTaskError(error.response?.data?.message || "Failed to assign task");
    } finally {
      setCreatingTask(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const response = await API.put(`/api/tasks/${taskId}/status`, {
        status: newStatus,
      });
      setMyTasks((prev) =>
        prev.map((t) => (t._id === taskId ? response.data : t))
      );
    } catch (error) {
      console.error("Error updating task status:", error);
      alert(error.response?.data?.message || "Failed to update task status");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await API.delete(`/api/tasks/${taskId}`);
      setAssignedTasks((prev) => prev.filter((t) => t._id !== taskId));
      setOpenMenu(null);
    } catch (error) {
      console.error("Error deleting task:", error);
      alert(error.response?.data?.message || "Failed to delete task");
    }
  };

  // ══════════════════════════════════════
  //  SHARED HELPERS
  // ══════════════════════════════════════

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (onLogout) onLogout();
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return (
      date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }) +
      " • " +
      date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    );
  };

  const getDeadlineInfo = (deadlineStr) => {
    const now = new Date();
    const deadline = new Date(deadlineStr);
    const diff = deadline - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return { text: `${Math.abs(days)}d overdue`, className: "overdue" };
    if (days === 0) return { text: "Due today", className: "due-soon" };
    if (days === 1) return { text: "Due tomorrow", className: "due-soon" };
    if (days <= 3) return { text: `${days} days left`, className: "due-soon" };
    return { text: `${days} days left`, className: "on-track" };
  };

  const getNextStatus = (current) => {
    if (current === "pending") return "in-progress";
    if (current === "in-progress") return "completed";
    return "pending";
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMyTasks = myTasks.filter(
    (task) =>
      task.title.toLowerCase().includes(taskSearchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(taskSearchQuery.toLowerCase())
  );

  const filteredAssignedTasks = assignedTasks.filter(
    (task) =>
      task.title.toLowerCase().includes(taskSearchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(taskSearchQuery.toLowerCase())
  );

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClick = () => {
      setOpenMenu(null);
      setShowProfileDropdown(false);
    };
    if (openMenu || showProfileDropdown)
      document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [openMenu, showProfileDropdown]);

  // ══════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════

  return (
    <div className="dashboard">
      {/* ══ Sidebar ══ */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span className="sidebar-logo-text">NoteFlow</span>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`sidebar-link ${activeTab === "notes" ? "active" : ""}`}
            onClick={() => setActiveTab("notes")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            My Notes
          </button>

          <button
            className={`sidebar-link ${activeTab === "tasks" ? "active" : ""}`}
            onClick={() => setActiveTab("tasks")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
            Tasks
          </button>

          <button
            className="sidebar-link"
            onClick={() => {
              if (activeTab === "notes") setShowModal(true);
              else setShowTaskModal(true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
            {activeTab === "notes" ? "New Note" : "Assign Task"}
          </button>

          <button className="sidebar-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
            Trash
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link logout" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* ══ Main Content ══ */}
      <div className="main-content">
        {/* ── Top bar ── */}
        <header className="topbar">
          <button className="topbar-bell">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>

          <div className="profile-dropdown-wrapper">
            <button
              className="topbar-user"
              onClick={(e) => {
                e.stopPropagation();
                setShowProfileDropdown(!showProfileDropdown);
              }}
            >
              <div className="user-avatar">{userInitial}</div>
              <span className="user-name">{user.name || "User"}</span>
              <svg className={`user-chevron ${showProfileDropdown ? "open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {showProfileDropdown && (
              <div className="profile-dropdown">
                <button
                  className="profile-dropdown-item"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowProfileDropdown(false);
                    setShowProfileModal(true);
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  About Profile
                </button>
                <button
                  className="profile-dropdown-item logout-item"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowProfileDropdown(false);
                    handleLogout();
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ── Page body ── */}
        <div className="page-body">
          {/* ═══════ NOTES VIEW ═══════ */}
          {activeTab === "notes" && (
            <>
              <div className="page-header">
                <div>
                  <h1 className="page-title">My Notes</h1>
                  <p className="page-subtitle">All your notes are here</p>
                </div>
                <button className="new-note-btn" onClick={() => setShowModal(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  New Note
                </button>
              </div>

              <div className="search-bar">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  id="search-notes"
                  type="text"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {filteredNotes.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </div>
                  <h3 className="empty-title">No notes yet</h3>
                  <p className="empty-text">
                    Create your first note by clicking the &quot;New Note&quot; button.
                  </p>
                </div>
              ) : (
                <div className="notes-list">
                  {filteredNotes.map((note) => (
                    <div className="note-card" key={note._id}>
                      <div className="note-info">
                        <h3 className="note-title">{note.title}</h3>
                        <p className="note-preview">{note.content}</p>
                        <p className="note-date">{formatDate(note.createdAt)}</p>
                      </div>

                      <div className="note-dropdown">
                        <button
                          className="note-menu-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenu(openMenu === note._id ? null : note._id);
                          }}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="1.5" />
                            <circle cx="12" cy="12" r="1.5" />
                            <circle cx="12" cy="19" r="1.5" />
                          </svg>
                        </button>

                        {openMenu === note._id && (
                          <div className="dropdown-menu">
                            <button
                              className="dropdown-item delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteNote(note._id);
                              }}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                              </svg>
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ═══════ TASKS VIEW ═══════ */}
          {activeTab === "tasks" && (
            <>
              <div className="page-header">
                <div>
                  <h1 className="page-title">Task Board</h1>
                  <p className="page-subtitle">
                    Manage tasks assigned to you and by you
                  </p>
                </div>
                <button
                  className="new-note-btn"
                  onClick={() => setShowTaskModal(true)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Assign Task
                </button>
              </div>

              {/* Task Sub-tabs */}
              <div className="task-tabs">
                <button
                  className={`task-tab ${taskSubTab === "my" ? "active" : ""}`}
                  onClick={() => setTaskSubTab("my")}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                    <circle cx="8.5" cy="7" r="4" />
                    <line x1="20" y1="8" x2="20" y2="14" />
                    <line x1="23" y1="11" x2="17" y2="11" />
                  </svg>
                  Assigned to Me
                  {myTasks.length > 0 && (
                    <span className="task-tab-count">{myTasks.length}</span>
                  )}
                </button>
                <button
                  className={`task-tab ${taskSubTab === "assigned" ? "active" : ""}`}
                  onClick={() => setTaskSubTab("assigned")}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 00-3-3.87" />
                    <path d="M16 3.13a4 4 0 010 7.75" />
                  </svg>
                  Assigned by Me
                  {assignedTasks.length > 0 && (
                    <span className="task-tab-count">{assignedTasks.length}</span>
                  )}
                </button>
              </div>

              {/* Task Search */}
              <div className="search-bar">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  id="search-tasks"
                  type="text"
                  placeholder="Search tasks..."
                  value={taskSearchQuery}
                  onChange={(e) => setTaskSearchQuery(e.target.value)}
                />
              </div>

              {/* ── Assigned to Me ── */}
              {taskSubTab === "my" && (
                <>
                  {filteredMyTasks.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9 11l3 3L22 4" />
                          <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                        </svg>
                      </div>
                      <h3 className="empty-title">No tasks assigned to you</h3>
                      <p className="empty-text">
                        When someone assigns you a task, it will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="task-list">
                      {filteredMyTasks.map((task) => {
                        const deadlineInfo = getDeadlineInfo(task.deadline);
                        return (
                          <div className={`task-card priority-${task.priority}`} key={task._id}>
                            <div className="task-priority-strip" />
                            <div className="task-card-body">
                              <div className="task-card-top">
                                <div className="task-meta-row">
                                  <span className={`priority-badge ${task.priority}`}>
                                    {task.priority}
                                  </span>
                                  <span className={`deadline-badge ${deadlineInfo.className}`}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    {deadlineInfo.text}
                                  </span>
                                </div>
                                <button
                                  className={`status-pill ${task.status}`}
                                  onClick={() =>
                                    handleUpdateTaskStatus(
                                      task._id,
                                      getNextStatus(task.status)
                                    )
                                  }
                                  title={`Click to mark as "${getNextStatus(task.status)}"`}
                                >
                                  <span className="status-dot" />
                                  {task.status}
                                </button>
                              </div>

                              <h3 className="task-title">{task.title}</h3>
                              <p className="task-description">{task.description}</p>

                              <div className="task-card-footer">
                                <div className="task-assigner">
                                  <div className="task-avatar">
                                    {task.assignedBy?.name?.charAt(0)?.toUpperCase() || "?"}
                                  </div>
                                  <div className="task-assigner-info">
                                    <span className="task-assigner-label">Assigned by</span>
                                    <span className="task-assigner-name">
                                      {task.assignedBy?.name || "Unknown"}
                                    </span>
                                  </div>
                                </div>
                                <div className="task-deadline-full">
                                  {new Date(task.deadline).toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* ── Assigned by Me ── */}
              {taskSubTab === "assigned" && (
                <>
                  {filteredAssignedTasks.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 00-3-3.87" />
                          <path d="M16 3.13a4 4 0 010 7.75" />
                        </svg>
                      </div>
                      <h3 className="empty-title">No tasks assigned yet</h3>
                      <p className="empty-text">
                        Assign tasks to your team by clicking &quot;Assign Task&quot;.
                      </p>
                    </div>
                  ) : (
                    <div className="task-list">
                      {filteredAssignedTasks.map((task) => {
                        const deadlineInfo = getDeadlineInfo(task.deadline);
                        return (
                          <div className={`task-card priority-${task.priority}`} key={task._id}>
                            <div className="task-priority-strip" />
                            <div className="task-card-body">
                              <div className="task-card-top">
                                <div className="task-meta-row">
                                  <span className={`priority-badge ${task.priority}`}>
                                    {task.priority}
                                  </span>
                                  <span className={`deadline-badge ${deadlineInfo.className}`}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    {deadlineInfo.text}
                                  </span>
                                </div>
                                <span className={`status-pill ${task.status} no-click`}>
                                  <span className="status-dot" />
                                  {task.status}
                                </span>
                              </div>

                              <h3 className="task-title">{task.title}</h3>
                              <p className="task-description">{task.description}</p>

                              <div className="task-card-footer">
                                <div className="task-assigner">
                                  <div className="task-avatar">
                                    {task.assignedTo?.name?.charAt(0)?.toUpperCase() || "?"}
                                  </div>
                                  <div className="task-assigner-info">
                                    <span className="task-assigner-label">Assigned to</span>
                                    <span className="task-assigner-name">
                                      {task.assignedTo?.name || "Unknown"}
                                    </span>
                                  </div>
                                </div>
                                <div className="task-card-actions">
                                  <span className="task-deadline-full">
                                    {new Date(task.deadline).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                  <button
                                    className="task-delete-btn"
                                    onClick={() => handleDeleteTask(task._id)}
                                    title="Delete task"
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* ══ New Note Modal ══ */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Note</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form className="modal-form" onSubmit={handleCreateNote}>
              <input
                id="note-title"
                className="modal-input"
                type="text"
                placeholder="Note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
              <textarea
                id="note-content"
                className="modal-input modal-textarea"
                placeholder="Write your note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
              <button
                id="create-note-submit"
                type="submit"
                className="modal-submit"
                disabled={creating || !title || !content}
              >
                {creating ? "Creating..." : "Create Note"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══ Assign Task Modal ══ */}
      {showTaskModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowTaskModal(false);
            setTaskError("");
          }}
        >
          <div className="modal task-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Assign New Task</h2>
              <button
                className="modal-close"
                onClick={() => {
                  setShowTaskModal(false);
                  setTaskError("");
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {taskError && <div className="task-error">{taskError}</div>}

            <form className="modal-form" onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-assignee">
                  Assignee Email
                </label>
                <input
                  id="task-assignee"
                  className="modal-input"
                  type="email"
                  placeholder="colleague@example.com"
                  value={taskForm.assigneeEmail}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, assigneeEmail: e.target.value })
                  }
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-title">
                  Task Title
                </label>
                <input
                  id="task-title"
                  className="modal-input"
                  type="text"
                  placeholder="Design homepage mockup"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-description">
                  Description
                </label>
                <textarea
                  id="task-description"
                  className="modal-input modal-textarea"
                  placeholder="Describe what needs to be done..."
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group form-half">
                  <label className="form-label" htmlFor="task-deadline">
                    Deadline
                  </label>
                  <input
                    id="task-deadline"
                    className="modal-input"
                    type="date"
                    value={taskForm.deadline}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, deadline: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group form-half">
                  <label className="form-label" htmlFor="task-priority">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    className="modal-input modal-select"
                    value={taskForm.priority}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, priority: e.target.value })
                    }
                  >
                    <option value="low">🟢 Low</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="high">🟠 High</option>
                    <option value="urgent">🔴 Urgent</option>
                  </select>
                </div>
              </div>

              <button
                id="create-task-submit"
                type="submit"
                className="modal-submit"
                disabled={
                  creatingTask ||
                  !taskForm.title ||
                  !taskForm.description ||
                  !taskForm.assigneeEmail ||
                  !taskForm.deadline
                }
              >
                {creatingTask ? "Assigning..." : "Assign Task"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══ Profile Modal ══ */}
      {showProfileModal && (
        <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="modal profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">About Profile</h2>
              <button className="modal-close" onClick={() => setShowProfileModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="profile-content">
              <div className="profile-avatar-large">
                {userInitial}
              </div>

              <div className="profile-details">
                <div className="profile-field">
                  <span className="profile-label">Full Name</span>
                  <span className="profile-value">{user.name || "—"}</span>
                </div>
                <div className="profile-field">
                  <span className="profile-label">Email</span>
                  <span className="profile-value">{user.email || "—"}</span>
                </div>
                <div className="profile-field">
                  <span className="profile-label">User ID</span>
                  <span className="profile-value profile-id">{user._id || "—"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notes;