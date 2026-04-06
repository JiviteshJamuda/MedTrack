import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { apiRequest } from "../utils/api";
import { getStoredUser } from "../utils/auth";

function StatusBanner({ status }) {
  if (!status.message) {
    return null;
  }

  return (
    <p
      className={`rounded-xl px-4 py-3 text-sm ${
        status.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {status.message}
    </p>
  );
}

export default function InventoryPage() {
  const user = getStoredUser();
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [pageStatus, setPageStatus] = useState({ type: "", message: "" });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState({
    medicineName: "",
    stockQty: "",
    price: ""
  });
  const [editingMedicineId, setEditingMedicineId] = useState(null);
  const [editForm, setEditForm] = useState({
    stockQty: "",
    price: ""
  });
  const [savingMedicineId, setSavingMedicineId] = useState(null);

  async function loadMedicines() {
    try {
      setPageStatus({ type: "", message: "" });
      const result = await apiRequest("/api/inventory/medicines");
      setMedicines(result);
    } catch (error) {
      setPageStatus({
        type: "error",
        message: error.message || "Unable to load inventory."
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadMedicines();
  }, []);

  const filteredMedicines = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return medicines;
    }

    return medicines.filter((medicine) => medicine.medicine_name.toLowerCase().includes(query));
  }, [medicines, searchTerm]);

  function openEditRow(medicine) {
    setEditingMedicineId(medicine.medicine_id);
    setEditForm({
      stockQty: String(medicine.stock_qty),
      price: String(medicine.price)
    });
  }

  function closeEditRow() {
    setEditingMedicineId(null);
    setEditForm({
      stockQty: "",
      price: ""
    });
  }

  function handleAddChange(event) {
    const { name, value } = event.target;
    setAddForm((current) => ({ ...current, [name]: value }));
  }

  function handleEditChange(event) {
    const { name, value } = event.target;
    setEditForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAddSubmit(event) {
    event.preventDefault();
    setIsAdding(true);
    setPageStatus({ type: "", message: "" });

    try {
      const result = await apiRequest("/api/inventory/medicines", {
        method: "POST",
        body: JSON.stringify({
          medicineName: addForm.medicineName.trim(),
          stockQty: Number(addForm.stockQty),
          price: Number(addForm.price)
        })
      });

      setPageStatus({
        type: "success",
        message: result.message || "Medicine added successfully."
      });
      setAddForm({
        medicineName: "",
        stockQty: "",
        price: ""
      });
      setIsAddModalOpen(false);
      await loadMedicines();
    } catch (error) {
      setPageStatus({
        type: "error",
        message: error.message || "Unable to add medicine."
      });
    } finally {
      setIsAdding(false);
    }
  }

  async function handleEditSubmit(medicineId) {
    setSavingMedicineId(medicineId);
    setPageStatus({ type: "", message: "" });

    try {
      const result = await apiRequest(`/api/inventory/medicines/${medicineId}`, {
        method: "PATCH",
        body: JSON.stringify({
          stockQty: Number(editForm.stockQty),
          price: Number(editForm.price)
        })
      });

      setPageStatus({
        type: "success",
        message: result.message || "Medicine updated successfully."
      });
      closeEditRow();
      await loadMedicines();
    } catch (error) {
      setPageStatus({
        type: "error",
        message: error.message || "Unable to update medicine."
      });
    } finally {
      setSavingMedicineId(null);
    }
  }

  return (
    <DashboardLayout role={user?.role_name || "Admin"} title="Inventory">
      <div className="space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Medicine inventory</h3>
              <p className="mt-1 text-sm text-slate-500">
                Search medicines, track stock, update price levels, and spot low-stock items quickly.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
                placeholder="Search medicines"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <button
                className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
                type="button"
                onClick={() => setIsAddModalOpen(true)}
              >
                Add Medicine
              </button>
            </div>
          </div>

          <div className="mt-5">
            <StatusBanner status={pageStatus} />
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-6 py-4 font-semibold">Medicine</th>
                  <th className="px-6 py-4 font-semibold">Stock</th>
                  <th className="px-6 py-4 font-semibold">Price</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td className="px-6 py-8 text-slate-500" colSpan="5">
                      Loading inventory...
                    </td>
                  </tr>
                ) : null}
                {!isLoading && filteredMedicines.length === 0 ? (
                  <tr>
                    <td className="px-6 py-8 text-slate-500" colSpan="5">
                      No medicines matched your search, or the inventory table is empty.
                    </td>
                  </tr>
                ) : null}
                {!isLoading &&
                  filteredMedicines.map((medicine) => {
                    const isLowStock = Number(medicine.stock_qty) < 10;
                    const isEditing = editingMedicineId === medicine.medicine_id;

                    return (
                      <tr
                        key={medicine.medicine_id}
                        className={isLowStock ? "bg-red-50/80" : "border-t border-slate-100"}
                      >
                        <td className="px-6 py-4 font-medium text-slate-900">{medicine.medicine_name}</td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <input
                              className="w-24 rounded-lg border border-slate-200 px-3 py-2"
                              name="stockQty"
                              type="number"
                              min="0"
                              value={editForm.stockQty}
                              onChange={handleEditChange}
                            />
                          ) : (
                            medicine.stock_qty
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <input
                              className="w-28 rounded-lg border border-slate-200 px-3 py-2"
                              name="price"
                              type="number"
                              min="0"
                              step="0.01"
                              value={editForm.price}
                              onChange={handleEditChange}
                            />
                          ) : (
                            `Rs ${Number(medicine.price).toFixed(2)}`
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isLowStock ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {isLowStock ? "Low stock" : "Healthy"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-70"
                                  type="button"
                                  disabled={savingMedicineId === medicine.medicine_id}
                                  onClick={() => handleEditSubmit(medicine.medicine_id)}
                                >
                                  {savingMedicineId === medicine.medicine_id ? "Saving..." : "Save"}
                                </button>
                                <button
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
                                  type="button"
                                  onClick={closeEditRow}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                                type="button"
                                onClick={() => openEditRow(medicine)}
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {isAddModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-6">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">Add Medicine</h3>
                <p className="mt-1 text-sm text-slate-500">Create a new inventory entry.</p>
              </div>
              <button
                className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
                type="button"
                onClick={() => setIsAddModalOpen(false)}
              >
                Close
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleAddSubmit}>
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="medicineName"
                placeholder="Medicine name"
                value={addForm.medicineName}
                onChange={handleAddChange}
                required
              />
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="stockQty"
                type="number"
                min="0"
                placeholder="Current stock"
                value={addForm.stockQty}
                onChange={handleAddChange}
                required
              />
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                name="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={addForm.price}
                onChange={handleAddChange}
                required
              />

              <div className="flex justify-end gap-3">
                <button
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
                  type="submit"
                  disabled={isAdding}
                >
                  {isAdding ? "Adding..." : "Add Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
