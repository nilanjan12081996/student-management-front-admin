import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { addSidebar, getSidebarList } from "../../Reducer/SidebarSlice";
import { RxDashboard } from "react-icons/rx";
import {
  FiPlus,
  FiArrowLeft,
  FiLayers,
  FiRefreshCw,
  FiSearch,
  FiList,
} from "react-icons/fi";

const AddSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { addLoading, loading, sidebarList } = useSelector(
    (state) => state.sidebar || {}
  );

  const [formData, setFormData] = useState({
    name: "",
    shortName: "",
    parentId: "",
  });

  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch sidebar list on mount
  useEffect(() => {
    dispatch(getSidebarList({ force: true }));
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.name?.trim()) {
      errs.name = "Sidebar Name is required";
    }
    if (!formData.shortName?.trim()) {
      errs.shortName = "Sidebar ID / Short Name is required";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Defaults to 0 if parentId is empty or not a number
    const parsedParentId =
      !formData.parentId ||
      formData.parentId.trim() === "" ||
      isNaN(Number(formData.parentId))
        ? 0
        : Number(formData.parentId);

    const payload = {
      name: formData.name.trim(),
      shortName: formData.shortName.trim(),
      parentId: parsedParentId,
    };

    try {
      const resultAction = await dispatch(addSidebar(payload));

      if (addSidebar.fulfilled.match(resultAction)) {
        toast.success("Sidebar item added successfully!");
        setFormData({
          name: "",
          shortName: "",
          parentId: "",
        });
        // Auto refresh list
        dispatch(getSidebarList({ force: true }));
      } else {
        const errorMsg =
          resultAction?.payload?.message ||
          (resultAction?.payload?.error &&
          typeof resultAction.payload.error === "object"
            ? Object.values(resultAction.payload.error).join(", ")
            : null) ||
          "Failed to add sidebar item.";
        toast.error(errorMsg);
      }
    } catch (err) {
      toast.error(err?.message || "An unexpected error occurred.");
    }
  };

  const handleRefresh = () => {
    dispatch(getSidebarList({ force: true }));
    toast.info("Refreshing sidebar list...");
  };

  // Filtered list based on search term
  const filteredList = useMemo(() => {
    if (!Array.isArray(sidebarList)) return [];
    if (!searchTerm.trim()) return sidebarList;

    const term = searchTerm.toLowerCase();
    return sidebarList.filter((item) => {
      const name = (item.name || "").toLowerCase();
      const short = (item.shortName || item.short_name || "").toLowerCase();
      const id = String(item.id || "");
      return name.includes(term) || short.includes(term) || id.includes(term);
    });
  }, [sidebarList, searchTerm]);

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 bg-gray-50/50">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 transition duration-200"
            title="Go back"
          >
            <FiArrowLeft className="text-lg" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Sidebar Management
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Create and manage dynamic menu items for navigation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition duration-150 disabled:opacity-50"
            title="Refresh List"
          >
            <FiRefreshCw className={`text-sm ${loading ? "animate-spin text-[#536EFF]" : ""}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/add-subsidebar"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#536EFF] hover:text-[#4359e0] bg-white border border-gray-200 px-3 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition duration-150"
            title="Go to Add Sub Sidebar"
          >
            <FiLayers className="text-sm" />
            <span>Add Sub Sidebar</span>
          </Link>
        </div>
      </div>

      {/* Two Column Layout: Form + List Table */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Add Sidebar Form (4 cols on lg) */}
        <div className="lg:col-span-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6">
            <div className="flex items-center gap-2 pb-4 mb-5 border-b border-gray-100">
              <RxDashboard className="text-xl text-[#536EFF]" />
              <h2 className="text-lg font-semibold text-gray-800">
                Add New Sidebar
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Sidebar Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Sidebar Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Booking, Transport"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.name
                      ? "border-red-400 focus:ring-red-200"
                      : "border-gray-200 focus:border-[#536EFF] focus:ring-[#536EFF]/20"
                  } bg-white text-gray-900 transition duration-200 focus:outline-none focus:ring-2`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Sidebar ID / Short Name */}
              <div>
                <label
                  htmlFor="shortName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Sidebar Short Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="shortName"
                  name="shortName"
                  type="text"
                  value={formData.shortName}
                  onChange={handleChange}
                  placeholder="e.g. booking, transport"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                    errors.shortName
                      ? "border-red-400 focus:ring-red-200"
                      : "border-gray-200 focus:border-[#536EFF] focus:ring-[#536EFF]/20"
                  } bg-white text-gray-900 transition duration-200 focus:outline-none focus:ring-2`}
                />
                {errors.shortName ? (
                  <p className="mt-1 text-xs text-red-500">{errors.shortName}</p>
                ) : (
                  <p className="mt-1 text-xs text-gray-400">
                    Route key: /{formData.shortName || "example"}
                  </p>
                )}
              </div>

              {/* Parent ID */}
              <div>
                <label
                  htmlFor="parentId"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Parent ID
                </label>
                <input
                  id="parentId"
                  name="parentId"
                  type="text"
                  value={formData.parentId}
                  onChange={handleChange}
                  placeholder="0 for Top-level or Parent ID"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-gray-200 bg-white text-gray-900 transition duration-200 focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none"
                />
                <p className="mt-1 text-xs text-gray-400">
                  0 = Top-level menu, or enter ID for submenu.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={addLoading}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#536EFF] text-white text-sm font-medium hover:bg-[#4359e0] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition duration-200 shadow-sm"
                >
                  {addLoading ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FiPlus className="text-base" />
                      <span>Add Sidebar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFormData({ name: "", shortName: "", parentId: "" });
                    setErrors({});
                  }}
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 active:scale-[0.99] transition duration-200"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Sidebar List Table (8 cols on lg) */}
        <div className="lg:col-span-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
            {/* Table Header and Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-3">
              <div className="flex items-center gap-2">
                <FiList className="text-xl text-[#536EFF]" />
                <h2 className="text-lg font-semibold text-gray-800">
                  Sidebar Items
                </h2>
                <span className="ml-1.5 px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-[#536EFF]">
                  {sidebarList?.length || 0}
                </span>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="Search sidebar by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition"
                />
              </div>
            </div>

            {/* Table Body */}
            <div className="overflow-x-auto flex-1">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <svg
                    className="animate-spin h-8 w-8 text-[#536EFF] mb-3"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    ></path>
                  </svg>
                  <p className="text-sm">Loading sidebar items from backend...</p>
                </div>
              ) : filteredList.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 text-gray-400 mb-3">
                    <FiList className="text-xl" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    No sidebar items found
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                    {searchTerm
                      ? `No match found for "${searchTerm}". Try another search term.`
                      : "No sidebar items available in the backend database. Add one using the form on the left."}
                  </p>
                </div>
              ) : (
                <table className="w-full text-left text-xs text-gray-600 border-collapse">
                  <thead>
                    <tr className="bg-gray-50/80 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
                      <th className="py-3 px-3 rounded-l-lg">ID</th>
                      <th className="py-3 px-3">Name</th>
                      <th className="py-3 px-3">Short Name</th>
                      <th className="py-3 px-3">Parent</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3 rounded-r-lg">Route</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredList.map((item, index) => {
                      const id = item.id ?? item.sidebarId ?? index + 1;
                      const name = item.name || "-";
                      const short = item.shortName || item.short_name || "-";
                      const parent = item.parentId ?? item.parent_id ?? 0;
                      const isRoot = !parent || parent === 0 || parent === "0";

                      return (
                        <tr
                          key={id || index}
                          className="hover:bg-blue-50/30 transition duration-150"
                        >
                          <td className="py-3 px-3 font-semibold text-gray-900">
                            #{id}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-gray-800">
                              {name}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <code className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 font-mono text-[11px]">
                              {short}
                            </code>
                          </td>
                          <td className="py-3 px-3">
                            {isRoot ? (
                              <span className="text-gray-400">0 (None)</span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/50">
                                #{parent}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {isRoot ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-50 text-green-700">
                                Top Menu
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-purple-50 text-purple-700">
                                Submenu
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-gray-500 font-mono text-[11px]">
                            /{short}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddSidebar;
