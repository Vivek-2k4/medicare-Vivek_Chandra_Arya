import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Pill,
  Search,
  Plus,
  Edit,
  Power,
  LogOut,
  Package,
  AlertTriangle,
  XCircle,
  Menu,
  X,
  Loader2,
  ClipboardList,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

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
  const [category, setCategory] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const emptyForm = {
    sku: "",
    name: "",
    manufacturer: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    expiryDate: "",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError("");

      const [medicineResponse, categoryResponse] = await Promise.all([
        api.get("/medicines", {
          params: { includeInactive: "true" },
        }),
        api.get("/medicines/categories"),
      ]);

      const medicineData = medicineResponse.data.data;
      const categoryData = categoryResponse.data.data;

      setMedicines(
        Array.isArray(medicineData)
          ? medicineData
          : medicineData?.medicines || []
      );

      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : categoryData?.categories || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load medicine inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
        setOrdersLoading(true);
        setError("");

        const response = await api.get("/pharmacist-dashboard/orders");

        setOrders(response.data.data?.orders || []);
    } catch (err) {
        setError(
        err.response?.data?.message || "Unable to load patient orders."
        );
    } finally {
        setOrdersLoading(false);
    }
  };

  const handleOrderStatusUpdate = async (orderId, status) => {
   if (status === "CANCELLED") {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order? Medicine stock will be restored."
    );

    if (!confirmed) return;
   }

  try {
    setUpdatingOrder(orderId);
    setError("");

    await api.patch(
      `/pharmacist-dashboard/orders/${orderId}/status`,
      { status }
    );

    await fetchOrders();

    if (status === "CANCELLED") {
      await fetchMedicines();
    }
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to update order status."
    );
  } finally {
    setUpdatingOrder(null);
  }
};

  useEffect(() => {
    fetchMedicines();
  }, []);

  const activeMedicines = medicines.filter((medicine) => medicine.isActive);

  const stats = useMemo(() => {
    return {
      total: activeMedicines.length,
      units: activeMedicines.reduce(
        (sum, medicine) => sum + Number(medicine.stock || 0),
        0
      ),
      low: activeMedicines.filter(
        (medicine) => medicine.stock > 0 && medicine.stock <= 10
      ).length,
      out: activeMedicines.filter((medicine) => medicine.stock === 0).length,
    };
  }, [medicines]);

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch =
      medicine.name.toLowerCase().includes(search.toLowerCase()) ||
      medicine.sku.toLowerCase().includes(search.toLowerCase()) ||
      (medicine.manufacturer || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      !category || medicine.category === category;

    const matchesStock =
      !stockFilter ||
      (stockFilter === "LOW" &&
        medicine.stock > 0 &&
        medicine.stock <= 10) ||
      (stockFilter === "OUT" && medicine.stock === 0) ||
      (stockFilter === "AVAILABLE" && medicine.stock > 10);

    const matchesStatus = showInactive || medicine.isActive;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStock &&
      matchesStatus
    );
  });

  const openAddModal = () => {
    setEditingMedicine(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (medicine) => {
    setEditingMedicine(medicine);
    setForm({
      sku: medicine.sku || "",
      name: medicine.name || "",
      manufacturer: medicine.manufacturer || "",
      description: medicine.description || "",
      price: medicine.price ?? "",
      stock: medicine.stock ?? "",
      category: medicine.category || "",
      expiryDate: medicine.expiryDate
        ? medicine.expiryDate.substring(0, 10)
        : "",
    });
    setShowModal(true);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        expiryDate: form.expiryDate || null,
      };

      if (editingMedicine) {
        await api.put(`/medicines/${editingMedicine.id}`, payload);
      } else {
        await api.post("/medicines", payload);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingMedicine(null);
      await fetchMedicines();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save medicine."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (medicine) => {
    const action = medicine.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this medicine?`)) {
      return;
    }

    try {
      await api.patch(`/medicines/${medicine.id}/status`);
      await fetchMedicines();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update medicine status."
      );
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
    flex: "1",
    minWidth: "170px",
  };

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dce5e8",
    borderRadius: "8px",
    outline: "none",
    fontSize: "14px",
    boxSizing: "border-box",
  };

  const buttonStyle = {
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
    fontWeight: "600",
  };

  return (
    <div style={styles.container}>
      <aside
        style={{
          ...styles.sidebar,
          display: mobileMenu ? "flex" : undefined,
        }}
      >
        <div style={styles.logo}>
          <Pill size={27} />
          <span>MediCare</span>
        </div>

        <p style={styles.sidebarLabel}>PHARMACY</p>

        <button
          style={styles.navButton(activeTab === "overview")}
          onClick={() => {
            setActiveTab("overview");
            setMobileMenu(false);
          }}
        >
          <LayoutDashboard size={19} />
          Overview
        </button>

        <button
          style={styles.navButton(activeTab === "inventory")}
          onClick={() => {
            setActiveTab("inventory");
            setMobileMenu(false);
          }}
        >
          <Package size={19} />
          Medicine Inventory
        </button>

        <button
         style={styles.navButton(activeTab === "orders")}
         onClick={() => {
            setActiveTab("orders");
            setMobileMenu(false);
            fetchOrders();
        }}
        >
         <ClipboardList size={19} />
          Patient Orders
        </button>

        <div style={styles.sidebarBottom}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {(user?.name || "P").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.name || "Pharmacist"}</strong>
              <small>Pharmacist</small>
            </div>
          </div>

          <button style={styles.logoutButton} onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <div
          style={styles.mobileOverlay}
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main style={styles.main}>
        <header style={styles.header}>
          <button
            style={styles.menuButton}
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            <Menu size={22} />
          </button>

          <div>
            <h2 style={styles.pageTitle}>
              {activeTab === "overview"
                ? "Dashboard Overview"
                : activeTab === "inventory"
                    ? "Medicine Inventory"
                    : "Patient Orders"}
            </h2>
            <p style={styles.subtitle}>
              Welcome back, {user?.name || "Pharmacist"}
            </p>
          </div>

          {activeTab === "inventory" && (
            <button style={styles.primaryButton} onClick={openAddModal}>
              <Plus size={18} />
              Add Medicine
            </button>
          )}
        </header>

        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={() => setError("")} style={styles.closeError}>
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div style={styles.loading}>
            <Loader2 size={30} />
            <p>Loading pharmacy data...</p>
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <>
                <div style={styles.statsGrid}>
                  <div style={cardStyle}>
                    <div style={styles.statIcon("#e0f7fa", "#087f91")}>
                      <Pill size={22} />
                    </div>
                    <p style={styles.statLabel}>Total Medicines</p>
                    <h2 style={styles.statNumber}>{stats.total}</h2>
                  </div>

                  <div style={cardStyle}>
                    <div style={styles.statIcon("#e8f5e9", "#2e7d32")}>
                      <Package size={22} />
                    </div>
                    <p style={styles.statLabel}>Available Stock Units</p>
                    <h2 style={styles.statNumber}>{stats.units}</h2>
                  </div>

                  <div style={cardStyle}>
                    <div style={styles.statIcon("#fff3e0", "#ef8c00")}>
                      <AlertTriangle size={22} />
                    </div>
                    <p style={styles.statLabel}>Low Stock</p>
                    <h2 style={styles.statNumber}>{stats.low}</h2>
                  </div>

                  <div style={cardStyle}>
                    <div style={styles.statIcon("#ffebee", "#d32f2f")}>
                      <XCircle size={22} />
                    </div>
                    <p style={styles.statLabel}>Out of Stock</p>
                    <h2 style={styles.statNumber}>{stats.out}</h2>
                  </div>
                </div>

                <section style={styles.section}>
                  <div style={styles.sectionHeader}>
                    <div>
                      <h3 style={styles.sectionTitle}>Recent Medicines</h3>
                      <p style={styles.subtitle}>
                        Recently added medicines in your inventory
                      </p>
                    </div>
                    <button
                      style={styles.textButton}
                      onClick={() => setActiveTab("inventory")}
                    >
                      View Inventory â†’
                    </button>
                  </div>

                  <MedicineTable
                    medicines={activeMedicines.slice(0, 5)}
                    onEdit={openEditModal}
                    onStatusChange={handleStatusChange}
                  />
                </section>
              </>
            )}

            {activeTab === "inventory" && (
              <section style={styles.section}>
                <div style={styles.filters}>
                  <div style={styles.searchBox}>
                    <Search size={18} color="#78909c" />
                    <input
                      style={styles.searchInput}
                      placeholder="Search by name, SKU or manufacturer..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    style={styles.filterSelect}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <select
                    style={styles.filterSelect}
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value)}
                  >
                    <option value="">All Stock</option>
                    <option value="AVAILABLE">Available</option>
                    <option value="LOW">Low Stock</option>
                    <option value="OUT">Out of Stock</option>
                  </select>
                </div>

                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={showInactive}
                    onChange={(e) => setShowInactive(e.target.checked)}
                  />
                  Show inactive medicines
                </label>

                <MedicineTable
                  medicines={filteredMedicines}
                  onEdit={openEditModal}
                  onStatusChange={handleStatusChange}
                />
              </section>
            )}

            {activeTab === "orders" && (
            <section style={styles.section}>
                <div style={styles.sectionHeader}>
                <div>
                    <h3 style={styles.sectionTitle}>Patient Orders</h3>
                    <p style={styles.subtitle}>
                    View and manage medicine orders placed by patients.
                    </p>
                </div>

                <button
                    style={styles.primaryButton}
                    onClick={fetchOrders}
                    disabled={ordersLoading}
                >
                    {ordersLoading ? "Refreshing..." : "Refresh Orders"}
                </button>
                </div>

                {ordersLoading ? (
                <div style={styles.loading}>
                    <Loader2 size={28} />
                    <p>Loading patient orders...</p>
                </div>
                ) : orders.length === 0 ? (
                <div style={styles.empty}>
                    <Package size={40} />
                    <h3>No Orders Yet</h3>
                    <p>Patient medicine orders will appear here.</p>
                </div>
                ) : (
                <div style={{ display: "grid", gap: "20px" }}>
                    {orders.map((order) => {
                    const nextStatuses = {
                        PENDING: ["CONFIRMED", "CANCELLED"],
                        CONFIRMED: ["PROCESSING", "CANCELLED"],
                        PROCESSING: ["SHIPPED", "CANCELLED"],
                        SHIPPED: ["DELIVERED"],
                        DELIVERED: [],
                        CANCELLED: [],
                    };

                    const statusColors = {
                        PENDING: "#fff3e0",
                        CONFIRMED: "#e3f2fd",
                        PROCESSING: "#f3e5f5",
                        SHIPPED: "#e0f7fa",
                        DELIVERED: "#e8f5e9",
                        CANCELLED: "#ffebee",
                    };

                    const actionLabels = {
                        CONFIRMED: "Confirm Order",
                        PROCESSING: "Start Processing",
                        SHIPPED: "Mark as Shipped",
                        DELIVERED: "Mark as Delivered",
                        CANCELLED: "Cancel Order",
                    };

                    return (
                        <div
                        key={order.id}
                        style={{
                            background: "#ffffff",
                            border: "1px solid #e5ecef",
                            borderRadius: "14px",
                            padding: "22px",
                            boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                        }}
                        >
                        {/* ORDER HEADER */}
                        <div
                            style={{
                            display: "flex",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginBottom: "18px",
                            }}
                        >
                            <div>
                            <strong>
                                Order #{order.id.slice(-8).toUpperCase()}
                            </strong>

                            <p style={styles.subtitle}>
                                {new Date(order.createdAt).toLocaleString("en-IN")}
                            </p>
                            </div>

                            <div
                            style={{
                                display: "flex",
                                gap: "8px",
                                flexWrap: "wrap",
                            }}
                            >
                            <span
                                style={{
                                padding: "7px 12px",
                                borderRadius: "20px",
                                background: statusColors[order.status] || "#eeeeee",
                                fontSize: "12px",
                                fontWeight: "700",
                                color: "#173c45",
                                }}
                            >
                                {order.status}
                            </span>

                            <span
                                style={{
                                padding: "7px 12px",
                                borderRadius: "20px",
                                background: "#f0f4f5",
                                fontSize: "12px",
                                fontWeight: "600",
                                }}
                            >
                                Payment: {order.paymentStatus}
                            </span>
                            </div>
                        </div>

                        {/* PATIENT DETAILS */}
                        <div
                            style={{
                            background: "#f7fafb",
                            padding: "15px",
                            borderRadius: "9px",
                            marginBottom: "18px",
                            }}
                        >
                            <strong>Patient Details</strong>

                            <p style={{ margin: "8px 0 4px" }}>
                            {order.user?.name || "Unknown Patient"}
                            </p>

                            <p style={styles.subtitle}>
                            {order.user?.email || "No email"}
                            </p>

                            <p style={styles.subtitle}>
                            {order.user?.phone || "No phone"}
                            </p>

                            <p style={styles.subtitle}>
                            Shipping: {order.shippingAddress}
                            </p>
                        </div>

                        {/* ORDERED MEDICINES */}
                        <h4 style={{ marginBottom: "12px" }}>
                            Ordered Medicines
                        </h4>

                        <div style={{ overflowX: "auto" }}>
                            <table style={styles.table}>
                            <thead>
                                <tr>
                                <th>Medicine</th>
                                <th>SKU</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Subtotal</th>
                                </tr>
                            </thead>

                            <tbody>
                                {order.items.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                    {item.medicine?.name || "Medicine"}
                                    </td>

                                    <td>{item.medicine?.sku || "â€”"}</td>

                                    <td>{item.quantity}</td>

                                    <td>
                                    â‚¹{Number(item.unitPrice).toFixed(2)}
                                    </td>

                                    <td>
                                    â‚¹
                                    {(
                                        Number(item.unitPrice) * item.quantity
                                    ).toFixed(2)}
                                    </td>
                                </tr>
                                ))}
                            </tbody>
                            </table>
                        </div>

                        {/* ORDER TOTAL */}
                        <div
                            style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            marginTop: "18px",
                            fontSize: "17px",
                            fontWeight: "700",
                            }}
                        >
                            Total: â‚¹{Number(order.totalAmount).toFixed(2)}
                        </div>

                        {/* STATUS ACTIONS */}
                        {nextStatuses[order.status]?.length > 0 && (
                            <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                flexWrap: "wrap",
                                marginTop: "20px",
                                paddingTop: "16px",
                                borderTop: "1px solid #edf1f3",
                            }}
                            >
                            {nextStatuses[order.status].map((status) => (
                                <button
                                key={status}
                                disabled={updatingOrder === order.id}
                                onClick={() =>
                                    handleOrderStatusUpdate(order.id, status)
                                }
                                style={{
                                    ...styles.actionButton,
                                    padding: "9px 14px",
                                    fontWeight: "600",
                                    borderRadius: "8px",
                                    background: "#087f91",
                                    color: "#ffffff",
                                    opacity:
                                    updatingOrder === order.id ? 0.6 : 1,
                                    cursor:
                                    updatingOrder === order.id
                                        ? "not-allowed"
                                        : "pointer",
                                }}
                                >
                                {updatingOrder === order.id
                                    ? "Updating..."
                                    : actionLabels[status]}
                                </button>
                            ))}
                            </div>
                        )}
                        </div>
                    );
                    })}
                </div>
                )}
            </section>
            )}
          </>
        )}
      </main>

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={{ margin: 0 }}>
                  {editingMedicine ? "Edit Medicine" : "Add New Medicine"}
                </h2>
                <p style={styles.subtitle}>
                  Enter the medicine details below.
                </p>
              </div>
              <button
                style={styles.iconButton}
                onClick={() => setShowModal(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                {[
                  ["sku", "SKU", true],
                  ["name", "Medicine Name", true],
                  ["manufacturer", "Manufacturer", false],
                  ["category", "Category", false],
                  ["price", "Price (â‚¹)", true],
                  ["stock", "Stock Quantity", true],
                  ["expiryDate", "Expiry Date", false],
                ].map(([name, label, required]) => (
                  <div key={name}>
                    <label style={styles.fieldLabel}>{label}</label>
                    <input
                      style={inputStyle}
                      name={name}
                      type={
                        name === "price"
                          ? "number"
                          : name === "stock"
                            ? "number"
                            : name === "expiryDate"
                              ? "date"
                              : "text"
                      }
                      min={name === "price" || name === "stock" ? "0" : undefined}
                      step={name === "price" ? "0.01" : undefined}
                      required={required}
                      value={form[name]}
                      onChange={handleFormChange}
                    />
                  </div>
                ))}

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={styles.fieldLabel}>Description</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: "85px", resize: "vertical" }}
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                  />
                </div>
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  style={{ ...buttonStyle, background: "#edf2f4", color: "#455a64" }}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={styles.primaryButton}
                >
                  {saving ? "Saving..." : editingMedicine ? "Update Medicine" : "Add Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MedicineTable({ medicines, onEdit, onStatusChange }) {
  if (!medicines.length) {
    return (
      <div style={styles.empty}>
        <Package size={35} color="#90a4ae" />
        <p>No medicines found.</p>
      </div>
    );
  }

  return (
    <div style={styles.tableWrapper}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th>Medicine</th>
            <th>SKU</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((medicine) => (
            <tr key={medicine.id}>
              <td>
                <strong>{medicine.name}</strong>
                <small style={styles.tableSubtext}>
                  {medicine.manufacturer || "No manufacturer"}
                </small>
              </td>
              <td>{medicine.sku}</td>
              <td>{medicine.category || "â€”"}</td>
              <td>â‚¹{Number(medicine.price).toFixed(2)}</td>
              <td>
                <span
                  style={styles.stockBadge(
                    medicine.stock === 0
                      ? "out"
                      : medicine.stock <= 10
                        ? "low"
                        : "available"
                  )}
                >
                  {medicine.stock}
                </span>
              </td>
              <td>
                <span style={styles.statusBadge(medicine.isActive)}>
                  {medicine.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    title="Edit medicine"
                    style={styles.actionButton}
                    onClick={() => onEdit(medicine)}
                  >
                    <Edit size={17} />
                  </button>
                  <button
                    title={medicine.isActive ? "Deactivate" : "Activate"}
                    style={styles.actionButton}
                    onClick={() => onStatusChange(medicine)}
                  >
                    <Power size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f7fb",
    fontFamily: "Arial, sans-serif",
    color: "#173c45",
  },
  sidebar: {
    width: "255px",
    minWidth: "255px",
    background: "#073b45",
    color: "white",
    padding: "25px 16px",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    zIndex: 5,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "23px",
    fontWeight: "bold",
    padding: "5px 12px 35px",
  },
  sidebarLabel: {
    fontSize: "11px",
    color: "#91b7bd",
    letterSpacing: "1.5px",
    padding: "0 12px",
  },
  navButton: (active) => ({
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 14px",
    border: "none",
    borderRadius: "9px",
    background: active ? "#0c6570" : "transparent",
    color: "white",
    textAlign: "left",
    cursor: "pointer",
    marginBottom: "8px",
    fontSize: "14px",
  }),
  sidebarBottom: { marginTop: "auto" },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "15px 8px",
    borderTop: "1px solid #315c64",
    fontSize: "13px",
  },
  avatar: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "#087f91",
    display: "grid",
    placeItems: "center",
    fontWeight: "bold",
    fontSize: "18px",
  },
  logoutButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    border: "none",
    background: "transparent",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "14px",
  },
  main: { flex: 1, padding: "30px 35px", minWidth: 0 },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "30px",
  },
  pageTitle: { margin: 0, fontSize: "25px" },
  subtitle: { margin: "7px 0 0", color: "#78909c", fontSize: "13px" },
  primaryButton: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#087f91",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "11px 16px",
    cursor: "pointer",
    fontWeight: "600",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "28px",
  },
  statIcon: (background, color) => ({
    width: "43px",
    height: "43px",
    borderRadius: "10px",
    display: "grid",
    placeItems: "center",
    background,
    color,
  }),
  statLabel: { color: "#78909c", fontSize: "13px", marginBottom: "8px" },
  statNumber: { margin: 0, fontSize: "27px" },
  section: {
    background: "white",
    borderRadius: "14px",
    padding: "23px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  sectionTitle: { margin: 0, fontSize: "18px" },
  textButton: {
    background: "none",
    border: "none",
    color: "#087f91",
    cursor: "pointer",
    fontWeight: "600",
  },
  filters: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "17px",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "0 12px",
    border: "1px solid #dce5e8",
    borderRadius: "8px",
    flex: "1",
    minWidth: "220px",
  },
  searchInput: {
    border: "none",
    outline: "none",
    padding: "11px 0",
    width: "100%",
    minWidth: 0,
  },
  filterSelect: {
    padding: "10px",
    border: "1px solid #dce5e8",
    borderRadius: "8px",
    background: "white",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#607d8b",
    fontSize: "13px",
    marginBottom: "18px",
  },
  tableWrapper: { width: "100%", overflowX: "auto" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },
  tableSubtext: {
    display: "block",
    color: "#90a4ae",
    marginTop: "5px",
    fontSize: "11px",
  },
  stockBadge: (type) => ({
    padding: "5px 9px",
    borderRadius: "20px",
    background:
      type === "out" ? "#ffebee" : type === "low" ? "#fff3e0" : "#e8f5e9",
    color:
      type === "out" ? "#c62828" : type === "low" ? "#e65100" : "#2e7d32",
  }),
  statusBadge: (active) => ({
    padding: "5px 9px",
    borderRadius: "20px",
    background: active ? "#e0f2f1" : "#eceff1",
    color: active ? "#00796b" : "#607d8b",
  }),
  actionButton: {
    border: "1px solid #dce5e8",
    background: "white",
    color: "#087f91",
    borderRadius: "6px",
    padding: "7px",
    cursor: "pointer",
  },
  empty: {
    padding: "45px",
    textAlign: "center",
    color: "#78909c",
  },
  loading: {
    display: "grid",
    placeItems: "center",
    padding: "100px",
    color: "#087f91",
  },
  error: {
    background: "#ffebee",
    color: "#c62828",
    padding: "13px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
  },
  closeError: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "inherit",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "grid",
    placeItems: "center",
    padding: "15px",
    zIndex: 10,
  },
  modal: {
    background: "white",
    borderRadius: "14px",
    padding: "25px",
    width: "100%",
    maxWidth: "650px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxSizing: "border-box",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "25px",
  },
  iconButton: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#607d8b",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "17px",
  },
  fieldLabel: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "7px",
    color: "#455a64",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "25px",
  },
  mobileOverlay: {
    display: "none",
  },
  menuButton: {
    display: "none",
    background: "none",
    border: "none",
    cursor: "pointer",
  },
};

export default PharmacistDashboard;
