import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Pill,
  Package,
  AlertTriangle,
  PackageX,
  Plus,
  Search,
  LogOut,
  Edit,
  Power,
  X,
  RefreshCw,
  IndianRupee,
  Menu,
  ChevronDown,
  CalendarDays,
  Building2,
  Boxes,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const initialForm = {
  sku: "",
  name: "",
  manufacturer: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  expiryDate: "",
};

function PharmacistDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [showInactive, setShowInactive] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [form, setForm] = useState(initialForm);

  // ==================== FETCH DATA ====================

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/medicines", {
        params: {
          includeInactive: "true",
        },
      });

      setMedicines(response.data.data.medicines || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch medicines."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/medicines/categories");
      setCategories(response.data.data.categories || []);
    } catch (err) {
      console.error("Unable to fetch categories:", err);
    }
  };

  useEffect(() => {
    fetchMedicines();
    fetchCategories();
  }, []);

  // ==================== LOGOUT ====================

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ==================== INVENTORY STATISTICS ====================

  const activeMedicines = medicines.filter(
    (medicine) => medicine.isActive
  );

  const totalMedicines = activeMedicines.length;

  const totalStock = activeMedicines.reduce(
    (total, medicine) => total + medicine.stock,
    0
  );

  const lowStock = activeMedicines.filter(
    (medicine) => medicine.stock > 0 && medicine.stock <= 10
  ).length;

  const outOfStock = activeMedicines.filter(
    (medicine) => medicine.stock === 0
  ).length;

  // ==================== FILTER MEDICINES ====================

  const filteredMedicines = useMemo(() => {
    return medicines.filter((medicine) => {
      if (!showInactive && !medicine.isActive) {
        return false;
      }

      const searchText = search.toLowerCase();

      const matchesSearch =
        medicine.name.toLowerCase().includes(searchText) ||
        medicine.sku.toLowerCase().includes(searchText) ||
        (medicine.manufacturer || "")
          .toLowerCase()
          .includes(searchText);

      const matchesCategory =
        categoryFilter === "ALL" ||
        medicine.category === categoryFilter;

      let matchesStock = true;

      if (stockFilter === "LOW") {
        matchesStock =
          medicine.stock > 0 && medicine.stock <= 10;
      } else if (stockFilter === "OUT") {
        matchesStock = medicine.stock === 0;
      } else if (stockFilter === "AVAILABLE") {
        matchesStock = medicine.stock > 10;
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });
  }, [
    medicines,
    search,
    categoryFilter,
    stockFilter,
    showInactive,
  ]);

  // ==================== MODAL ====================

  const openAddModal = () => {
    setEditingMedicine(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (medicine) => {
    setEditingMedicine(medicine);

    setForm({
      sku: medicine.sku || "",
      name: medicine.name || "",
      manufacturer: medicine.manufacturer || "",
      description: medicine.description || "",
      price: medicine.price?.toString() || "",
      stock: medicine.stock?.toString() || "",
      category: medicine.category || "",
      expiryDate: medicine.expiryDate
        ? new Date(medicine.expiryDate)
            .toISOString()
            .split("T")[0]
        : "",
    });

    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingMedicine(null);
    setForm(initialForm);
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==================== ADD / UPDATE MEDICINE ====================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (
      !form.sku.trim() ||
      !form.name.trim() ||
      !form.price ||
      form.stock === ""
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(form.price) <= 0 || Number(form.stock) < 0) {
      setError("Please enter valid price and stock values.");
      return;
    }

    const payload = {
      sku: form.sku.trim().toUpperCase(),
      name: form.name.trim(),
      manufacturer: form.manufacturer.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category: form.category.trim(),
      expiryDate: form.expiryDate || null,
    };

    try {
      setSaving(true);

      if (editingMedicine) {
        await api.put(
          `/medicines/${editingMedicine.id}`,
          payload
        );
      } else {
        await api.post("/medicines", payload);
      }

      closeModal();

      await Promise.all([
        fetchMedicines(),
        fetchCategories(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================== ACTIVATE / DEACTIVATE ====================

  const handleToggleStatus = async (medicine) => {
    const action = medicine.isActive
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${medicine.name}?`
    );

    if (!confirmed) return;

    try {
      await api.patch(
        `/medicines/${medicine.id}/status`
      );

      await fetchMedicines();
      await fetchCategories();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update medicine status."
      );
    }
  };

  // ==================== HELPERS ====================

  const formatPrice = (price) => {
    return Number(price).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStockBadge = (stock) => {
    if (stock === 0) {
      return {
        label: "Out of Stock",
        background: "#fee2e2",
        color: "#b91c1c",
      };
    }

    if (stock <= 10) {
      return {
        label: "Low Stock",
        background: "#fef3c7",
        color: "#92400e",
      };
    }

    return {
      label: "Available",
      background: "#dcfce7",
      color: "#166534",
    };
  };

  // ==================== STYLES ====================

  const styles = {
    app: {
      minHeight: "100vh",
      background: "#f4f7fb",
      fontFamily: "Arial, sans-serif",
      color: "#173c45",
    },

    sidebar: {
      position: "fixed",
      top: 0,
      left: 0,
      bottom: 0,
      width: "255px",
      background: "#073b45",
      color: "#fff",
      padding: "26px 18px",
      display: "flex",
      flexDirection: "column",
      zIndex: 10,
    },

    brand: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "0 10px",
      marginBottom: "45px",
    },

    brandIcon: {
      background: "#087f91",
      borderRadius: "12px",
      padding: "10px",
      display: "flex",
    },

    navLabel: {
      fontSize: "11px",
      color: "#9bbdc2",
      letterSpacing: "1.5px",
      padding: "0 12px",
      marginBottom: "12px",
    },

    navItem: (active) => ({
      display: "flex",
      alignItems: "center",
      gap: "13px",
      width: "100%",
      padding: "13px 14px",
      border: "none",
      borderRadius: "9px",
      background: active ? "#0c6570" : "transparent",
      color: active ? "#fff" : "#c1d5d8",
      fontSize: "14px",
      cursor: "pointer",
      textAlign: "left",
      marginBottom: "7px",
    }),

    sidebarBottom: {
      marginTop: "auto",
      borderTop: "1px solid #28565e",
      paddingTop: "20px",
    },

    logoutButton: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      width: "100%",
      padding: "12px",
      color: "#fca5a5",
      background: "transparent",
      border: "none",
      cursor: "pointer",
      fontSize: "14px",
    },

    main: {
      marginLeft: "255px",
      padding: "30px 35px",
      minHeight: "100vh",
    },

    topbar: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "30px",
      flexWrap: "wrap",
      gap: "15px",
    },

    pageTitle: {
      fontSize: "25px",
      fontWeight: "700",
      margin: 0,
    },

    subtitle: {
      color: "#718096",
      fontSize: "13px",
      marginTop: "7px",
    },

    profile: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      background: "#fff",
      padding: "10px 16px",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    },

    avatar: {
      width: "38px",
      height: "38px",
      borderRadius: "50%",
      background: "#e0f7fa",
      color: "#087f91",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "700",
    },

    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
      gap: "18px",
      marginBottom: "28px",
    },

    statCard: {
      background: "#fff",
      padding: "22px",
      borderRadius: "14px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
    },

    statIcon: (background, color) => ({
      width: "43px",
      height: "43px",
      borderRadius: "11px",
      background,
      color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "16px",
    }),

    statValue: {
      fontSize: "27px",
      fontWeight: "700",
      margin: "0 0 5px",
    },

    statLabel: {
      fontSize: "13px",
      color: "#718096",
    },

    panel: {
      background: "#fff",
      borderRadius: "14px",
      padding: "24px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
      marginBottom: "24px",
    },

    panelHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "15px",
      flexWrap: "wrap",
      marginBottom: "22px",
    },

    primaryButton: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "11px 17px",
      border: "none",
      borderRadius: "9px",
      background: "#087f91",
      color: "#fff",
      fontWeight: "600",
      cursor: "pointer",
      fontSize: "13px",
    },

    filters: {
      display: "flex",
      gap: "12px",
      flexWrap: "wrap",
      marginBottom: "20px",
    },

    input: {
      padding: "11px 13px",
      border: "1px solid #dce4ec",
      borderRadius: "8px",
      fontSize: "13px",
      outline: "none",
      background: "#fff",
      minWidth: "150px",
    },

    searchBox: {
      display: "flex",
      alignItems: "center",
      gap: "9px",
      padding: "0 12px",
      border: "1px solid #dce4ec",
      borderRadius: "8px",
      background: "#fff",
      flex: 1,
      minWidth: "220px",
    },

    tableWrapper: {
      overflowX: "auto",
      width: "100%",
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "850px",
    },

    th: {
      padding: "14px 12px",
      textAlign: "left",
      fontSize: "11px",
      color: "#718096",
      background: "#f8fafc",
      borderBottom: "1px solid #e5eaf0",
      letterSpacing: "0.5px",
    },

    td: {
      padding: "15px 12px",
      fontSize: "13px",
      borderBottom: "1px solid #edf1f5",
      verticalAlign: "middle",
    },

    badge: (background, color) => ({
      display: "inline-block",
      padding: "6px 10px",
      borderRadius: "20px",
      background,
      color,
      fontSize: "11px",
      fontWeight: "600",
      whiteSpace: "nowrap",
    }),

    iconButton: {
      padding: "8px",
      border: "1px solid #e2e8f0",
      borderRadius: "7px",
      background: "#fff",
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      marginRight: "6px",
    },

    modalOverlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      zIndex: 100,
    },

    modal: {
      background: "#fff",
      borderRadius: "15px",
      width: "100%",
      maxWidth: "650px",
      maxHeight: "90vh",
      overflowY: "auto",
      padding: "27px",
    },

    formGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "16px",
    },

    formGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "7px",
    },

    label: {
      fontSize: "12px",
      fontWeight: "600",
      color: "#425466",
    },

    formInput: {
      width: "100%",
      boxSizing: "border-box",
      padding: "11px",
      border: "1px solid #dce4ec",
      borderRadius: "8px",
      fontSize: "13px",
      outline: "none",
    },

    error: {
      background: "#fee2e2",
      color: "#b91c1c",
      padding: "12px",
      borderRadius: "8px",
      fontSize: "13px",
      marginBottom: "16px",
    },
  };

  // ==================== REUSABLE STAT CARD ====================

  const StatCard = ({
    icon: Icon,
    label,
    value,
    background,
    color,
  }) => (
    <div style={styles.statCard}>
      <div style={styles.statIcon(background, color)}>
        <Icon size={21} />
      </div>

      <p style={styles.statValue}>{value}</p>
      <p style={styles.statLabel}>{label}</p>
    </div>
  );

  // ==================== INVENTORY TABLE ====================

  const InventoryTable = () => (
    <div style={styles.panel}>
      <div style={styles.panelHeader}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px" }}>
            Medicine Inventory
          </h3>

          <p style={{ color: "#718096", fontSize: "12px" }}>
            Manage your medicines and stock levels.
          </p>
        </div>

        <button
          style={styles.primaryButton}
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Medicine
        </button>
      </div>

      <div style={styles.filters}>
        <div style={styles.searchBox}>
          <Search size={17} color="#718096" />

          <input
            style={{
              border: "none",
              outline: "none",
              padding: "11px 0",
              width: "100%",
              fontSize: "13px",
            }}
            placeholder="Search name, SKU or manufacturer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          style={styles.input}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="ALL">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          style={styles.input}
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
        >
          <option value="ALL">All Stock</option>
          <option value="AVAILABLE">Available</option>
          <option value="LOW">Low Stock</option>
          <option value="OUT">Out of Stock</option>
        </select>
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "13px",
          color: "#64748b",
          marginBottom: "18px",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={showInactive}
          onChange={(e) => setShowInactive(e.target.checked)}
        />
        Show inactive medicines
      </label>

      {loading ? (
        <p style={{ textAlign: "center", padding: "40px" }}>
          Loading inventory...
        </p>
      ) : error ? (
        <div style={styles.error}>{error}</div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>MEDICINE</th>
                <th style={styles.th}>SKU</th>
                <th style={styles.th}>CATEGORY</th>
                <th style={styles.th}>PRICE</th>
                <th style={styles.th}>STOCK</th>
                <th style={styles.th}>EXPIRY</th>
                <th style={styles.th}>STATUS</th>
                <th style={styles.th}>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredMedicines.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      ...styles.td,
                      textAlign: "center",
                      padding: "40px",
                      color: "#718096",
                    }}
                  >
                    No medicines found.
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((medicine) => {
                  const stockBadge = getStockBadge(
                    medicine.stock
                  );

                  return (
                    <tr key={medicine.id}>
                      <td style={styles.td}>
                        <div style={{ fontWeight: "600" }}>
                          {medicine.name}
                        </div>

                        <div
                          style={{
                            color: "#94a3b8",
                            fontSize: "11px",
                            marginTop: "4px",
                          }}
                        >
                          {medicine.manufacturer || "—"}
                        </div>
                      </td>

                      <td style={styles.td}>
                        {medicine.sku}
                      </td>

                      <td style={styles.td}>
                        {medicine.category || "—"}
                      </td>

                      <td style={styles.td}>
                        {formatPrice(medicine.price)}
                      </td>

                      <td style={styles.td}>
                        <strong>{medicine.stock}</strong>
                      </td>

                      <td style={styles.td}>
                        {formatDate(medicine.expiryDate)}
                      </td>

                      <td style={styles.td}>
                        <span
                          style={styles.badge(
                            medicine.isActive
                              ? stockBadge.background
                              : "#e2e8f0",
                            medicine.isActive
                              ? stockBadge.color
                              : "#475569"
                          )}
                        >
                          {medicine.isActive
                            ? stockBadge.label
                            : "Inactive"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        <button
                          title="Edit medicine"
                          style={styles.iconButton}
                          onClick={() =>
                            openEditModal(medicine)
                          }
                        >
                          <Edit size={15} color="#087f91" />
                        </button>

                        <button
                          title={
                            medicine.isActive
                              ? "Deactivate medicine"
                              : "Activate medicine"
                          }
                          style={styles.iconButton}
                          onClick={() =>
                            handleToggleStatus(medicine)
                          }
                        >
                          <Power
                            size={15}
                            color={
                              medicine.isActive
                                ? "#dc2626"
                                : "#16a34a"
                            }
                          />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <div
        style={{
          marginTop: "17px",
          color: "#718096",
          fontSize: "12px",
        }}
      >
        Showing {filteredMedicines.length} of {medicines.length} medicines
      </div>
    </div>
  );

  // ==================== MAIN RENDER ====================

  return (
    <div style={styles.app}>
      {/* SIDEBAR */}

      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandIcon}>
            <Pill size={25} />
          </div>

          <div>
            <h2 style={{ margin: 0, fontSize: "20px" }}>
              MediCare
            </h2>

            <span style={{ fontSize: "11px", color: "#a5c4c8" }}>
              PHARMACY MANAGEMENT
            </span>
          </div>
        </div>

        <p style={styles.navLabel}>WORKSPACE</p>

        <button
          style={styles.navItem(activeTab === "overview")}
          onClick={() => setActiveTab("overview")}
        >
          <LayoutDashboard size={19} />
          Overview
        </button>

        <button
          style={styles.navItem(activeTab === "inventory")}
          onClick={() => setActiveTab("inventory")}
        >
          <Package size={19} />
          Medicine Inventory
        </button>

        <div style={styles.sidebarBottom}>
          <div
            style={{
              padding: "0 12px 15px",
              fontSize: "12px",
              color: "#c1d5d8",
            }}
          >
            Logged in as
            <div
              style={{
                color: "#fff",
                fontWeight: "600",
                marginTop: "5px",
              }}
            >
              {user?.name || "Pharmacist"}
            </div>
          </div>

          <button
            style={styles.logoutButton}
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main style={styles.main}>
        <div style={styles.topbar}>
          <div>
            <h1 style={styles.pageTitle}>
              {activeTab === "overview"
                ? "Pharmacist Overview"
                : "Medicine Inventory"}
            </h1>

            <p style={styles.subtitle}>
              Welcome back, {user?.name || "Pharmacist"}!
              Here's your pharmacy dashboard.
            </p>
          </div>

          <div style={styles.profile}>
            <div style={styles.avatar}>
              {user?.name?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <div>
              <div style={{ fontSize: "13px", fontWeight: "600" }}>
                {user?.name || "Pharmacist"}
              </div>

              <div
                style={{
                  fontSize: "11px",
                  color: "#718096",
                  marginTop: "3px",
                }}
              >
                Pharmacist
              </div>
            </div>
          </div>
        </div>

        {/* OVERVIEW */}

        {activeTab === "overview" && (
          <>
            <div style={styles.statsGrid}>
              <StatCard
                icon={Pill}
                label="Total Medicines"
                value={totalMedicines}
                background="#e0f7fa"
                color="#087f91"
              />

              <StatCard
                icon={Boxes}
                label="Available Stock Units"
                value={totalStock}
                background="#dcfce7"
                color="#15803d"
              />

              <StatCard
                icon={AlertTriangle}
                label="Low Stock Medicines"
                value={lowStock}
                background="#fef3c7"
                color="#d97706"
              />

              <StatCard
                icon={PackageX}
                label="Out of Stock"
                value={outOfStock}
                background="#fee2e2"
                color="#dc2626"
              />
            </div>

            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "18px" }}>
                    Inventory Summary
                  </h3>

                  <p style={styles.subtitle}>
                    A quick look at your medicine inventory.
                  </p>
                </div>

                <button
                  style={styles.primaryButton}
                  onClick={() => setActiveTab("inventory")}
                >
                  View Inventory
                </button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "15px",
                }}
              >
                <div
                  style={{
                    padding: "20px",
                    background: "#f0fdfa",
                    borderRadius: "10px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Active Medicines
                  </div>

                  <h2 style={{ marginBottom: 0 }}>
                    {activeMedicines.length}
                  </h2>
                </div>

                <div
                  style={{
                    padding: "20px",
                    background: "#f8fafc",
                    borderRadius: "10px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Inactive Medicines
                  </div>

                  <h2 style={{ marginBottom: 0 }}>
                    {medicines.length - activeMedicines.length}
                  </h2>
                </div>

                <div
                  style={{
                    padding: "20px",
                    background: "#eff6ff",
                    borderRadius: "10px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Total Categories
                  </div>

                  <h2 style={{ marginBottom: 0 }}>
                    {categories.length}
                  </h2>
                </div>
              </div>
            </div>

            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <h3 style={{ margin: 0, fontSize: "18px" }}>
                  Stock Alerts
                </h3>

                <AlertTriangle color="#d97706" size={21} />
              </div>

              {activeMedicines.filter(
                (medicine) => medicine.stock <= 10
              ).length === 0 ? (
                <p style={{ color: "#16a34a", fontSize: "13px" }}>
                  All medicines have sufficient stock.
                </p>
              ) : (
                activeMedicines
                  .filter((medicine) => medicine.stock <= 10)
                  .slice(0, 5)
                  .map((medicine) => (
                    <div
                      key={medicine.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "13px 0",
                        borderBottom: "1px solid #edf1f5",
                        gap: "10px",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "13px",
                            fontWeight: "600",
                          }}
                        >
                          {medicine.name}
                        </div>

                        <div
                          style={{
                            fontSize: "11px",
                            color: "#94a3b8",
                            marginTop: "4px",
                          }}
                        >
                          SKU: {medicine.sku}
                        </div>
                      </div>

                      <span
                        style={styles.badge(
                          medicine.stock === 0
                            ? "#fee2e2"
                            : "#fef3c7",
                          medicine.stock === 0
                            ? "#b91c1c"
                            : "#92400e"
                        )}
                      >
                        {medicine.stock === 0
                          ? "Out of Stock"
                          : `${medicine.stock} units left`}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </>
        )}

        {/* INVENTORY */}

        {activeTab === "inventory" && (
          <InventoryTable />
        )}

        {/* REFRESH BUTTON */}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "15px",
          }}
        >
          <button
            onClick={() => {
              fetchMedicines();
              fetchCategories();
            }}
            style={{
              ...styles.iconButton,
              gap: "8px",
              padding: "10px 14px",
              color: "#087f91",
              fontSize: "12px",
            }}
          >
            <RefreshCw size={15} />
            Refresh Data
          </button>
        </div>
      </main>

      {/* ADD / EDIT MEDICINE MODAL */}

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "24px",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "20px" }}>
                  {editingMedicine
                    ? "Edit Medicine"
                    : "Add New Medicine"}
                </h2>

                <p style={styles.subtitle}>
                  Enter the medicine details below.
                </p>
              </div>

              <button
                onClick={closeModal}
                style={{
                  border: "none",
                  background: "#f1f5f9",
                  borderRadius: "8px",
                  padding: "8px",
                  cursor: "pointer",
                }}
              >
                <X size={19} />
              </button>
            </div>

            {error && (
              <div style={styles.error}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    SKU *
                  </label>

                  <input
                    style={styles.formInput}
                    name="sku"
                    value={form.sku}
                    onChange={handleInputChange}
                    placeholder="MED-PARA-500"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Medicine Name *
                  </label>

                  <input
                    style={styles.formInput}
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    placeholder="Paracetamol 500mg"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Manufacturer
                  </label>

                  <input
                    style={styles.formInput}
                    name="manufacturer"
                    value={form.manufacturer}
                    onChange={handleInputChange}
                    placeholder="Manufacturer name"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Category
                  </label>

                  <input
                    style={styles.formInput}
                    name="category"
                    value={form.category}
                    onChange={handleInputChange}
                    placeholder="Pain Relief"
                    list="medicine-categories"
                  />

                  <datalist id="medicine-categories">
                    {categories.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Price (₹) *
                  </label>

                  <input
                    style={styles.formInput}
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleInputChange}
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Stock Quantity *
                  </label>

                  <input
                    style={styles.formInput}
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Expiry Date
                  </label>

                  <input
                    style={styles.formInput}
                    type="date"
                    name="expiryDate"
                    value={form.expiryDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Description
                  </label>

                  <input
                    style={styles.formInput}
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    placeholder="Medicine description"
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  marginTop: "28px",
                }}
              >
                <button
                  type="button"
                  onClick={closeModal}
                  style={{
                    ...styles.primaryButton,
                    background: "#e2e8f0",
                    color: "#334155",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...styles.primaryButton,
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  {saving
                    ? "Saving..."
                    : editingMedicine
                      ? "Update Medicine"
                      : "Add Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PharmacistDashboard;