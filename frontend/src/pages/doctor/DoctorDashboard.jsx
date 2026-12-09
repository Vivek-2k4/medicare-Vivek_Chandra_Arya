import { useCallback, useEffect, useState } from "react";
import {
  HeartPulse,
  LayoutDashboard,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  LogOut,
  Search,
  RefreshCw,
  Eye,
  X,
  UserRound,
  Mail,
  Phone,
  Stethoscope,
  GraduationCap,
  IndianRupee,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const colors = {
  primary: "#12364b",
  teal: "#087f91",
  background: "#f1f6fb",
  text: "#17354d",
  muted: "#778797",
  border: "#e5edf3",
};

const statusColors = {
  PENDING: { bg: "#fff7e6", color: "#d97706" },
  CONFIRMED: { bg: "#e8f3ff", color: "#2563eb" },
  COMPLETED: { bg: "#e8f8ef", color: "#15803d" },
  CANCELLED: { bg: "#feecec", color: "#dc2626" },
};

function DoctorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [appointmentLoading, setAppointmentLoading] = useState(true);
  const [error, setError] = useState("");
  const [appointmentError, setAppointmentError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // ==================== LOGOUT ====================

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ==================== FETCH DASHBOARD ====================

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/doctor-dashboard");

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== FETCH APPOINTMENTS ====================

  const fetchAppointments = useCallback(async () => {
    try {
      setAppointmentLoading(true);
      setAppointmentError("");

      const response = await api.get(
        "/doctor-dashboard/appointments",
        {
          params: {
            ...(search.trim() && { search: search.trim() }),
            ...(status && { status }),
          },
        }
      );

      setAppointments(
        response.data.data.appointments || []
      );
    } catch (err) {
      setAppointmentError(
        err.response?.data?.message ||
          "Unable to load appointments."
      );
    } finally {
      setAppointmentLoading(false);
    }
  }, [search, status]);

  // ==================== INITIAL LOAD ====================

  useEffect(() => {
    fetchDashboard();
    fetchAppointments();
  }, [fetchDashboard, fetchAppointments]);

  // ==================== VIEW APPOINTMENT DETAILS ====================

  const openAppointmentDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setSelectedAppointment(null);

      const response = await api.get(
        `/doctor-dashboard/appointments/${id}`
      );

      setSelectedAppointment(
        response.data.data.appointment
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to fetch appointment details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // ==================== UPDATE APPOINTMENT STATUS ====================

  const updateAppointmentStatus = async (id, newStatus) => {
    const action = newStatus.toLowerCase();

    if (
      !window.confirm(
        `Are you sure you want to ${action} this appointment?`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(id);

      await api.patch(
        `/doctor-dashboard/appointments/${id}/status`,
        { status: newStatus }
      );

      await Promise.all([
        fetchAppointments(),
        fetchDashboard(),
      ]);

      if (selectedAppointment?.id === id) {
        const response = await api.get(
          `/doctor-dashboard/appointments/${id}`
        );

        setSelectedAppointment(
          response.data.data.appointment
        );
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update appointment."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==================== HELPERS ====================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (value) => {
    const style = statusColors[value] || statusColors.PENDING;

    return (
      <span
        style={{
          background: style.bg,
          color: style.color,
          padding: "6px 12px",
          borderRadius: "20px",
          fontSize: "12px",
          fontWeight: "700",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </span>
    );
  };

  const doctor = dashboard?.doctor;
  const statistics = dashboard?.statistics;

  // ==================== LOADING ====================

  if (loading) {
    return (
      <div style={styles.centerScreen}>
        <Loader2 className="login-spinner" size={35} color={colors.teal} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  // ==================== ERROR ====================

  if (error && !dashboard) {
    return (
      <div style={styles.centerScreen}>
        <AlertCircle size={35} color="#dc2626" />
        <h2>Something went wrong</h2>
        <p>{error}</p>

        <button style={styles.primaryButton} onClick={fetchDashboard}>
          Try Again
        </button>
      </div>
    );
  }

  // ==================== MAIN DASHBOARD ====================

  return (
    <div style={styles.page}>

      {/* SIDEBAR */}

      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <HeartPulse size={28} color="white" />
          <span>
            Medi<span style={{ color: "#51d6d0" }}>Care</span>
          </span>
        </div>

        <div style={styles.sidebarSection}>
          <p style={styles.sidebarLabel}>DOCTOR PORTAL</p>

          <div style={styles.activeMenu}>
            <LayoutDashboard size={19} />
            Dashboard
          </div>

          <a href="#appointments" style={styles.menuItem}>
            <CalendarDays size={19} />
            My Appointments
          </a>

          <a href="#profile" style={styles.menuItem}>
            <UserRound size={19} />
            My Profile
          </a>
        </div>

        <button style={styles.logoutButton} onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}

      <main style={styles.main}>

        {/* HEADER */}

        <header style={styles.header}>
          <div>
            <h1 style={styles.heading}>Doctor Dashboard</h1>
            <p style={styles.subheading}>
              Welcome back, {doctor?.user?.name || user?.name}!
              Here's your practice overview.
            </p>
          </div>

          <div style={styles.headerProfile}>
            <div style={styles.avatar}>
              <Stethoscope size={23} />
            </div>

            <div>
              <strong>{doctor?.user?.name || user?.name}</strong>
              <p>{doctor?.specialization || "Doctor"}</p>
            </div>
          </div>
        </header>

        {/* STATISTICS */}

        <section style={styles.statsGrid}>

          <StatCard
            title="Total Appointments"
            value={statistics?.totalAppointments ?? 0}
            icon={<CalendarDays size={24} />}
            color="#2563eb"
            bg="#e8f3ff"
          />

          <StatCard
            title="Pending Appointments"
            value={statistics?.pendingAppointments ?? 0}
            icon={<Clock size={24} />}
            color="#d97706"
            bg="#fff7e6"
          />

          <StatCard
            title="Confirmed Appointments"
            value={statistics?.confirmedAppointments ?? 0}
            icon={<Users size={24} />}
            color="#087f91"
            bg="#e8f7f8"
          />

          <StatCard
            title="Completed Appointments"
            value={statistics?.completedAppointments ?? 0}
            icon={<CheckCircle size={24} />}
            color="#15803d"
            bg="#e8f8ef"
          />

        </section>

        {/* DOCTOR PROFILE */}

        <section id="profile" style={styles.profileCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>My Profile</h2>
              <p style={styles.sectionSubtitle}>
                Your professional information
              </p>
            </div>

            <div style={styles.profileIcon}>
              <Stethoscope size={25} />
            </div>
          </div>

          <div style={styles.profileGrid}>

            <ProfileItem
              icon={<UserRound size={18} />}
              label="Full Name"
              value={doctor?.user?.name}
            />

            <ProfileItem
              icon={<Mail size={18} />}
              label="Email Address"
              value={doctor?.user?.email}
            />

            <ProfileItem
              icon={<Phone size={18} />}
              label="Phone Number"
              value={doctor?.user?.phone || "Not provided"}
            />

            <ProfileItem
              icon={<Stethoscope size={18} />}
              label="Specialization"
              value={doctor?.specialization}
            />

            <ProfileItem
              icon={<GraduationCap size={18} />}
              label="Qualification"
              value={doctor?.qualification}
            />

            <ProfileItem
              icon={<Clock size={18} />}
              label="Experience"
              value={`${doctor?.experience ?? 0} years`}
            />

            <ProfileItem
              icon={<IndianRupee size={18} />}
              label="Consultation Fee"
              value={`₹${doctor?.consultationFee ?? 0}`}
            />

          </div>

          {doctor?.bio && (
            <div style={styles.bio}>
              <strong>About Me</strong>
              <p>{doctor.bio}</p>
            </div>
          )}
        </section>

        {/* APPOINTMENTS */}

        <section id="appointments" style={styles.appointmentCard}>

          <div style={styles.appointmentHeader}>
            <div>
              <h2 style={styles.sectionTitle}>My Appointments</h2>
              <p style={styles.sectionSubtitle}>
                Manage your assigned patient appointments
              </p>
            </div>

            <button
              style={styles.refreshButton}
              onClick={() => {
                fetchAppointments();
                fetchDashboard();
              }}
              title="Refresh"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {/* SEARCH AND FILTER */}

          <div style={styles.filters}>

            <div style={styles.searchBox}>
              <Search size={19} color={colors.muted} />

              <input
                type="text"
                placeholder="Search patient or reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={styles.select}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

          </div>

          {/* APPOINTMENT TABLE */}

          {appointmentLoading ? (
            <div style={styles.emptyState}>
              <Loader2 size={28} color={colors.teal} />
              <p>Loading appointments...</p>
            </div>
          ) : appointmentError ? (
            <div style={styles.emptyState}>
              <AlertCircle color="#dc2626" />
              <p>{appointmentError}</p>
              <button
                style={styles.primaryButton}
                onClick={fetchAppointments}
              >
                Retry
              </button>
            </div>
          ) : appointments.length === 0 ? (
            <div style={styles.emptyState}>
              <CalendarDays size={40} color="#a0aec0" />
              <h3>No appointments found</h3>
              <p>Your assigned appointments will appear here.</p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Patient</th>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Time</th>
                    <th style={styles.th}>Reason</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment.id}>

                      <td style={styles.td}>
                        <strong>{appointment.patient?.name}</strong>
                        <p style={styles.smallText}>
                          {appointment.patient?.email}
                        </p>
                      </td>

                      <td style={styles.td}>
                        {formatDate(appointment.appointmentDate)}
                      </td>

                      <td style={styles.td}>
                        {formatTime(appointment.appointmentDate)}
                      </td>

                      <td style={styles.td}>
                        {appointment.reason || "General consultation"}
                      </td>

                      <td style={styles.td}>
                        {getStatusBadge(appointment.status)}
                      </td>

                      <td style={styles.td}>
                        <div style={styles.actionGroup}>

                          <button
                            style={styles.viewButton}
                            onClick={() =>
                              openAppointmentDetails(appointment.id)
                            }
                            title="View details"
                          >
                            <Eye size={17} />
                          </button>

                          {appointment.status === "PENDING" && (
                            <button
                              style={styles.confirmButton}
                              disabled={updatingId === appointment.id}
                              onClick={() =>
                                updateAppointmentStatus(
                                  appointment.id,
                                  "CONFIRMED"
                                )
                              }
                              title="Confirm appointment"
                            >
                              <CheckCircle size={17} />
                            </button>
                          )}

                          {appointment.status === "CONFIRMED" && (
                            <button
                              style={styles.completeButton}
                              disabled={updatingId === appointment.id}
                              onClick={() =>
                                updateAppointmentStatus(
                                  appointment.id,
                                  "COMPLETED"
                                )
                              }
                              title="Mark completed"
                            >
                              <CheckCircle size={17} />
                            </button>
                          )}

                          {(appointment.status === "PENDING" ||
                            appointment.status === "CONFIRMED") && (
                            <button
                              style={styles.cancelButton}
                              disabled={updatingId === appointment.id}
                              onClick={() =>
                                updateAppointmentStatus(
                                  appointment.id,
                                  "CANCELLED"
                                )
                              }
                              title="Cancel appointment"
                            >
                              <XCircle size={17} />
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>

        <footer style={styles.footer}>
          © 2026 MediCare. All rights reserved.
        </footer>

      </main>

      {/* APPOINTMENT DETAILS MODAL */}

      {(detailsLoading || selectedAppointment) && (
        <div
          style={styles.modalOverlay}
          onClick={() => {
            if (!detailsLoading) setSelectedAppointment(null);
          }}
        >
          <div
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >

            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.sectionTitle}>
                  Appointment Details
                </h2>
                <p style={styles.sectionSubtitle}>
                  Patient appointment information
                </p>
              </div>

              <button
                style={styles.closeButton}
                onClick={() => setSelectedAppointment(null)}
                disabled={detailsLoading}
              >
                <X size={21} />
              </button>
            </div>

            {detailsLoading ? (
              <div style={styles.emptyState}>
                <Loader2 size={30} color={colors.teal} />
                <p>Loading details...</p>
              </div>
            ) : (
              <>
                <div style={styles.modalContent}>

                  <h3 style={styles.modalSectionTitle}>
                    Patient Information
                  </h3>

                  <ProfileItem
                    icon={<UserRound size={18} />}
                    label="Patient Name"
                    value={selectedAppointment?.patient?.name}
                  />

                  <ProfileItem
                    icon={<Mail size={18} />}
                    label="Email"
                    value={selectedAppointment?.patient?.email}
                  />

                  <ProfileItem
                    icon={<Phone size={18} />}
                    label="Phone"
                    value={
                      selectedAppointment?.patient?.phone ||
                      "Not provided"
                    }
                  />

                  <hr style={styles.divider} />

                  <h3 style={styles.modalSectionTitle}>
                    Appointment Information
                  </h3>

                  <ProfileItem
                    icon={<CalendarDays size={18} />}
                    label="Date"
                    value={formatDate(
                      selectedAppointment?.appointmentDate
                    )}
                  />

                  <ProfileItem
                    icon={<Clock size={18} />}
                    label="Time"
                    value={formatTime(
                      selectedAppointment?.appointmentDate
                    )}
                  />

                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>Status</span>
                    {getStatusBadge(selectedAppointment?.status)}
                  </div>

                  <div style={styles.bio}>
                    <strong>Reason for Appointment</strong>
                    <p>
                      {selectedAppointment?.reason ||
                        "No reason provided."}
                    </p>
                  </div>

                  {selectedAppointment?.prescription && (
                    <div style={styles.prescriptionBox}>
                      <h3 style={styles.modalSectionTitle}>
                        <FileText size={18} />
                        Prescription
                      </h3>

                      <p>
                        Diagnosis:{" "}
                        {selectedAppointment.prescription.diagnosis ||
                          "Not specified"}
                      </p>

                      {selectedAppointment.prescription.items?.length > 0 && (
                        <ul>
                          {selectedAppointment.prescription.items.map(
                            (item, index) => (
                              <li key={item.id || index}>
                                {item.name || item.medicineName || "Medicine"}
                              </li>
                            )
                          )}
                        </ul>
                      )}
                    </div>
                  )}

                </div>

                <div style={styles.modalFooter}>
                  {selectedAppointment?.status === "PENDING" && (
                    <button
                      style={styles.modalConfirmButton}
                      disabled={updatingId === selectedAppointment.id}
                      onClick={() =>
                        updateAppointmentStatus(
                          selectedAppointment.id,
                          "CONFIRMED"
                        )
                      }
                    >
                      Confirm Appointment
                    </button>
                  )}

                  {selectedAppointment?.status === "CONFIRMED" && (
                    <button
                      style={styles.modalConfirmButton}
                      disabled={updatingId === selectedAppointment.id}
                      onClick={() =>
                        updateAppointmentStatus(
                          selectedAppointment.id,
                          "COMPLETED"
                        )
                      }
                    >
                      Mark Completed
                    </button>
                  )}

                  {(selectedAppointment?.status === "PENDING" ||
                    selectedAppointment?.status === "CONFIRMED") && (
                    <button
                      style={styles.modalCancelButton}
                      disabled={updatingId === selectedAppointment.id}
                      onClick={() =>
                        updateAppointmentStatus(
                          selectedAppointment.id,
                          "CANCELLED"
                        )
                      }
                    >
                      Cancel Appointment
                    </button>
                  )}
                </div>
              </>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

// ==================== STATISTICS CARD ====================

function StatCard({ title, value, icon, color, bg }) {
  return (
    <div style={styles.statCard}>
      <div style={{ ...styles.statIcon, color, background: bg }}>
        {icon}
      </div>

      <div>
        <p style={styles.statTitle}>{title}</p>
        <h2 style={styles.statValue}>{value}</h2>
      </div>
    </div>
  );
}

// ==================== PROFILE ITEM ====================

function ProfileItem({ icon, label, value }) {
  return (
    <div style={styles.profileItem}>
      <div style={styles.profileItemIcon}>{icon}</div>

      <div>
        <p style={styles.detailLabel}>{label}</p>
        <strong style={styles.detailValue}>{value || "N/A"}</strong>
      </div>
    </div>
  );
}

// ==================== STYLES ====================

const styles = {
  page: {
    display: "flex",
    minHeight: "100vh",
    background: colors.background,
    fontFamily: "Arial, sans-serif",
    color: colors.text,
  },

  sidebar: {
    width: "245px",
    minWidth: "245px",
    background: colors.primary,
    color: "white",
    padding: "28px 18px",
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    boxSizing: "border-box",
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    fontSize: "24px",
    fontWeight: "800",
    padding: "0 10px",
    marginBottom: "55px",
  },

  sidebarSection: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  sidebarLabel: {
    color: "#9bb4c3",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
    padding: "0 12px",
    marginBottom: "10px",
  },

  activeMenu: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    padding: "14px 13px",
    background: "#087f91",
    borderRadius: "9px",
    fontWeight: "600",
  },

  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    padding: "14px 13px",
    color: "#d4e1e9",
    textDecoration: "none",
    borderRadius: "9px",
    fontSize: "14px",
  },

  logoutButton: {
    marginTop: "auto",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px",
    background: "#21475d",
    color: "white",
    border: "none",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "14px",
  },

  main: {
    flex: 1,
    padding: "32px",
    minWidth: 0,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "30px",
    flexWrap: "wrap",
  },

  heading: {
    fontSize: "27px",
    margin: "0 0 8px",
    color: colors.text,
  },

  subheading: {
    color: colors.muted,
    margin: 0,
    fontSize: "14px",
  },

  headerProfile: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "white",
    padding: "12px 17px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
  },

  avatar: {
    width: "43px",
    height: "43px",
    borderRadius: "50%",
    background: "#e8f7f8",
    color: colors.teal,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  statCard: {
    background: "white",
    padding: "23px",
    borderRadius: "13px",
    display: "flex",
    alignItems: "center",
    gap: "17px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
  },

  statIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  statTitle: {
    color: colors.muted,
    fontSize: "13px",
    margin: "0 0 8px",
  },

  statValue: {
    fontSize: "26px",
    margin: 0,
    color: colors.text,
  },

  profileCard: {
    background: "white",
    padding: "26px",
    borderRadius: "13px",
    marginBottom: "25px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },

  sectionTitle: {
    fontSize: "20px",
    color: colors.text,
    margin: "0 0 7px",
  },

  sectionSubtitle: {
    fontSize: "13px",
    color: colors.muted,
    margin: 0,
  },

  profileIcon: {
    width: "45px",
    height: "45px",
    borderRadius: "11px",
    background: "#e8f7f8",
    color: colors.teal,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  profileGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "25px",
  },

  profileItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
  },

  profileItemIcon: {
    width: "39px",
    height: "39px",
    background: "#f0f7fa",
    color: colors.teal,
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  detailLabel: {
    fontSize: "12px",
    color: colors.muted,
    margin: "0 0 5px",
  },

  detailValue: {
    fontSize: "14px",
    color: colors.text,
    overflowWrap: "anywhere",
  },

  bio: {
    background: "#f5f9fc",
    padding: "16px",
    borderRadius: "9px",
    marginTop: "23px",
    fontSize: "14px",
    lineHeight: "1.6",
  },

  appointmentCard: {
    background: "white",
    padding: "26px",
    borderRadius: "13px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
  },

  appointmentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "24px",
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 15px",
    border: `1px solid ${colors.border}`,
    background: "white",
    color: colors.teal,
    borderRadius: "8px",
    cursor: "pointer",
  },

  filters: {
    display: "flex",
    gap: "13px",
    marginBottom: "22px",
    flexWrap: "wrap",
  },

  searchBox: {
    flex: 1,
    minWidth: "220px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: `1px solid ${colors.border}`,
    padding: "0 13px",
    borderRadius: "8px",
  },

  searchInput: {
    flex: 1,
    border: "none",
    outline: "none",
    padding: "12px 0",
    fontSize: "14px",
    minWidth: 0,
  },

  select: {
    padding: "11px 13px",
    border: `1px solid ${colors.border}`,
    borderRadius: "8px",
    background: "white",
    color: colors.text,
    cursor: "pointer",
    minWidth: "160px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "850px",
  },

  th: {
    padding: "15px 12px",
    background: "#f5f9fc",
    color: colors.muted,
    fontSize: "12px",
    fontWeight: "700",
    borderBottom: `1px solid ${colors.border}`,
  },

  td: {
    padding: "16px 12px",
    fontSize: "13px",
    borderBottom: `1px solid ${colors.border}`,
    verticalAlign: "middle",
  },

  smallText: {
    fontSize: "11px",
    color: colors.muted,
    margin: "5px 0 0",
  },

  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
  },

  viewButton: {
    padding: "8px",
    border: "none",
    borderRadius: "7px",
    background: "#e8f3ff",
    color: "#2563eb",
    cursor: "pointer",
  },

  confirmButton: {
    padding: "8px",
    border: "none",
    borderRadius: "7px",
    background: "#e8f7f8",
    color: colors.teal,
    cursor: "pointer",
  },

  completeButton: {
    padding: "8px",
    border: "none",
    borderRadius: "7px",
    background: "#e8f8ef",
    color: "#15803d",
    cursor: "pointer",
  },

  cancelButton: {
    padding: "8px",
    border: "none",
    borderRadius: "7px",
    background: "#feecec",
    color: "#dc2626",
    cursor: "pointer",
  },

  emptyState: {
    minHeight: "190px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    color: colors.muted,
    textAlign: "center",
  },

  primaryButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    background: colors.teal,
    color: "white",
    cursor: "pointer",
  },

  footer: {
    textAlign: "center",
    padding: "25px",
    color: colors.muted,
    fontSize: "12px",
  },

  centerScreen: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "15px",
    background: colors.background,
    color: colors.text,
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 35, 50, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    zIndex: 1000,
  },

  modal: {
    background: "white",
    width: "100%",
    maxWidth: "600px",
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: "14px",
    padding: "25px",
    boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px",
  },

  closeButton: {
    background: "#f1f5f9",
    border: "none",
    borderRadius: "8px",
    padding: "8px",
    cursor: "pointer",
  },

  modalContent: {
    display: "flex",
    flexDirection: "column",
    gap: "17px",
  },

  modalSectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "15px",
    margin: "8px 0 0",
    color: colors.primary,
  },

  detailItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  divider: {
    width: "100%",
    border: "none",
    borderTop: `1px solid ${colors.border}`,
  },

  prescriptionBox: {
    background: "#f5f9fc",
    padding: "16px",
    borderRadius: "9px",
    fontSize: "13px",
  },

  modalFooter: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "25px",
  },

  modalConfirmButton: {
    flex: 1,
    padding: "12px",
    background: colors.teal,
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  modalCancelButton: {
    flex: 1,
    padding: "12px",
    background: "#feecec",
    color: "#dc2626",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
};

export default DoctorDashboard;