import { useEffect, useState } from "react";
import {
  HeartPulse,
  LayoutDashboard,
  Stethoscope,
  CalendarDays,
  FileText,
  UserRound,
  LogOut,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  X,
  IndianRupee,
  Loader2,
  RefreshCw,
  ShoppingCart,
  Package,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");

  const [dashboard, setDashboard] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  // Medicine catalogue and orders
const [medicines, setMedicines] = useState([]);
const [orders, setOrders] = useState([]);
const [medicineSearch, setMedicineSearch] = useState("");
const [cart, setCart] = useState([]);
const [shippingAddress, setShippingAddress] = useState("");

const [medicinesLoading, setMedicinesLoading] = useState(false);
const [orderLoading, setOrderLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [doctorSearch, setDoctorSearch] = useState("");
  const [appointmentFilter, setAppointmentFilter] = useState("ALL");

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [bookingData, setBookingData] = useState({
    appointmentDate: "",
    reason: "",
  });

  const [bookingLoading, setBookingLoading] = useState(false);

  const [cancelLoading, setCancelLoading] = useState(null);

  const showMessage = (message, type = "success") => {
    if (type === "success") {
      setSuccess(message);
      setError("");
    } else {
      setError(message);
      setSuccess("");
    }

    setTimeout(() => {
      setSuccess("");
      setError("");
    }, 3500);
  };

  // ==================== LOAD DASHBOARD ====================

  const loadDashboard = async () => {
    try {
      const response = await api.get("/patient-dashboard");
      setDashboard(response.data.data);
    } catch (err) {
      throw new Error(
        err.response?.data?.message || "Unable to load dashboard."
      );
    }
  };

  // ==================== LOAD DOCTORS ====================

  const loadDoctors = async () => {
    const response = await api.get("/doctors");
    setDoctors(response.data.data?.doctors || []);
  };

  // ==================== LOAD APPOINTMENTS ====================

  const loadAppointments = async () => {
    const response = await api.get("/patient-dashboard/appointments");
    setAppointments(response.data.data?.appointments || []);
  };

  // ==================== LOAD PRESCRIPTIONS ====================

  const loadPrescriptions = async () => {
    const response = await api.get("/patient-dashboard/prescriptions");
    setPrescriptions(response.data.data?.prescriptions || []);
  };

  // ==================== LOAD MEDICINES ====================

const loadMedicines = async () => {
  setMedicinesLoading(true);

  try {
    const response = await api.get("/patient-dashboard/medicines", {
      params: medicineSearch.trim()
        ? { search: medicineSearch.trim() }
        : {},
    });

    setMedicines(response.data.data?.medicines || []);
  } catch (err) {
    showMessage(
      err.response?.data?.message || "Unable to load medicines.",
      "error"
    );
  } finally {
    setMedicinesLoading(false);
  }
};

// ==================== LOAD ORDERS ====================

const loadOrders = async () => {
  try {
    const response = await api.get("/patient-dashboard/orders");
    setOrders(response.data.data?.orders || []);
  } catch (err) {
    showMessage(
      err.response?.data?.message || "Unable to load orders.",
      "error"
    );
  }
};

  // ==================== LOAD ALL DATA ====================

  const loadAllData = async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        loadDashboard(),
        loadDoctors(),
        loadAppointments(),
        loadPrescriptions(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while loading your dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (activeTab === "medicines") {
        loadMedicines();
    }

    if (activeTab === "orders") {
        loadOrders();
    }
   }, [activeTab]);

  // ==================== LOGOUT ====================

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ==================== BOOK APPOINTMENT ====================

  const openBookingModal = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingData({
      appointmentDate: "",
      reason: "",
    });
    setShowBookingModal(true);
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!selectedDoctor) return;

    if (!bookingData.appointmentDate || !bookingData.reason.trim()) {
      showMessage("Please fill in all appointment details.", "error");
      return;
    }

    const selectedDate = new Date(bookingData.appointmentDate);

    if (selectedDate <= new Date()) {
      showMessage("Please select a future appointment date and time.", "error");
      return;
    }

    setBookingLoading(true);

    try {
      await api.post("/patient-dashboard/appointments", {
        doctorId: selectedDoctor.id,
        appointmentDate: selectedDate.toISOString(),
        reason: bookingData.reason.trim(),
      });

      setShowBookingModal(false);
      setSelectedDoctor(null);

      showMessage("Appointment booked successfully!");

      await Promise.all([
        loadDashboard(),
        loadAppointments(),
      ]);

      setActiveTab("appointments");
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Unable to book appointment.",
        "error"
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // ==================== CANCEL APPOINTMENT ====================

  const handleCancelAppointment = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    setCancelLoading(appointmentId);

    try {
      await api.patch(
        `/patient-dashboard/appointments/${appointmentId}/cancel`
      );

      showMessage("Appointment cancelled successfully.");

      await Promise.all([
        loadDashboard(),
        loadAppointments(),
      ]);
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Unable to cancel appointment.",
        "error"
      );
    } finally {
      setCancelLoading(null);
    }
  };

  // ==================== MEDICINE CART ====================

const addToCart = (medicine) => {
  if (medicine.stock <= 0) {
    showMessage("This medicine is out of stock.", "error");
    return;
  }

  setCart((currentCart) => {
    const existing = currentCart.find(
      (item) => item.id === medicine.id
    );

    if (existing) {
      if (existing.quantity >= medicine.stock) {
        showMessage("Maximum available stock reached.", "error");
        return currentCart;
      }

      return currentCart.map((item) =>
        item.id === medicine.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...currentCart, { ...medicine, quantity: 1 }];
  });

  showMessage(`${medicine.name} added to cart.`);
};

const updateCartQuantity = (medicineId, quantity) => {
  const medicine = medicines.find((item) => item.id === medicineId);

  if (!medicine) return;

  if (quantity <= 0) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== medicineId)
    );
    return;
  }

  if (quantity > medicine.stock) {
    showMessage("Requested quantity exceeds available stock.", "error");
    return;
  }

  setCart((currentCart) =>
    currentCart.map((item) =>
      item.id === medicineId ? { ...item, quantity } : item
    )
  );
};

const cartTotal = cart.reduce(
  (total, item) => total + Number(item.price) * item.quantity,
  0
);

// ==================== PLACE ORDER ====================

const handlePlaceOrder = async () => {
  if (cart.length === 0) {
    showMessage("Your cart is empty.", "error");
    return;
  }

  if (!shippingAddress.trim()) {
    showMessage("Please enter your shipping address.", "error");
    return;
  }

  setOrderLoading(true);

  try {
    await api.post("/patient-dashboard/orders", {
      items: cart.map((item) => ({
        medicineId: item.id,
        quantity: item.quantity,
      })),
      shippingAddress: shippingAddress.trim(),
    });

    setCart([]);
    setShippingAddress("");

    showMessage("Your medicine order has been placed successfully!");

    await Promise.all([loadMedicines(), loadOrders(), loadDashboard()]);

    setActiveTab("orders");
  } catch (err) {
    showMessage(
      err.response?.data?.message || "Unable to place your order.",
      "error"
    );
  } finally {
    setOrderLoading(false);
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

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status) => {
    const styles = {
      PENDING: {
        background: "#fff7ed",
        color: "#c2410c",
      },
      CONFIRMED: {
        background: "#eff6ff",
        color: "#1d4ed8",
      },
      COMPLETED: {
        background: "#ecfdf5",
        color: "#047857",
      },
      CANCELLED: {
        background: "#fef2f2",
        color: "#dc2626",
      },
    };

    return styles[status] || {
      background: "#f1f5f9",
      color: "#475569",
    };
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const search = doctorSearch.toLowerCase();

    return (
      doctor.user?.name?.toLowerCase().includes(search) ||
      doctor.specialization?.toLowerCase().includes(search) ||
      doctor.qualification?.toLowerCase().includes(search)
    );
  });

  const filteredAppointments = appointments.filter((appointment) => {
    if (appointmentFilter === "ALL") return true;
    return appointment.status === appointmentFilter;
  });

  const statistics = dashboard?.statistics || {};
  const patient = dashboard?.patient || {};

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "doctors", label: "Find Doctors", icon: Stethoscope },
    { id: "appointments", label: "My Appointments", icon: CalendarDays },
    { id: "prescriptions", label: "Prescriptions", icon: FileText },
    { id: "profile", label: "My Profile", icon: UserRound },
    { id: "medicines", label: "Order Medicines", icon: ShoppingCart },
    { id: "orders", label: "My Orders", icon: Package },
  ];

  // ==================== LOADING SCREEN ====================

  if (loading) {
    return (
      <div style={styles.loadingScreen}>
        <Loader2 size={42} className="animate-spin" color="#087f91" />
        <h3>Loading your dashboard...</h3>
      </div>
    );
  }

  // ==================== MAIN DASHBOARD ====================

  return (
    <div style={styles.layout}>

      {/* SIDEBAR */}

      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <HeartPulse size={29} color="#5eead4" />
          <span>MediCare</span>
        </div>

        <div style={styles.sidebarLabel}>PATIENT MENU</div>

        <nav style={styles.navigation}>
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  ...styles.navItem,
                  ...(activeTab === item.id ? styles.activeNavItem : {}),
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={styles.sidebarBottom}>
          <div style={styles.sidebarUser}>
            <div style={styles.avatar}>
              {user?.name?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={styles.sidebarUserName}>
                {user?.name || "Patient"}
              </div>
              <div style={styles.sidebarUserRole}>Patient Account</div>
            </div>
          </div>

          <button onClick={handleLogout} style={styles.logoutButton}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main style={styles.main}>

        {/* TOP BAR */}

        <header style={styles.topbar}>
          <div>
            <h1 style={styles.pageTitle}>
              {navItems.find((item) => item.id === activeTab)?.label}
            </h1>

            <p style={styles.pageSubtitle}>
              Welcome back, {user?.name || "Patient"}!
            </p>
          </div>

          <button
            onClick={loadAllData}
            style={styles.refreshButton}
            title="Refresh dashboard"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {/* ALERT MESSAGES */}

        {success && (
          <div style={styles.successAlert}>
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        {error && (
          <div style={styles.errorAlert}>
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* ==================== OVERVIEW ==================== */}

        {activeTab === "overview" && (
          <>
            <section style={styles.welcomeCard}>
              <div>
                <div style={styles.welcomeTag}>PATIENT DASHBOARD</div>

                <h2 style={styles.welcomeTitle}>
                  Hello, {user?.name?.split(" ")[0] || "there"}!
                </h2>

                <p style={styles.welcomeText}>
                  Manage your appointments, discover doctors, and keep track
                  of your healthcare journey.
                </p>

                <button
                  onClick={() => setActiveTab("doctors")}
                  style={styles.primaryButton}
                >
                  <Plus size={18} />
                  Book an Appointment
                </button>
              </div>

              <div style={styles.welcomeIcon}>
                <HeartPulse size={76} />
              </div>
            </section>

            <section style={styles.statsGrid}>
              {[
                {
                  label: "Total Appointments",
                  value: statistics.totalAppointments || 0,
                  icon: CalendarDays,
                  color: "#087f91",
                  background: "#e0f7fa",
                },
                {
                  label: "Pending",
                  value: statistics.pendingAppointments || 0,
                  icon: Clock,
                  color: "#d97706",
                  background: "#fff7ed",
                },
                {
                  label: "Confirmed",
                  value: statistics.confirmedAppointments || 0,
                  icon: CheckCircle2,
                  color: "#2563eb",
                  background: "#eff6ff",
                },
                {
                  label: "Completed",
                  value: statistics.completedAppointments || 0,
                  icon: CheckCircle2,
                  color: "#059669",
                  background: "#ecfdf5",
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div key={stat.label} style={styles.statCard}>
                    <div
                      style={{
                        ...styles.statIcon,
                        color: stat.color,
                        background: stat.background,
                      }}
                    >
                      <Icon size={23} />
                    </div>

                    <div style={styles.statValue}>{stat.value}</div>
                    <div style={styles.statLabel}>{stat.label}</div>
                  </div>
                );
              })}
            </section>

            <section style={styles.statsGrid}>
              <div style={styles.smallStatCard}>
                <div style={styles.smallStatLabel}>Cancelled Appointments</div>
                <div style={styles.smallStatValue}>
                  {statistics.cancelledAppointments || 0}
                </div>
              </div>

              <div style={styles.smallStatCard}>
                <div style={styles.smallStatLabel}>Total Orders</div>
                <div style={styles.smallStatValue}>
                  {statistics.totalOrders || 0}
                </div>
              </div>

              <div style={styles.smallStatCard}>
                <div style={styles.smallStatLabel}>Lab Bookings</div>
                <div style={styles.smallStatValue}>
                  {statistics.totalLabBookings || 0}
                </div>
              </div>
            </section>

            <section style={styles.sectionCard}>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Recent Appointments</h2>
                  <p style={styles.sectionSubtitle}>
                    Your latest appointment activity
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab("appointments")}
                  style={styles.textButton}
                >
                  View All →
                </button>
              </div>

              {appointments.length === 0 ? (
                <div style={styles.emptyState}>
                  <CalendarDays size={38} />
                  <h3>No appointments yet</h3>
                  <p>Book your first appointment with a doctor.</p>
                </div>
              ) : (
                appointments.slice(0, 5).map((appointment) => (
                  <div key={appointment.id} style={styles.appointmentRow}>
                    <div style={styles.appointmentIcon}>
                      <Stethoscope size={21} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={styles.appointmentName}>
                        {appointment.doctor?.user?.name || "Doctor"}
                      </div>

                      <div style={styles.mutedText}>
                        {appointment.doctor?.specialization || "Specialist"}
                      </div>
                    </div>

                    <div style={styles.appointmentDate}>
                      {formatDateTime(appointment.appointmentDate)}
                    </div>

                    <span
                      style={{
                        ...styles.statusBadge,
                        ...getStatusStyle(appointment.status),
                      }}
                    >
                      {appointment.status}
                    </span>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {/* ==================== FIND DOCTORS ==================== */}

        {activeTab === "doctors" && (
          <section>
            <div style={styles.sectionCard}>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Find the Right Doctor</h2>
                  <p style={styles.sectionSubtitle}>
                    Browse available doctors and book an appointment.
                  </p>
                </div>

                <span style={styles.countBadge}>
                  {filteredDoctors.length} Doctors
                </span>
              </div>

              <div style={styles.searchBox}>
                <Search size={19} color="#64748b" />

                <input
                  type="text"
                  placeholder="Search by doctor name, specialization..."
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  style={styles.searchInput}
                />
              </div>

              {filteredDoctors.length === 0 ? (
                <div style={styles.emptyState}>
                  <Stethoscope size={40} />
                  <h3>No doctors found</h3>
                  <p>Try searching with another name or specialization.</p>
                </div>
              ) : (
                <div style={styles.doctorGrid}>
                  {filteredDoctors.map((doctor) => (
                    <div key={doctor.id} style={styles.doctorCard}>
                      <div style={styles.doctorCardTop}>
                        <div style={styles.doctorAvatar}>
                          <Stethoscope size={27} />
                        </div>

                        <span style={styles.availableBadge}>
                          <span style={styles.availableDot}></span>
                          Available
                        </span>
                      </div>

                      <h3 style={styles.doctorName}>
                        {doctor.user?.name}
                      </h3>

                      <div style={styles.doctorSpecialization}>
                        {doctor.specialization}
                      </div>

                      <div style={styles.doctorDetails}>
                        <div>
                          <span>Qualification</span>
                          <strong>{doctor.qualification || "N/A"}</strong>
                        </div>

                        <div>
                          <span>Experience</span>
                          <strong>
                            {doctor.experience ?? 0} years
                          </strong>
                        </div>

                        <div>
                          <span>Consultation Fee</span>
                          <strong>
                            ₹{doctor.consultationFee ?? "N/A"}
                          </strong>
                        </div>
                      </div>

                      {doctor.bio && (
                        <p style={styles.doctorBio}>
                          {doctor.bio}
                        </p>
                      )}

                      <button
                        onClick={() => openBookingModal(doctor)}
                        style={styles.bookButton}
                      >
                        <CalendarDays size={17} />
                        Book Appointment
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================== APPOINTMENTS ==================== */}

        {activeTab === "appointments" && (
          <section style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>My Appointments</h2>
                <p style={styles.sectionSubtitle}>
                  Track and manage your appointments.
                </p>
              </div>

              <button
                onClick={() => setActiveTab("doctors")}
                style={styles.primaryButton}
              >
                <Plus size={17} />
                Book Appointment
              </button>
            </div>

            <div style={styles.filterRow}>
              <span style={styles.filterLabel}>Filter:</span>

              {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => setAppointmentFilter(status)}
                    style={{
                      ...styles.filterButton,
                      ...(appointmentFilter === status
                        ? styles.activeFilterButton
                        : {}),
                    }}
                  >
                    {status}
                  </button>
                )
              )}
            </div>

            {filteredAppointments.length === 0 ? (
              <div style={styles.emptyState}>
                <CalendarDays size={40} />
                <h3>No appointments found</h3>
                <p>Your appointments will appear here.</p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Doctor</th>
                      <th style={styles.th}>Specialization</th>
                      <th style={styles.th}>Date & Time</th>
                      <th style={styles.th}>Reason</th>
                      <th style={styles.th}>Status</th>
                      <th style={styles.th}>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAppointments.map((appointment) => (
                      <tr key={appointment.id}>
                        <td style={styles.td}>
                          <strong>
                            {appointment.doctor?.user?.name || "Doctor"}
                          </strong>
                        </td>

                        <td style={styles.td}>
                          {appointment.doctor?.specialization || "N/A"}
                        </td>

                        <td style={styles.td}>
                          {formatDateTime(appointment.appointmentDate)}
                        </td>

                        <td style={styles.td}>
                          {appointment.reason || "N/A"}
                        </td>

                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.statusBadge,
                              ...getStatusStyle(appointment.status),
                            }}
                          >
                            {appointment.status}
                          </span>
                        </td>

                        <td style={styles.td}>
                          {["PENDING", "CONFIRMED"].includes(
                            appointment.status
                          ) ? (
                            <button
                              onClick={() =>
                                handleCancelAppointment(appointment.id)
                              }
                              disabled={cancelLoading === appointment.id}
                              style={styles.cancelButton}
                            >
                              {cancelLoading === appointment.id ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <XCircle size={15} />
                              )}
                              Cancel
                            </button>
                          ) : (
                            <span style={styles.mutedText}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ==================== PRESCRIPTIONS ==================== */}

        {activeTab === "prescriptions" && (
          <section style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>My Prescriptions</h2>
                <p style={styles.sectionSubtitle}>
                  View prescriptions issued by your doctors.
                </p>
              </div>

              <span style={styles.countBadge}>
                {prescriptions.length} Prescriptions
              </span>
            </div>

            {prescriptions.length === 0 ? (
              <div style={styles.emptyState}>
                <FileText size={40} />
                <h3>No prescriptions available</h3>
                <p>Your prescriptions will appear here after consultations.</p>
              </div>
            ) : (
              <div style={styles.prescriptionGrid}>
                {prescriptions.map((prescription) => (
                  <div key={prescription.id} style={styles.prescriptionCard}>
                    <div style={styles.prescriptionHeader}>
                      <div style={styles.prescriptionIcon}>
                        <FileText size={23} />
                      </div>

                      <div>
                        <h3 style={styles.prescriptionDoctor}>
                          {prescription.doctor?.user?.name || "Doctor"}
                        </h3>

                        <p style={styles.mutedText}>
                          {formatDate(
                            prescription.createdAt ||
                              prescription.appointment?.appointmentDate
                          )}
                        </p>
                      </div>
                    </div>

                    <div style={styles.diagnosisBox}>
                      <strong>Diagnosis</strong>
                      <p>
                        {prescription.diagnosis || "No diagnosis provided."}
                      </p>
                    </div>

                    <h4 style={styles.medicineHeading}>Prescribed Medicines</h4>

                    {prescription.items?.length > 0 ? (
                      prescription.items.map((item, index) => (
                        <div
                          key={item.id || index}
                          style={styles.medicineRow}
                        >
                          <div>
                            <strong>
                              {item.medicine?.name ||
                                item.name ||
                                "Medicine"}
                            </strong>

                            <p style={styles.mutedText}>
                              {item.dosage || "Dosage not specified"}
                            </p>
                          </div>

                          <span style={styles.medicineQuantity}>
                            {item.quantity
                              ? `Qty: ${item.quantity}`
                              : ""}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p style={styles.mutedText}>
                        No medicine details available.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

                {/* ==================== ORDER MEDICINES ==================== */}

        {activeTab === "medicines" && (
          <section style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Order Medicines</h2>
                <p style={styles.sectionSubtitle}>
                  Browse available medicines and place your order.
                </p>
              </div>
            </div>

            {/* Search */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
              <input
                type="text"
                placeholder="Search medicines by name or manufacturer..."
                value={medicineSearch}
                onChange={(e) => setMedicineSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") loadMedicines();
                }}
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                }}
              />

              <button
                onClick={loadMedicines}
                disabled={medicinesLoading}
                style={styles.primaryButton}
              >
                <Search size={16} />
                Search
              </button>
            </div>

            {medicinesLoading ? (
              <div style={styles.emptyState}>
                <Loader2 className="animate-spin" size={30} />
                <p>Loading medicines...</p>
              </div>
            ) : medicines.length === 0 ? (
              <div style={styles.emptyState}>
                <Package size={40} />
                <h3>No medicines available</h3>
                <p>Try searching for another medicine.</p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "18px",
                }}
              >
                {medicines.map((medicine) => (
                  <div
                    key={medicine.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "18px",
                    }}
                  >
                    <h3 style={{ margin: "0 0 8px" }}>
                      {medicine.name}
                    </h3>

                    <p style={styles.mutedText}>
                      {medicine.manufacturer || "Manufacturer unavailable"}
                    </p>

                    <p style={styles.mutedText}>
                      Category: {medicine.category || "General"}
                    </p>

                    <h3 style={{ margin: "12px 0" }}>
                      ₹{Number(medicine.price).toLocaleString("en-IN")}
                    </h3>

                    <p style={styles.mutedText}>
                      {medicine.stock > 0
                        ? `${medicine.stock} units available`
                        : "Out of stock"}
                    </p>

                    <button
                      onClick={() => addToCart(medicine)}
                      disabled={medicine.stock <= 0}
                      style={{
                        ...styles.primaryButton,
                        width: "100%",
                        opacity: medicine.stock <= 0 ? 0.5 : 1,
                        cursor: medicine.stock <= 0 ? "not-allowed" : "pointer",
                      }}
                    >
                      <ShoppingCart size={16} />
                      Add to Cart
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Shopping Cart */}
            <div
              style={{
                marginTop: "32px",
                padding: "20px",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
              }}
            >
              <h3 style={{ marginTop: 0 }}>
                <ShoppingCart size={19} style={{ verticalAlign: "middle" }} />{" "}
                Your Cart ({cart.length})
              </h3>

              {cart.length === 0 ? (
                <p style={styles.mutedText}>
                  Your cart is empty. Add some medicines to continue.
                </p>
              ) : (
                <>
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                        padding: "12px 0",
                        borderBottom: "1px solid #e5e7eb",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <strong>{item.name}</strong>
                        <p style={styles.mutedText}>
                          ₹{Number(item.price).toLocaleString("en-IN")} each
                        </p>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <button
                          onClick={() =>
                            updateCartQuantity(item.id, item.quantity - 1)
                          }
                          style={styles.cancelButton}
                        >
                          -
                        </button>

                        <strong>{item.quantity}</strong>

                        <button
                          onClick={() =>
                            updateCartQuantity(item.id, item.quantity + 1)
                          }
                          style={styles.cancelButton}
                        >
                          +
                        </button>

                        <strong>
                          ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    </div>
                  ))}

                  <h3 style={{ textAlign: "right", marginTop: "20px" }}>
                    Total: ₹{cartTotal.toLocaleString("en-IN")}
                  </h3>

                  <div style={{ marginTop: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px" }}>
                      Shipping Address
                    </label>

                    <textarea
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Enter your complete delivery address"
                      rows={3}
                      style={{
                        width: "100%",
                        padding: "12px",
                        border: "1px solid #d1d5db",
                        borderRadius: "8px",
                        boxSizing: "border-box",
                      }}
                    />

                    <button
                      onClick={handlePlaceOrder}
                      disabled={orderLoading}
                      style={{
                        ...styles.primaryButton,
                        width: "100%",
                        marginTop: "14px",
                      }}
                    >
                      {orderLoading ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Package size={16} />
                      )}
                      {orderLoading ? "Placing Order..." : "Place Order"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

                {/* ==================== MY ORDERS ==================== */}

        {activeTab === "orders" && (
          <section style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>My Orders</h2>
                <p style={styles.sectionSubtitle}>
                  Track your medicine orders and their details.
                </p>
              </div>

              <button
                onClick={loadOrders}
                style={styles.primaryButton}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {orders.length === 0 ? (
              <div style={styles.emptyState}>
                <Package size={40} />
                <h3>No orders yet</h3>
                <p>Your medicine orders will appear here.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "18px" }}>
                {orders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: "12px",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "10px",
                      }}
                    >
                      <div>
                        <h3 style={{ margin: "0 0 6px" }}>
                          Order #{order.id.slice(-8).toUpperCase()}
                        </h3>

                        <p style={styles.mutedText}>
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>

                      <span
                        style={{
                          ...styles.statusBadge,
                          ...getStatusStyle(order.status),
                        }}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div style={{ marginTop: "16px" }}>
                      {order.items?.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            padding: "10px 0",
                            borderBottom: "1px solid #f1f5f9",
                            gap: "12px",
                          }}
                        >
                          <div>
                            <strong>
                              {item.medicine?.name || "Medicine"}
                            </strong>
                            <p style={styles.mutedText}>
                              Qty: {item.quantity}
                            </p>
                          </div>

                          <strong>
                            ₹
                            {(
                              Number(item.unitPrice) * item.quantity
                            ).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: "16px" }}>
                      <p style={styles.mutedText}>
                        Delivery Address: {order.shippingAddress}
                      </p>

                      <h3 style={{ textAlign: "right" }}>
                        Total: ₹
                        {Number(order.totalAmount).toLocaleString("en-IN")}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== PROFILE ==================== */}

        {activeTab === "profile" && (
          <section style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>My Profile</h2>
                <p style={styles.sectionSubtitle}>
                  Your registered patient information.
                </p>
              </div>
            </div>

            <div style={styles.profileHeader}>
              <div style={styles.profileAvatar}>
                {user?.name?.charAt(0)?.toUpperCase() || "P"}
              </div>

              <div>
                <h2 style={styles.profileName}>{patient.name || user?.name}</h2>
                <p style={styles.mutedText}>Patient Account</p>
              </div>
            </div>

            <div style={styles.profileGrid}>
              <div style={styles.profileField}>
                <span>Full Name</span>
                <strong>{patient.name || user?.name || "N/A"}</strong>
              </div>

              <div style={styles.profileField}>
                <span>Email Address</span>
                <strong>{patient.email || user?.email || "N/A"}</strong>
              </div>

              <div style={styles.profileField}>
                <span>Phone Number</span>
                <strong>{patient.phone || user?.phone || "N/A"}</strong>
              </div>

              <div style={styles.profileField}>
                <span>Account Type</span>
                <strong>Patient</strong>
              </div>

              <div style={styles.profileField}>
                <span>Registered On</span>
                <strong>{formatDate(patient.createdAt)}</strong>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ==================== BOOKING MODAL ==================== */}

      {showBookingModal && selectedDoctor && (
        <div
          style={styles.modalOverlay}
          onClick={() => setShowBookingModal(false)}
        >
          <div
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Book Appointment</h2>
                <p style={styles.mutedText}>
                  Enter your preferred date and time.
                </p>
              </div>

              <button
                onClick={() => setShowBookingModal(false)}
                style={styles.closeButton}
              >
                <X size={21} />
              </button>
            </div>

            <div style={styles.selectedDoctor}>
              <div style={styles.doctorAvatar}>
                <Stethoscope size={25} />
              </div>

              <div>
                <strong>Dr. {selectedDoctor.user?.name}</strong>
                <p style={styles.mutedText}>
                  {selectedDoctor.specialization}
                </p>
                <p style={styles.feeText}>
                  <IndianRupee size={14} />
                  {selectedDoctor.consultationFee ?? "N/A"} consultation fee
                </p>
              </div>
            </div>

            <form onSubmit={handleBooking}>
              <label style={styles.formLabel}>
                Appointment Date & Time
              </label>

              <input
                type="datetime-local"
                required
                min={new Date(Date.now() + 60000)
                  .toISOString()
                  .slice(0, 16)}
                value={bookingData.appointmentDate}
                onChange={(e) =>
                  setBookingData({
                    ...bookingData,
                    appointmentDate: e.target.value,
                  })
                }
                style={styles.formInput}
              />

              <label style={styles.formLabel}>Reason for Appointment</label>

              <textarea
                required
                rows={4}
                placeholder="Briefly describe your symptoms or reason..."
                value={bookingData.reason}
                onChange={(e) =>
                  setBookingData({
                    ...bookingData,
                    reason: e.target.value,
                  })
                }
                style={styles.formTextarea}
              />

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  style={styles.secondaryButton}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  style={styles.primaryButton}
                >
                  {bookingLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Booking...
                    </>
                  ) : (
                    <>
                      <CalendarDays size={17} />
                      Confirm Booking
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== STYLES ====================

const styles = {
  layout: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f7fb",
    fontFamily: "Inter, Arial, sans-serif",
    color: "#1e293b",
  },

  loadingScreen: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "15px",
    background: "#f4f7fb",
    color: "#475569",
  },

  sidebar: {
    width: "255px",
    minWidth: "255px",
    background: "#073b45",
    color: "white",
    display: "flex",
    flexDirection: "column",
    padding: "27px 17px",
    position: "fixed",
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 10,
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    fontSize: "24px",
    fontWeight: 800,
    padding: "0 12px",
    marginBottom: "48px",
  },

  sidebarLabel: {
    fontSize: "10px",
    letterSpacing: "1.5px",
    color: "#91b7bd",
    fontWeight: 700,
    padding: "0 13px",
    marginBottom: "13px",
  },

  navigation: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    width: "100%",
    padding: "13px 14px",
    border: "none",
    borderRadius: "9px",
    background: "transparent",
    color: "#c6dce0",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    textAlign: "left",
  },

  activeNavItem: {
    background: "#0c6570",
    color: "white",
  },

  sidebarBottom: {
    marginTop: "auto",
  },

  sidebarUser: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    padding: "15px 8px",
    borderTop: "1px solid #28606a",
    marginBottom: "12px",
  },

  avatar: {
    width: "39px",
    height: "39px",
    borderRadius: "50%",
    background: "#d5f5ef",
    color: "#087f91",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: "17px",
    flexShrink: 0,
  },

  sidebarUserName: {
    fontSize: "13px",
    fontWeight: 700,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "145px",
  },

  sidebarUserRole: {
    fontSize: "11px",
    color: "#a6c6cb",
    marginTop: "4px",
  },

  logoutButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    padding: "12px",
    border: "1px solid #47717a",
    borderRadius: "8px",
    background: "transparent",
    color: "white",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 600,
  },

  main: {
    marginLeft: "255px",
    width: "calc(100% - 255px)",
    padding: "30px 35px",
    minHeight: "100vh",
    boxSizing: "border-box",
  },

  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "28px",
  },

  pageTitle: {
    fontSize: "26px",
    fontWeight: 800,
    color: "#173c45",
    margin: 0,
  },

  pageSubtitle: {
    color: "#718096",
    fontSize: "13px",
    marginTop: "7px",
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 15px",
    background: "white",
    border: "1px solid #dce5eb",
    borderRadius: "8px",
    color: "#475569",
    cursor: "pointer",
    fontWeight: 600,
  },

  welcomeCard: {
    background: "linear-gradient(120deg, #07515c, #0b8992)",
    borderRadius: "15px",
    padding: "32px",
    color: "white",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
    overflow: "hidden",
  },

  welcomeTag: {
    fontSize: "10px",
    letterSpacing: "2px",
    fontWeight: 800,
    color: "#a5f3e8",
    marginBottom: "12px",
  },

  welcomeTitle: {
    fontSize: "29px",
    fontWeight: 800,
    margin: "0 0 9px",
  },

  welcomeText: {
    color: "#d4f0f0",
    fontSize: "13px",
    maxWidth: "510px",
    lineHeight: 1.7,
    marginBottom: "21px",
  },

  welcomeIcon: {
    width: "125px",
    height: "125px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#a5f3e8",
    flexShrink: 0,
    marginRight: "30px",
  },

  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px 17px",
    background: "#087f91",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "13px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "17px",
    marginBottom: "22px",
  },

  statCard: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #e8edf2",
    boxShadow: "0 3px 12px rgba(0,0,0,0.025)",
  },

  statIcon: {
    width: "43px",
    height: "43px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "10px",
    marginBottom: "15px",
  },

  statValue: {
    fontSize: "27px",
    fontWeight: 800,
    color: "#173c45",
  },

  statLabel: {
    color: "#788797",
    fontSize: "12px",
    marginTop: "5px",
  },

  smallStatCard: {
    background: "white",
    padding: "18px 21px",
    borderRadius: "11px",
    border: "1px solid #e8edf2",
  },

  smallStatLabel: {
    color: "#718096",
    fontSize: "12px",
  },

  smallStatValue: {
    fontSize: "23px",
    fontWeight: 800,
    color: "#173c45",
    marginTop: "7px",
  },

  sectionCard: {
    background: "white",
    border: "1px solid #e8edf2",
    borderRadius: "13px",
    padding: "24px",
    marginBottom: "22px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.02)",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "15px",
    marginBottom: "22px",
  },

  sectionTitle: {
    fontSize: "19px",
    fontWeight: 800,
    color: "#173c45",
    margin: 0,
  },

  sectionSubtitle: {
    fontSize: "12px",
    color: "#8492a2",
    marginTop: "6px",
  },

  textButton: {
    border: "none",
    background: "transparent",
    color: "#087f91",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "13px",
  },

  appointmentRow: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    padding: "15px 0",
    borderBottom: "1px solid #edf1f5",
  },

  appointmentIcon: {
    width: "43px",
    height: "43px",
    borderRadius: "10px",
    background: "#e0f7fa",
    color: "#087f91",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  appointmentName: {
    fontSize: "13px",
    fontWeight: 700,
    color: "#263f4a",
  },

  appointmentDate: {
    fontSize: "12px",
    color: "#64748b",
  },

  mutedText: {
    color: "#8794a3",
    fontSize: "11px",
    marginTop: "5px",
  },

  statusBadge: {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },

  emptyState: {
    padding: "45px 15px",
    textAlign: "center",
    color: "#94a3b8",
  },

  countBadge: {
    background: "#e0f7fa",
    color: "#087f91",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 800,
    whiteSpace: "nowrap",
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
    padding: "0 14px",
    marginBottom: "25px",
  },

  searchInput: {
    width: "100%",
    border: "none",
    outline: "none",
    padding: "13px 0",
    background: "transparent",
    fontSize: "13px",
    color: "#334155",
  },

  doctorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "18px",
  },

  doctorCard: {
    border: "1px solid #e5edf1",
    borderRadius: "12px",
    padding: "20px",
    background: "white",
    transition: "0.2s",
  },

  doctorCardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "17px",
  },

  doctorAvatar: {
    width: "49px",
    height: "49px",
    borderRadius: "12px",
    background: "#e0f7fa",
    color: "#087f91",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  availableBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "#ecfdf5",
    color: "#047857",
    padding: "6px 9px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: 700,
  },

  availableDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#10b981",
  },

  doctorName: {
    color: "#173c45",
    fontSize: "16px",
    fontWeight: 800,
    margin: "0 0 5px",
  },

  doctorSpecialization: {
    color: "#087f91",
    fontSize: "12px",
    fontWeight: 700,
    marginBottom: "17px",
  },

  doctorDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "13px 0",
    borderTop: "1px solid #edf1f5",
    borderBottom: "1px solid #edf1f5",
  },

  doctorBio: {
    fontSize: "11px",
    color: "#718096",
    lineHeight: 1.6,
    margin: "13px 0",
    minHeight: "35px",
  },

  bookButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px",
    background: "#087f91",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 700,
    marginTop: "15px",
  },

  filterRow: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "20px",
  },

  filterLabel: {
    fontSize: "12px",
    color: "#64748b",
    fontWeight: 700,
    marginRight: "4px",
  },

  filterButton: {
    padding: "7px 11px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "7px",
    color: "#64748b",
    fontSize: "10px",
    fontWeight: 700,
    cursor: "pointer",
  },

  activeFilterButton: {
    background: "#087f91",
    color: "white",
    borderColor: "#087f91",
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
    padding: "13px 12px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 800,
    borderBottom: "1px solid #e5edf1",
    whiteSpace: "nowrap",
  },

  td: {
    padding: "15px 12px",
    borderBottom: "1px solid #edf1f5",
    color: "#475569",
    fontSize: "11px",
  },

  cancelButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    background: "#fff1f2",
    color: "#e11d48",
    border: "none",
    borderRadius: "6px",
    padding: "7px 9px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: 700,
  },

  prescriptionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "17px",
  },

  prescriptionCard: {
    border: "1px solid #e5edf1",
    borderRadius: "11px",
    padding: "20px",
  },

  prescriptionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    marginBottom: "18px",
  },

  prescriptionIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    background: "#e0f7fa",
    color: "#087f91",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  prescriptionDoctor: {
    margin: 0,
    fontSize: "14px",
    color: "#173c45",
  },

  diagnosisBox: {
    padding: "13px",
    background: "#f8fafc",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#475569",
    lineHeight: 1.6,
  },

  medicineHeading: {
    fontSize: "12px",
    color: "#173c45",
    margin: "18px 0 10px",
  },

  medicineRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    padding: "11px 0",
    borderBottom: "1px solid #edf1f5",
    fontSize: "12px",
  },

  medicineQuantity: {
    fontSize: "11px",
    color: "#64748b",
  },

  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    padding: "20px",
    background: "#f8fafc",
    borderRadius: "11px",
    marginBottom: "25px",
  },

  profileAvatar: {
    width: "65px",
    height: "65px",
    borderRadius: "50%",
    background: "#d5f5ef",
    color: "#087f91",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "27px",
    fontWeight: 800,
  },

  profileName: {
    color: "#173c45",
    margin: 0,
    fontSize: "19px",
    fontWeight: 800,
  },

  profileGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "17px",
  },

  profileField: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "17px",
    border: "1px solid #e5edf1",
    borderRadius: "9px",
  },

  formLabel: {
    display: "block",
    fontSize: "12px",
    fontWeight: 700,
    color: "#334155",
    margin: "17px 0 8px",
  },

  formInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #dce5eb",
    borderRadius: "8px",
    outline: "none",
    fontSize: "13px",
    color: "#334155",
  },

  formTextarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #dce5eb",
    borderRadius: "8px",
    outline: "none",
    fontSize: "13px",
    color: "#334155",
    resize: "vertical",
    fontFamily: "inherit",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(8, 30, 38, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 100,
  },

  modal: {
    background: "white",
    width: "100%",
    maxWidth: "490px",
    borderRadius: "15px",
    padding: "26px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    maxHeight: "90vh",
    overflowY: "auto",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },

  modalTitle: {
    fontSize: "20px",
    fontWeight: 800,
    color: "#173c45",
    margin: 0,
  },

  closeButton: {
    border: "none",
    background: "#f1f5f9",
    color: "#475569",
    borderRadius: "7px",
    padding: "7px",
    cursor: "pointer",
  },

  selectedDoctor: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "15px",
    background: "#f0fafa",
    borderRadius: "10px",
  },

  feeText: {
    display: "flex",
    alignItems: "center",
    gap: "2px",
    color: "#087f91",
    fontSize: "11px",
    fontWeight: 700,
    marginTop: "7px",
  },

  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "23px",
  },

  secondaryButton: {
    padding: "11px 17px",
    background: "#f1f5f9",
    color: "#475569",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "12px",
  },

  successAlert: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "13px 16px",
    background: "#ecfdf5",
    border: "1px solid #a7f3d0",
    borderRadius: "9px",
    color: "#047857",
    fontSize: "13px",
    marginBottom: "20px",
  },

  errorAlert: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "13px 16px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: "9px",
    color: "#b91c1c",
    fontSize: "13px",
    marginBottom: "20px",
  },

  profileField: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "17px",
    border: "1px solid #e5edf1",
    borderRadius: "9px",
  },
};

export default PatientDashboard;