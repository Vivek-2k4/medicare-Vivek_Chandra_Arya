import { useEffect, useState } from "react";
import {
  Users,
  Stethoscope,
  CalendarDays,
  LogOut,
  Plus,
  LayoutDashboard,
  Search,
  HeartPulse,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ==================== SIDEBAR STATE ====================

  const [activeSection, setActiveSection] = useState("dashboard");

  // ==================== DOCTOR STATE ====================

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState("");

  // ==================== PATIENT STATE ====================

  const [patients, setPatients] = useState([]);
  const [patientLoading, setPatientLoading] = useState(true);
  const [patientError, setPatientError] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientDetailsLoading, setPatientDetailsLoading] = useState(false);

  // ==================== APPOINTMENT STATE ====================

  const [appointments, setAppointments] = useState([]);
  const [appointmentLoading, setAppointmentLoading] = useState(true);
  const [appointmentError, setAppointmentError] = useState("");
  const [appointmentSearch, setAppointmentSearch] = useState("");
  const [appointmentStatus, setAppointmentStatus] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [appointmentDetailsLoading, setAppointmentDetailsLoading] =
    useState(false);
  const [appointmentUpdating, setAppointmentUpdating] = useState("");

  // ==================== DOCTOR FORM STATE ====================

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience: "",
    consultationFee: "",
    bio: "",
  });

  // ==================== SIDEBAR NAVIGATION ====================

  const handleSectionNavigation = (sectionId) => {
    setActiveSection(sectionId);

    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // ==================== TRACK SCROLL POSITION ====================

  useEffect(() => {
    const sectionIds = [
      "dashboard",
      "doctors",
      "patients",
      "appointments",
    ];

    const handleScroll = () => {
      let currentSection = "dashboard";

      sectionIds.forEach((id) => {
        const section = document.getElementById(id);

        if (section) {
          const position = section.getBoundingClientRect();

          if (position.top <= 180) {
            currentSection = id;
          }
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ==================== FETCH DOCTORS ====================

  const fetchDoctors = async () => {
    try {
      setLoading(true);

      const response = await api.get("/doctors");

      setDoctors(response.data.data.doctors);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================== FETCH PATIENTS ====================

  const fetchPatients = async (search = "") => {
    try {
      setPatientLoading(true);

      const response = await api.get("/patients", {
        params: search ? { search } : {},
      });

      setPatients(response.data.data.patients);
      setPatientError("");
    } catch (err) {
      setPatientError(
        err.response?.data?.message || "Unable to fetch patients."
      );
    } finally {
      setPatientLoading(false);
    }
  };

  // ==================== FETCH APPOINTMENTS ====================

  const fetchAppointments = async (search = "", status = "") => {
    try {
      setAppointmentLoading(true);

      const response = await api.get("/appointments", {
        params: {
          ...(search && { search }),
          ...(status && { status }),
        },
      });

      setAppointments(response.data.data.appointments);
      setAppointmentError("");
    } catch (err) {
      setAppointmentError(
        err.response?.data?.message ||
          "Unable to fetch appointments."
      );
    } finally {
      setAppointmentLoading(false);
    }
  };

  // ==================== FETCH APPOINTMENT DETAILS ====================

  const fetchAppointmentDetails = async (appointmentId) => {
    try {
      setAppointmentDetailsLoading(true);
      setSelectedAppointment(null);

      const response = await api.get(
        `/appointments/${appointmentId}`
      );

      setSelectedAppointment(
        response.data.data.appointment
      );
    } catch (err) {
      setAppointmentError(
        err.response?.data?.message ||
          "Unable to fetch appointment details."
      );
    } finally {
      setAppointmentDetailsLoading(false);
    }
  };

  // ==================== UPDATE APPOINTMENT STATUS ====================

  const handleAppointmentStatus = async (
    appointmentId,
    status
  ) => {
    try {
      setAppointmentUpdating(appointmentId);
      setAppointmentError("");

      await api.patch(
        `/appointments/${appointmentId}/status`,
        { status }
      );

      await fetchAppointments(
        appointmentSearch,
        appointmentStatus
      );

      if (selectedAppointment?.id === appointmentId) {
        await fetchAppointmentDetails(appointmentId);
      }
    } catch (err) {
      setAppointmentError(
        err.response?.data?.message ||
          "Unable to update appointment status."
      );
    } finally {
      setAppointmentUpdating("");
    }
  };

  // ==================== FETCH PATIENT DETAILS ====================

  const fetchPatientDetails = async (patientId) => {
    try {
      setPatientDetailsLoading(true);
      setPatientError("");
      setSelectedPatient(null);

      const response = await api.get(`/patients/${patientId}`);

      setSelectedPatient(response.data.data.patient);
    } catch (err) {
      setPatientError(
        err.response?.data?.message ||
          "Unable to fetch patient details."
      );
    } finally {
      setPatientDetailsLoading(false);
    }
  };

  // ==================== INITIAL DATA FETCH ====================

  useEffect(() => {
    fetchDoctors();
    fetchPatients();
    fetchAppointments();
  }, []);

  // ==================== HANDLE FORM INPUTS ====================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ==================== ADD DOCTOR ====================

  const handleAddDoctor = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      const payload = {
        ...formData,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee),
      };

      await api.post("/doctors", payload);

      setSuccess("Doctor added successfully!");

      setFormData({
        name: "",
        email: "",
        password: "",
        phone: "",
        specialization: "",
        qualification: "",
        experience: "",
        consultationFee: "",
        bio: "",
      });

      setShowForm(false);

      await fetchDoctors();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add doctor."
      );
    }
  };

  // ==================== LOGOUT ====================

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ==================== SIDEBAR MENU ITEMS ====================

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={19} />,
    },
    {
      id: "doctors",
      label: "Doctors",
      icon: <Stethoscope size={19} />,
    },
    {
      id: "patients",
      label: "Patients",
      icon: <Users size={19} />,
    },
    {
      id: "appointments",
      label: "Appointments",
      icon: <CalendarDays size={19} />,
    },
  ];

  // ==================== DASHBOARD UI ====================

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#f1f6fb",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* ==================== SIDEBAR ==================== */}

      <aside
        style={{
          width: "250px",
          minWidth: "250px",
          background: "#12364b",
          color: "white",
          padding: "25px 18px",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          position: "sticky",
          top: 0,
          height: "100vh",
          boxSizing: "border-box",
        }}
      >
        <h2
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "45px",
          }}
        >
          <HeartPulse color="#55d6d0" />
          MediCare
        </h2>

        <p
          style={{
            color: "#8da8b8",
            fontSize: "11px",
            marginBottom: "15px",
          }}
        >
          MAIN MENU
        </p>

        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSectionNavigation(item.id)}
            style={{
              padding: "13px",
              display: "flex",
              gap: "12px",
              alignItems: "center",
              marginTop: "10px",
              width: "100%",
              border: "none",
              borderRadius: "8px",
              background:
                activeSection === item.id
                  ? "#087f91"
                  : "transparent",
              color: "white",
              cursor: "pointer",
              textAlign: "left",
              fontSize: "14px",
              transition: "background 0.2s ease",
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}

        <button
          onClick={handleLogout}
          style={{
            marginTop: "auto",
            padding: "13px",
            border: "none",
            borderRadius: "8px",
            background: "#21485c",
            color: "white",
            cursor: "pointer",
            display: "flex",
            gap: "10px",
            alignItems: "center",
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* ==================== MAIN CONTENT ==================== */}

      <main
        style={{
          flex: 1,
          padding: "30px",
          minWidth: 0,
        }}
      >
        {/* ==================== HEADER ==================== */}

        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "30px",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            <h1 style={{ color: "#17354d" }}>
              Admin Dashboard
            </h1>

            <p
              style={{
                color: "#8293a1",
                marginTop: "8px",
              }}
            >
              Welcome back, {user?.name}!
            </p>
          </div>

          <div
            style={{
              background: "white",
              padding: "12px 18px",
              borderRadius: "9px",
              color: "#087f91",
              fontWeight: "bold",
            }}
          >
            ADMIN
          </div>
        </header>

        {/* ==================== STATISTICS ==================== */}

        <div
          id="dashboard"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "20px",
            marginBottom: "35px",
            scrollMarginTop: "30px",
          }}
        >
          {[
            {
              title: "Total Doctors",
              value: doctors.length,
              icon: <Stethoscope />,
            },
            {
              title: "Total Patients",
              value: patientLoading ? "..." : patients.length,
              icon: <Users />,
            },
            {
              title: "Total Appointments",
              value: appointmentLoading
                ? "..."
                : appointments.length,
              icon: <CalendarDays />,
            },
          ].map((item, index) => (
            <div
              key={index}
              style={{
                background: "white",
                padding: "25px",
                borderRadius: "12px",
                boxShadow: "0 3px 15px rgba(0,0,0,.03)",
              }}
            >
              <div style={{ color: "#087f91" }}>
                {item.icon}
              </div>

              <h2
                style={{
                  color: "#17354d",
                  marginTop: "15px",
                }}
              >
                {item.value}
              </h2>

              <p
                style={{
                  color: "#8293a1",
                  marginTop: "5px",
                }}
              >
                {item.title}
              </p>
            </div>
          ))}
        </div>

        {/* ==================== DOCTOR MANAGEMENT ==================== */}

        <section
          id="doctors"
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "12px",
            scrollMarginTop: "30px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "25px",
              flexWrap: "wrap",
              gap: "15px",
            }}
          >
            <div>
              <h2 style={{ color: "#17354d" }}>
                Doctor Management
              </h2>

              <p
                style={{
                  color: "#8293a1",
                  marginTop: "7px",
                }}
              >
                Manage hospital doctors and their profiles.
              </p>
            </div>

            <button
              onClick={() => setShowForm(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 18px",
                border: "none",
                borderRadius: "8px",
                background: "#087f91",
                color: "white",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              <Plus size={18} />
              Add Doctor
            </button>
          </div>

          {/* SUCCESS MESSAGE */}

          {success && (
            <p style={{ color: "green", marginBottom: "15px" }}>
              {success}
            </p>
          )}

          {/* ERROR MESSAGE */}

          {error && (
            <p style={{ color: "#d32f2f", marginBottom: "15px" }}>
              {error}
            </p>
          )}

          {/* ADD DOCTOR FORM */}

          {showForm && (
            <form
              onSubmit={handleAddDoctor}
              style={{
                padding: "22px",
                background: "#f5f9fc",
                borderRadius: "10px",
                marginBottom: "25px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "20px",
                }}
              >
                <h3>Add New Doctor</h3>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  <X />
                </button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "15px",
                }}
              >
                {[
                  ["name", "Full Name", "text"],
                  ["email", "Email Address", "email"],
                  ["password", "Password", "password"],
                  ["phone", "Phone Number", "tel"],
                  ["specialization", "Specialization", "text"],
                  ["qualification", "Qualification", "text"],
                  ["experience", "Experience (Years)", "number"],
                  [
                    "consultationFee",
                    "Consultation Fee (₹)",
                    "number",
                  ],
                ].map(([name, label, type]) => (
                  <div key={name}>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "7px",
                        fontSize: "13px",
                        fontWeight: "bold",
                      }}
                    >
                      {label}
                    </label>

                    <input
                      type={type}
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      required={name !== "phone"}
                      min={type === "number" ? "0" : undefined}
                      style={{
                        width: "100%",
                        padding: "12px",
                        border: "1px solid #dce5ec",
                        borderRadius: "7px",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "15px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "7px",
                    fontSize: "13px",
                    fontWeight: "bold",
                  }}
                >
                  Doctor Bio
                </label>

                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #dce5ec",
                    borderRadius: "7px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  marginTop: "18px",
                  padding: "12px 25px",
                  background: "#087f91",
                  color: "white",
                  border: "none",
                  borderRadius: "7px",
                  cursor: "pointer",
                }}
              >
                Create Doctor Account
              </button>
            </form>
          )}

          {/* DOCTOR LIST */}

          {loading ? (
            <p>Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p style={{ color: "#8293a1", padding: "20px 0" }}>
              No doctors found. Add your first doctor!
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  minWidth: "650px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f5f9fc",
                      color: "#536b7c",
                    }}
                  >
                    {[
                      "Doctor",
                      "Specialization",
                      "Qualification",
                      "Experience",
                      "Fee",
                    ].map((heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: "15px",
                          fontSize: "13px",
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {doctors.map((doctor) => (
                    <tr
                      key={doctor.id}
                      style={{
                        borderBottom: "1px solid #edf1f5",
                      }}
                    >
                      <td style={{ padding: "15px" }}>
                        <strong>{doctor.user.name}</strong>

                        <p
                          style={{
                            color: "#8293a1",
                            fontSize: "12px",
                            marginTop: "5px",
                          }}
                        >
                          {doctor.user.email}
                        </p>
                      </td>

                      <td style={{ padding: "15px" }}>
                        {doctor.specialization}
                      </td>

                      <td style={{ padding: "15px" }}>
                        {doctor.qualification}
                      </td>

                      <td style={{ padding: "15px" }}>
                        {doctor.experience} years
                      </td>

                      <td style={{ padding: "15px" }}>
                        ₹
                        {Number(
                          doctor.consultationFee
                        ).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ==================== PATIENT MANAGEMENT ==================== */}

        <section
          id="patients"
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "12px",
            marginTop: "30px",
            scrollMarginTop: "30px",
          }}
        >
          {/* SECTION HEADER */}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "25px",
              flexWrap: "wrap",
              gap: "15px",
            }}
          >
            <div>
              <h2 style={{ color: "#17354d" }}>
                Patient Management
              </h2>

              <p
                style={{
                  color: "#8293a1",
                  marginTop: "7px",
                }}
              >
                View and manage registered hospital patients.
              </p>
            </div>

            {/* PATIENT SEARCH */}

            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <input
                type="text"
                placeholder="Search patients..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    fetchPatients(patientSearch);
                  }
                }}
                style={{
                  padding: "12px",
                  border: "1px solid #dce5ec",
                  borderRadius: "7px",
                  outline: "none",
                }}
              />

              <button
                onClick={() => fetchPatients(patientSearch)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "7px",
                  padding: "12px 16px",
                  border: "none",
                  borderRadius: "7px",
                  background: "#087f91",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                <Search size={17} />
                Search
              </button>
            </div>
          </div>

          {/* PATIENT ERROR */}

          {patientError && (
            <p
              style={{
                color: "#d32f2f",
                marginBottom: "15px",
              }}
            >
              {patientError}
            </p>
          )}

          {/* PATIENT TABLE */}

          {patientLoading ? (
            <p style={{ color: "#8293a1" }}>
              Loading patients...
            </p>
          ) : patients.length === 0 ? (
            <p
              style={{
                color: "#8293a1",
                padding: "20px 0",
              }}
            >
              No patients found.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  minWidth: "700px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f5f9fc",
                      color: "#536b7c",
                    }}
                  >
                    {[
                      "Patient",
                      "Phone",
                      "Appointments",
                      "Orders",
                      "Status",
                      "Registered On",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: "15px",
                          fontSize: "13px",
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {patients.map((patient) => (
                    <tr
                      key={patient.id}
                      style={{
                        borderBottom: "1px solid #edf1f5",
                      }}
                    >
                      <td style={{ padding: "15px" }}>
                        <strong style={{ color: "#17354d" }}>
                          {patient.name}
                        </strong>

                        <p
                          style={{
                            color: "#8293a1",
                            fontSize: "12px",
                            marginTop: "5px",
                          }}
                        >
                          {patient.email}
                        </p>
                      </td>

                      <td style={{ padding: "15px" }}>
                        {patient.phone || "N/A"}
                      </td>

                      <td style={{ padding: "15px" }}>
                        {patient._count?.appointments ?? 0}
                      </td>

                      <td style={{ padding: "15px" }}>
                        {patient._count?.orders ?? 0}
                      </td>

                      <td style={{ padding: "15px" }}>
                        <span
                          style={{
                            padding: "5px 10px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "bold",
                            background: patient.isActive
                              ? "#e6f7ef"
                              : "#fdeaea",
                            color: patient.isActive
                              ? "#16834a"
                              : "#d32f2f",
                          }}
                        >
                          {patient.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td style={{ padding: "15px" }}>
                        {patient.createdAt
                          ? new Date(
                              patient.createdAt
                            ).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>

                      <td style={{ padding: "15px" }}>
                        <button
                          onClick={() =>
                            fetchPatientDetails(patient.id)
                          }
                          style={{
                            padding: "8px 13px",
                            background: "#087f91",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ==================== APPOINTMENT MANAGEMENT ==================== */}

        <section
          id="appointments"
          style={{
            background: "white",
            padding: "25px",
            borderRadius: "12px",
            marginTop: "30px",
            scrollMarginTop: "30px",
          }}
        >
          {/* HEADER */}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
              marginBottom: "25px",
            }}
          >
            <div>
              <h2 style={{ color: "#17354d" }}>
                Appointment Management
              </h2>

              <p style={{ color: "#8293a1", marginTop: "7px" }}>
                View and manage hospital appointments.
              </p>
            </div>

            <button
              onClick={() =>
                fetchAppointments(
                  appointmentSearch,
                  appointmentStatus
                )
              }
              style={{
                padding: "11px 16px",
                background: "#087f91",
                color: "white",
                border: "none",
                borderRadius: "7px",
                cursor: "pointer",
              }}
            >
              Refresh
            </button>
          </div>

          {/* SEARCH AND FILTER */}

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <input
              type="text"
              placeholder="Search patient, doctor or reason..."
              value={appointmentSearch}
              onChange={(e) =>
                setAppointmentSearch(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  fetchAppointments(
                    appointmentSearch,
                    appointmentStatus
                  );
                }
              }}
              style={{
                flex: 1,
                minWidth: "200px",
                padding: "12px",
                border: "1px solid #dce5ec",
                borderRadius: "7px",
              }}
            />

            <select
              value={appointmentStatus}
              onChange={(e) => {
                setAppointmentStatus(e.target.value);
                fetchAppointments(
                  appointmentSearch,
                  e.target.value
                );
              }}
              style={{
                padding: "12px",
                border: "1px solid #dce5ec",
                borderRadius: "7px",
                background: "white",
              }}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <button
              onClick={() =>
                fetchAppointments(
                  appointmentSearch,
                  appointmentStatus
                )
              }
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
                padding: "12px 17px",
                background: "#087f91",
                color: "white",
                border: "none",
                borderRadius: "7px",
                cursor: "pointer",
              }}
            >
              <Search size={17} />
              Search
            </button>
          </div>

          {/* ERROR */}

          {appointmentError && (
            <p style={{ color: "#d32f2f", marginBottom: "15px" }}>
              {appointmentError}
            </p>
          )}

          {/* APPOINTMENT TABLE */}

          {appointmentLoading ? (
            <p style={{ color: "#8293a1" }}>
              Loading appointments...
            </p>
          ) : appointments.length === 0 ? (
            <p style={{ color: "#8293a1", padding: "20px 0" }}>
              No appointments found.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  minWidth: "900px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f5f9fc",
                      color: "#536b7c",
                    }}
                  >
                    {[
                      "Patient",
                      "Doctor",
                      "Appointment Date",
                      "Reason",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: "15px",
                          fontSize: "13px",
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr
                      key={appointment.id}
                      style={{
                        borderBottom: "1px solid #edf1f5",
                      }}
                    >
                      <td style={{ padding: "15px" }}>
                        <strong style={{ color: "#17354d" }}>
                          {appointment.patient?.name || "N/A"}
                        </strong>

                        <p
                          style={{
                            color: "#8293a1",
                            fontSize: "12px",
                            marginTop: "5px",
                          }}
                        >
                          {appointment.patient?.email}
                        </p>
                      </td>

                      <td style={{ padding: "15px" }}>
                        <strong>
                          {appointment.doctor?.user?.name || "N/A"}
                        </strong>

                        <p
                          style={{
                            color: "#8293a1",
                            fontSize: "12px",
                            marginTop: "5px",
                          }}
                        >
                          {appointment.doctor?.specialization}
                        </p>
                      </td>

                      <td style={{ padding: "15px" }}>
                        {new Date(
                          appointment.appointmentDate
                        ).toLocaleString("en-IN")}
                      </td>

                      <td style={{ padding: "15px" }}>
                        {appointment.reason || "N/A"}
                      </td>

                      <td style={{ padding: "15px" }}>
                        <span
                          style={{
                            padding: "6px 10px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: "bold",
                            background:
                              appointment.status === "CONFIRMED"
                                ? "#e6f7ef"
                                : appointment.status === "COMPLETED"
                                ? "#e8efff"
                                : appointment.status === "CANCELLED"
                                ? "#fdeaea"
                                : "#fff4df",
                            color:
                              appointment.status === "CONFIRMED"
                                ? "#16834a"
                                : appointment.status === "COMPLETED"
                                ? "#3159a5"
                                : appointment.status === "CANCELLED"
                                ? "#d32f2f"
                                : "#b7791f",
                          }}
                        >
                          {appointment.status}
                        </span>
                      </td>

                      <td style={{ padding: "15px" }}>
                        <div
                          style={{
                            display: "flex",
                            gap: "7px",
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            onClick={() =>
                              fetchAppointmentDetails(appointment.id)
                            }
                            style={{
                              padding: "7px 10px",
                              background: "#087f91",
                              color: "white",
                              border: "none",
                              borderRadius: "5px",
                              cursor: "pointer",
                            }}
                          >
                            View
                          </button>

                          {appointment.status === "PENDING" && (
                            <button
                              disabled={
                                appointmentUpdating === appointment.id
                              }
                              onClick={() =>
                                handleAppointmentStatus(
                                  appointment.id,
                                  "CONFIRMED"
                                )
                              }
                              style={{
                                padding: "7px 10px",
                                background: "#16834a",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                              }}
                            >
                              Confirm
                            </button>
                          )}

                          {appointment.status === "CONFIRMED" && (
                            <button
                              disabled={
                                appointmentUpdating === appointment.id
                              }
                              onClick={() =>
                                handleAppointmentStatus(
                                  appointment.id,
                                  "COMPLETED"
                                )
                              }
                              style={{
                                padding: "7px 10px",
                                background: "#3159a5",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                              }}
                            >
                              Complete
                            </button>
                          )}

                          {["PENDING", "CONFIRMED"].includes(
                            appointment.status
                          ) && (
                            <button
                              disabled={
                                appointmentUpdating === appointment.id
                              }
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Are you sure you want to cancel this appointment?"
                                  )
                                ) {
                                  handleAppointmentStatus(
                                    appointment.id,
                                    "CANCELLED"
                                  );
                                }
                              }}
                              style={{
                                padding: "7px 10px",
                                background: "#d32f2f",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer",
                              }}
                            >
                              Cancel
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

        {/* ==================== PATIENT DETAILS MODAL ==================== */}

        {(patientDetailsLoading || selectedPatient) && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
              zIndex: 1000,
            }}
            onClick={() => {
              if (!patientDetailsLoading) {
                setSelectedPatient(null);
              }
            }}
          >
            <div
              style={{
                background: "white",
                width: "100%",
                maxWidth: "750px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "12px",
                padding: "25px",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* MODAL HEADER */}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "25px",
                }}
              >
                <div>
                  <h2 style={{ color: "#17354d" }}>
                    Patient Details
                  </h2>

                  <p
                    style={{
                      color: "#8293a1",
                      marginTop: "6px",
                    }}
                  >
                    Patient profile and medical activity
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (!patientDetailsLoading) {
                      setSelectedPatient(null);
                    }
                  }}
                  disabled={patientDetailsLoading}
                  style={{
                    border: "none",
                    background: "#f1f6fb",
                    borderRadius: "7px",
                    padding: "8px",
                    cursor: patientDetailsLoading
                      ? "not-allowed"
                      : "pointer",
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* LOADING STATE */}

              {patientDetailsLoading ? (
                <p
                  style={{
                    color: "#8293a1",
                    padding: "30px 0",
                    textAlign: "center",
                  }}
                >
                  Loading patient details...
                </p>
              ) : (
                selectedPatient && (
                  <>
                    {/* PATIENT PROFILE */}

                    <div
                      style={{
                        background: "#f5f9fc",
                        padding: "22px",
                        borderRadius: "10px",
                        marginBottom: "25px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "15px",
                          marginBottom: "20px",
                        }}
                      >
                        <div
                          style={{
                            width: "55px",
                            height: "55px",
                            borderRadius: "50%",
                            background: "#087f91",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "22px",
                            fontWeight: "bold",
                          }}
                        >
                          {selectedPatient.name
                            ?.charAt(0)
                            ?.toUpperCase() || "P"}
                        </div>

                        <div>
                          <h3 style={{ color: "#17354d" }}>
                            {selectedPatient.name}
                          </h3>

                          <span
                            style={{
                              color: selectedPatient.isActive
                                ? "#16834a"
                                : "#d32f2f",
                              fontSize: "13px",
                              fontWeight: "bold",
                            }}
                          >
                            {selectedPatient.isActive
                              ? "Active Patient"
                              : "Inactive Patient"}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                          gap: "18px",
                        }}
                      >
                        {[
                          ["Email", selectedPatient.email || "N/A"],
                          ["Phone", selectedPatient.phone || "N/A"],
                          [
                            "Registered On",
                            selectedPatient.createdAt
                              ? new Date(
                                  selectedPatient.createdAt
                                ).toLocaleDateString("en-IN")
                              : "N/A",
                          ],
                          ["Patient ID", selectedPatient.id],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <p
                              style={{
                                color: "#8293a1",
                                fontSize: "12px",
                                marginBottom: "5px",
                              }}
                            >
                              {label}
                            </p>

                            <strong
                              style={{
                                color: "#17354d",
                                fontSize: "14px",
                                wordBreak: "break-word",
                              }}
                            >
                              {value}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* APPOINTMENT HISTORY */}

                    <div style={{ marginBottom: "25px" }}>
                      <h3
                        style={{
                          color: "#17354d",
                          marginBottom: "15px",
                        }}
                      >
                        Appointment History
                      </h3>

                      {!selectedPatient.appointments?.length ? (
                        <p style={{ color: "#8293a1" }}>
                          No appointments found.
                        </p>
                      ) : (
                        selectedPatient.appointments.map(
                          (appointment) => (
                            <div
                              key={appointment.id}
                              style={{
                                padding: "15px",
                                border: "1px solid #edf1f5",
                                borderRadius: "8px",
                                marginBottom: "10px",
                              }}
                            >
                              <strong style={{ color: "#17354d" }}>
                                {appointment.doctor?.user?.name ||
                                  "N/A"}
                              </strong>

                              <p
                                style={{
                                  color: "#8293a1",
                                  fontSize: "13px",
                                  marginTop: "5px",
                                }}
                              >
                                {appointment.doctor?.specialization ||
                                  "Specialization N/A"}
                              </p>

                              <p
                                style={{
                                  color: "#536b7c",
                                  fontSize: "13px",
                                  marginTop: "5px",
                                }}
                              >
                                Status: {appointment.status || "N/A"}
                              </p>
                            </div>
                          )
                        )
                      )}
                    </div>

                    {/* ORDER HISTORY */}

                    <div style={{ marginBottom: "25px" }}>
                      <h3
                        style={{
                          color: "#17354d",
                          marginBottom: "15px",
                        }}
                      >
                        Order History
                      </h3>

                      {!selectedPatient.orders?.length ? (
                        <p style={{ color: "#8293a1" }}>
                          No orders found.
                        </p>
                      ) : (
                        selectedPatient.orders.map((order) => (
                          <div
                            key={order.id}
                            style={{
                              padding: "15px",
                              border: "1px solid #edf1f5",
                              borderRadius: "8px",
                              marginBottom: "10px",
                            }}
                          >
                            <strong style={{ color: "#17354d" }}>
                              Order #{order.id?.slice(0, 8) || "N/A"}
                            </strong>

                            <p
                              style={{
                                color: "#8293a1",
                                fontSize: "13px",
                                marginTop: "5px",
                              }}
                            >
                              Status: {order.status || "N/A"}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* LAB TEST HISTORY */}

                    <div>
                      <h3
                        style={{
                          color: "#17354d",
                          marginBottom: "15px",
                        }}
                      >
                        Lab Test History
                      </h3>

                      {!selectedPatient.labBookings?.length ? (
                        <p style={{ color: "#8293a1" }}>
                          No lab test bookings found.
                        </p>
                      ) : (
                        selectedPatient.labBookings.map(
                          (booking) => (
                            <div
                              key={booking.id}
                              style={{
                                padding: "15px",
                                border: "1px solid #edf1f5",
                                borderRadius: "8px",
                                marginBottom: "10px",
                              }}
                            >
                              <strong style={{ color: "#17354d" }}>
                                {booking.labTest?.name || "Lab Test"}
                              </strong>

                              <p
                                style={{
                                  color: "#8293a1",
                                  fontSize: "13px",
                                  marginTop: "5px",
                                }}
                              >
                                Status: {booking.status || "N/A"}
                              </p>

                              {booking.labTest?.price != null && (
                                <p
                                  style={{
                                    color: "#536b7c",
                                    fontSize: "13px",
                                    marginTop: "5px",
                                  }}
                                >
                                  Price: ₹
                                  {Number(
                                    booking.labTest.price
                                  ).toLocaleString("en-IN")}
                                </p>
                              )}
                            </div>
                          )
                        )
                      )}
                    </div>
                  </>
                )
              )}
            </div>
          </div>
        )}

        {/* ==================== APPOINTMENT DETAILS MODAL ==================== */}

        {(appointmentDetailsLoading || selectedAppointment) && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
              zIndex: 1100,
            }}
            onClick={() => {
              if (!appointmentDetailsLoading) {
                setSelectedAppointment(null);
              }
            }}
          >
            <div
              style={{
                background: "white",
                width: "100%",
                maxWidth: "600px",
                padding: "25px",
                borderRadius: "12px",
                maxHeight: "85vh",
                overflowY: "auto",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "25px",
                }}
              >
                <h2 style={{ color: "#17354d" }}>
                  Appointment Details
                </h2>

                <button
                  onClick={() => {
                    if (!appointmentDetailsLoading) {
                      setSelectedAppointment(null);
                    }
                  }}
                  style={{
                    border: "none",
                    background: "#f1f6fb",
                    padding: "8px",
                    borderRadius: "7px",
                    cursor: "pointer",
                  }}
                >
                  <X />
                </button>
              </div>

              {appointmentDetailsLoading ? (
                <p>Loading appointment details...</p>
              ) : (
                selectedAppointment && (
                  <div
                    style={{
                      background: "#f5f9fc",
                      padding: "20px",
                      borderRadius: "10px",
                    }}
                  >
                    {[
                      ["Patient", selectedAppointment.patient?.name],
                      [
                        "Patient Email",
                        selectedAppointment.patient?.email,
                      ],
                      [
                        "Patient Phone",
                        selectedAppointment.patient?.phone,
                      ],
                      [
                        "Doctor",
                        selectedAppointment.doctor?.user?.name
                          ? `${selectedAppointment.doctor.user.name}`
                          : "N/A",
                      ],
                      [
                        "Specialization",
                        selectedAppointment.doctor?.specialization,
                      ],
                      [
                        "Appointment Date",
                        new Date(
                          selectedAppointment.appointmentDate
                        ).toLocaleString("en-IN"),
                      ],
                      [
                        "Reason",
                        selectedAppointment.reason || "N/A",
                      ],
                      ["Status", selectedAppointment.status],
                      [
                        "Prescription",
                        selectedAppointment.prescription
                          ? selectedAppointment.prescription.diagnosis
                          : "Not available",
                      ],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        style={{
                          padding: "12px 0",
                          borderBottom: "1px solid #e1e9ef",
                        }}
                      >
                        <p
                          style={{
                            color: "#8293a1",
                            fontSize: "12px",
                            marginBottom: "5px",
                          }}
                        >
                          {label}
                        </p>

                        <strong style={{ color: "#17354d" }}>
                          {value || "N/A"}
                        </strong>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;