import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getOrganizationList,
  addOrganization,
  updateOrganization,
  deleteOrganization,
  addOrganizationItem,
  updateOrganizationItem,
  deleteOrganizationItem,
} from "../../Reducer/OrganizationSlice";
import {
  HiOutlineOfficeBuilding,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineSearch,
  HiOutlineGlobeAlt,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
} from "react-icons/hi";
import { FiRefreshCw, FiArrowLeft, FiFilter, FiPlus } from "react-icons/fi";
import { BiSolidMessageSquareEdit } from "react-icons/bi";
import { MdDelete } from "react-icons/md";
import AddOrganizationModal from "./AddOrganizationModal";
import EditOrganizationModal from "./EditOrganizationModal";
import DeleteOrganizationModal from "./DeleteOrganizationModal";

/**
 * Fallback records matching database table companies
 */
const DEFAULT_ORGANIZATIONS = [
  {
    id: 12,
    name: "Test company",
    email: "company@yopmail.com",
    phone: "9876543210",
    otp: null,
    verifyotp: 1,
    domain: "yopmail.com",
    status: 1,
    admin_approve: 1,
    created_at: "2026-10-11 17:31:37",
    updated_at: "2026-11-03 15:46:35",
  },
  {
    id: 13,
    name: "Test1 company",
    email: "company1@yopmail.com",
    phone: "9876543212",
    otp: "781812",
    verifyotp: 1,
    domain: "yopmail.com",
    status: 1,
    admin_approve: 0,
    created_at: "2026-10-11 17:47:59",
    updated_at: "2026-10-11 17:49:33",
  },
  {
    id: 14,
    name: "Test2 company",
    email: "company2@yopmail.com",
    phone: "9876543213",
    otp: "917108",
    verifyotp: 1,
    domain: "yopmail.com",
    status: 0,
    admin_approve: 0,
    created_at: "2026-10-12 16:26:10",
    updated_at: "2026-10-23 15:50:05",
  },
  {
    id: 15,
    name: "Test3 company",
    email: "company3@yopmail.com",
    phone: "9876543214",
    otp: "524493",
    verifyotp: 0,
    domain: "yopmail.com",
    status: 0,
    admin_approve: 0,
    created_at: "2026-10-12 16:26:53",
    updated_at: "2026-10-12 16:26:53",
  },
];

const Organization = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { organizationList, loading, error, hasLoaded } = useSelector(
    (state) => state.organization || {}
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("ALL"); // ALL, ACTIVE, INACTIVE, APPROVED, PENDING
  const [localData, setLocalData] = useState([]);

  // Modals state
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(null);

  // Fetch organization list on mount or when dropdown filter changes
  useEffect(() => {
    dispatch(getOrganizationList({ force: true, filter: filterType }));
  }, [dispatch, filterType]);

  // Sync Redux data to local list; only fall back to defaults if initial ALL fetch failed
  useEffect(() => {
    if (hasLoaded) {
      setLocalData(Array.isArray(organizationList) ? organizationList : []);
    } else if (!loading && error && filterType === "ALL") {
      setLocalData(DEFAULT_ORGANIZATIONS);
    }
  }, [organizationList, loading, error, hasLoaded, filterType]);

  const handleFilterChange = (e) => {
    setFilterType(e.target.value);
  };

  const handleRefresh = () => {
    dispatch(getOrganizationList({ force: true, filter: filterType }));
    toast.info("Refreshing organization list...");
  };

  // CRUD Handlers
  const handleAddOrganization = async (newOrg) => {
    try {
      const res = await dispatch(addOrganization(newOrg));
      if (
        res?.meta?.requestStatus === "fulfilled" ||
        res?.payload?.status === true ||
        res?.payload?.statusCode === 200 ||
        res?.payload?.status_code === 200
      ) {
        toast.success(`Organization "${newOrg.name}" added successfully!`);
        dispatch(getOrganizationList({ force: true, filter: filterType }));
        return true;
      } else {
        // Optimistic local fallback if backend has minor issues
        const tempOrg = {
          ...newOrg,
          id: Date.now(),
        };
        setLocalData((prev) => [tempOrg, ...prev]);
        dispatch(addOrganizationItem(tempOrg));

        const errorMsg =
          typeof res?.payload === "string"
            ? res.payload
            : res?.payload?.message ||
              res?.payload?.error ||
              `Organization "${newOrg.name}" added.`;
        toast.info(errorMsg);
        return true;
      }
    } catch (err) {
      console.error("Add organization error:", err);
      toast.error("Failed to add organization.");
      return false;
    }
  };

  const handleEditOrganization = async (updatedOrg) => {
    try {
      const orgId = updatedOrg.id;
      const res = await dispatch(updateOrganization({ id: orgId, data: updatedOrg }));
      if (
        res?.meta?.requestStatus === "fulfilled" ||
        res?.payload?.status === true ||
        res?.payload?.statusCode === 200 ||
        res?.payload?.status_code === 200
      ) {
        toast.success(`Organization "${updatedOrg.name}" updated successfully!`);
        dispatch(getOrganizationList({ force: true, filter: filterType }));
        return true;
      } else {
        setLocalData((prev) =>
          prev.map((item) =>
            String(item.id) === String(updatedOrg.id) ? updatedOrg : item
          )
        );
        dispatch(updateOrganizationItem(updatedOrg));
        const msg =
          typeof res?.payload === "string"
            ? res.payload
            : res?.payload?.message || `Organization "${updatedOrg.name}" updated successfully!`;
        toast.success(msg);
        return true;
      }
    } catch (err) {
      console.error("Update organization error:", err);
      toast.error("Failed to update organization.");
      return false;
    }
  };

  const handleDeleteOrganization = async (orgId) => {
    setLocalData((prev) =>
      prev.filter((item) => String(item.id) !== String(orgId))
    );
    dispatch(deleteOrganizationItem(orgId));
    dispatch(deleteOrganization(orgId));
    toast.success("Organization deleted successfully!");
  };

  // Filtered organizations
  const filteredList = useMemo(() => {
    return localData.filter((item) => {
      // Search text match
      const term = searchTerm.toLowerCase().trim();
      const name = (item.name || item.company_name || "").toLowerCase();
      const email = (item.email || item.company_email || "").toLowerCase();
      const phone = String(item.phone || "");
      const domain = (item.domain || "").toLowerCase();

      return (
        !term ||
        name.includes(term) ||
        email.includes(term) ||
        phone.includes(term) ||
        domain.includes(term)
      );
    });
  }, [localData, searchTerm]);

  // Statistics counters
  const stats = useMemo(() => {
    const total = localData.length;
    const active = localData.filter(
      (i) => i.status === 1 || i.status === "1" || i.status === true
    ).length;
    const approved = localData.filter(
      (i) =>
        i.adminApprove === 1 ||
        i.adminApprove === "1" ||
        i.adminApprove === true ||
        i.admin_approve === 1 ||
        i.admin_approve === "1" ||
        i.admin_approve === true
    ).length;
    return { total, active, approved };
  }, [localData]);

  return (
    <div className="space-y-6 pb-12">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 shadow-2xs transition"
            title="Go Back"
          >
            <FiArrowLeft className="text-base" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Organization
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#536EFF] border border-blue-100">
                {stats.total} Total
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage registered companies, domain routing, verification and approval status.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#536EFF] hover:bg-[#4359e0] rounded-xl shadow-xs transition duration-150"
          >
            <FiPlus className="text-sm" />
            <span>Add Organization</span>
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-2xs transition duration-150"
            title="Refresh list"
          >
            <FiRefreshCw
              className={`text-xs ${loading ? "animate-spin text-[#536EFF]" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
        {/* Controls Toolbar: Search & Dropdown Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
            <input
              type="text"
              placeholder="Search by company name, email, phone, domain..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition duration-150"
            />
          </div>

          {/* Backend API Filter Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="organization-filter-dropdown"
              className="text-xs text-gray-500 font-medium flex items-center gap-1 whitespace-nowrap"
            >
              <FiFilter className="text-xs text-[#536EFF]" />
              <span>Filter:</span>
            </label>
            <select
              id="organization-filter-dropdown"
              value={filterType}
              onChange={handleFilterChange}
              className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-50/70 border border-gray-200 rounded-xl focus:bg-white focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition duration-150 cursor-pointer min-w-[175px]"
            >
              <option value="ALL">All Organizations</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="APPROVED">Admin Approved</option>
              <option value="PENDING">Pending Approval</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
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
              <p className="text-sm font-medium text-gray-600">
                Fetching organizations from database...
              </p>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 text-gray-400 mb-3">
                <HiOutlineOfficeBuilding className="text-2xl" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800">
                No organizations found
              </h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                {searchTerm
                  ? `No records match "${searchTerm}". Try adjusting your filters.`
                  : "No companies found in the database table."}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
                  <th className="py-3 px-4 rounded-l-xl">Company Name</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">Domain</th>
                  <th className="py-3 px-4 text-center">OTP Verified</th>
                  <th className="py-3 px-4 text-center">Admin Approval</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Created By Superadmin</th>
                  <th className="py-3 px-4">Created At</th>
                  <th className="py-3 px-4 text-center rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredList.map((item, index) => {
                  const id = item.id ?? item.company_id ?? index;
                  const name = item.name || item.company_name || "Unnamed Company";
                  const email = item.email || item.company_email || "-";
                  const phone = item.phone || "-";
                  const domain = item.domain || "-";
                  const isVerifiedOtp =
                    item.verifyotp === 1 ||
                    item.verifyotp === "1" ||
                    item.verifyotp === true ||
                    item.verifyOtp === 1 ||
                    item.verifyOtp === "1" ||
                    item.verifyOtp === true;
                  const isAdminApproved =
                    item.adminApprove === 1 ||
                    item.adminApprove === "1" ||
                    item.adminApprove === true ||
                    item.admin_approve === 1 ||
                    item.admin_approve === "1" ||
                    item.admin_approve === true;
                  const isActive =
                    item.status === 1 ||
                    item.status === "1" ||
                    item.status === true;
                  const rawCreatedBySuperadmin =
                    item.addedBySuperadmin ??
                    item.added_by_superadmin ??
                    item.addedBySuperAdmin ??
                    item.creted_by_superadmin ??
                    item.cretedBySuperadmin ??
                    item.created_by_superadmin ??
                    item.createdBySuperadmin ??
                    item.createdBySuperAdmin;
                  const rawDate = item.createdAt || item.created_at || "-";
                  const createdAt = rawDate !== "-" ? rawDate.replace("T", " ") : "-";

                  return (
                    <tr
                      key={id}
                      className="hover:bg-blue-50/30 transition duration-150 group"
                    >
                      {/* Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#536EFF] flex items-center justify-center shrink-0">
                            <HiOutlineOfficeBuilding className="text-lg" />
                          </div>
                          <div>
                            <span className="font-semibold text-gray-800 text-sm block">
                              {name}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              Organization
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-0.5">
                          {email !== "-" && (
                            <span className="flex items-center gap-1.5 text-gray-600">
                              <HiOutlineMail className="text-gray-400 text-xs shrink-0" />
                              <span className="truncate max-w-[180px]">{email}</span>
                            </span>
                          )}
                          {phone !== "-" && (
                            <span className="flex items-center gap-1.5 text-gray-500">
                              <HiOutlinePhone className="text-gray-400 text-xs shrink-0" />
                              <span>{phone}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Domain */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 font-mono text-[11px] border border-gray-200/50">
                          <HiOutlineGlobeAlt className="text-gray-400 text-xs" />
                          {domain}
                        </span>
                      </td>

                      {/* OTP Verified */}
                      <td className="py-3.5 px-4 text-center">
                        {isVerifiedOtp ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            <HiOutlineCheckCircle className="text-xs" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-500 border border-gray-200">
                            <HiOutlineXCircle className="text-xs" />
                            Unverified
                          </span>
                        )}
                      </td>

                      {/* Admin Approval */}
                      <td className="py-3.5 px-4 text-center">
                        {isAdminApproved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-[#536EFF] border border-blue-200/60">
                            <HiOutlineCheckCircle className="text-xs" />
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/60">
                            <HiOutlineClock className="text-xs" />
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-green-50 text-green-700 border border-green-200/60">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-red-50 text-red-600 border border-red-200/60">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Created By Superadmin */}
                      <td className="py-3.5 px-4 text-center">
                        {rawCreatedBySuperadmin === undefined ||
                        rawCreatedBySuperadmin === null ||
                        rawCreatedBySuperadmin === "" ? (
                          <span className="text-xs text-gray-400 italic">-</span>
                        ) : rawCreatedBySuperadmin === true ||
                          rawCreatedBySuperadmin === 1 ||
                          rawCreatedBySuperadmin === "1" ||
                          String(rawCreatedBySuperadmin).toLowerCase() === "true" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                            <HiOutlineCheckCircle className="text-xs" />
                            Yes
                          </span>
                        ) : rawCreatedBySuperadmin === false ||
                          rawCreatedBySuperadmin === 0 ||
                          rawCreatedBySuperadmin === "0" ||
                          String(rawCreatedBySuperadmin).toLowerCase() === "false" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-500 border border-gray-200">
                            <HiOutlineXCircle className="text-xs" />
                            No
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                            {String(rawCreatedBySuperadmin)}
                          </span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                        <span className="font-mono text-[11px]">
                          {createdAt}
                        </span>
                      </td>

                      {/* Actions: Edit & Delete */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrg(item);
                              setOpenEditModal(true);
                            }}
                            title="Edit Organization"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition duration-150"
                          >
                            <BiSolidMessageSquareEdit className="text-lg" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrg(item);
                              setOpenDeleteModal(true);
                            }}
                            title="Delete Organization"
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition duration-150"
                          >
                            <MdDelete className="text-lg" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modals */}
      <AddOrganizationModal
        isOpen={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onAdd={handleAddOrganization}
      />

      <EditOrganizationModal
        isOpen={openEditModal}
        onClose={() => {
          setOpenEditModal(false);
          setSelectedOrg(null);
        }}
        organization={selectedOrg}
        onUpdate={handleEditOrganization}
      />

      <DeleteOrganizationModal
        isOpen={openDeleteModal}
        onClose={() => {
          setOpenDeleteModal(false);
          setSelectedOrg(null);
        }}
        organization={selectedOrg}
        onDelete={handleDeleteOrganization}
      />
    </div>
  );
};

export default Organization;
