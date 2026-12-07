import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getStudentList,
  addStudent,
  updateStudent,
  deleteStudent,
  addStudentItem,
  updateStudentItem,
  deleteStudentItem,
} from "../../Reducer/StudentSlice";
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineSearch,
  HiOutlineEye,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
} from "react-icons/hi";
import { PiStudentBold } from "react-icons/pi";
import { FiRefreshCw, FiArrowLeft, FiFilter, FiPlus } from "react-icons/fi";
import { BiSolidMessageSquareEdit } from "react-icons/bi";
import { MdDelete } from "react-icons/md";
import StudentDetailsModal from "./StudentDetailsModal";
import AddStudentModal from "./AddStudentModal";
import EditStudentModal from "./EditStudentModal";
import DeleteStudentModal from "./DeleteStudentModal";

const Students = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { studentList, totalRecords, loading, error } = useSelector(
    (state) => state.students || {}
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("ALL"); // ALL, ACTIVE, INACTIVE
  const [localData, setLocalData] = useState([]);

  // Modals state
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openDetailsModal, setOpenDetailsModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Fetch student list on mount or when dropdown filter changes
  useEffect(() => {
    dispatch(getStudentList({ force: true, filter: filterType }));
  }, [dispatch, filterType]);

  // Sync Redux studentList to localData
  useEffect(() => {
    if (Array.isArray(studentList)) {
      setLocalData(studentList);
    }
  }, [studentList]);

  const handleFilterChange = (e) => {
    setFilterType(e.target.value);
  };

  const handleRefresh = () => {
    dispatch(getStudentList({ force: true, filter: filterType }));
    toast.info("Refreshing student list...");
  };

  // Add Student handler
  const handleAddStudent = async (newStudent) => {
    try {
      const res = await dispatch(addStudent(newStudent));
      if (
        res?.meta?.requestStatus === "fulfilled" ||
        res?.payload?.status === true ||
        res?.payload?.statusCode === 200 ||
        res?.payload?.status_code === 200
      ) {
        toast.success(`Student "${newStudent.name}" added successfully!`);
        dispatch(getStudentList({ force: true, filter: filterType }));
        return true;
      } else {
        const status = res?.payload?.status;
        if (status === 404) {
          // Only apply local fallback if backend /student/add endpoint does not exist yet
          const tempStudent = {
            ...newStudent,
            id: `temp-${Date.now()}`,
            createdAt: new Date().toISOString().replace("T", " ").substring(0, 19),
          };
          setLocalData((prev) => [tempStudent, ...prev]);
          dispatch(addStudentItem(tempStudent));
          toast.info(
            `Student "${newStudent.name}" added locally (backend /student/add endpoint not configured yet).`
          );
          return true;
        }
        const errMsg =
          res?.payload?.rawMessage ||
          res?.payload?.message ||
          (typeof res?.payload === "string" ? res.payload : null) ||
          "Failed to add student. Please check input details.";
        toast.error(errMsg);
        return false;
      }
    } catch (err) {
      console.error("Add student error:", err);
      toast.error("Failed to add student.");
      return false;
    }
  };

  // Update Student handler
  const handleEditStudent = async (updatedStudent, explicitId = null) => {
    try {
      const targetId =
        explicitId ??
        updatedStudent.id ??
        updatedStudent.studentId ??
        updatedStudent.student_id;
      const res = await dispatch(
        updateStudent({ id: targetId, data: updatedStudent })
      );
      if (
        res?.meta?.requestStatus === "fulfilled" ||
        res?.payload?.status === true ||
        res?.payload?.statusCode === 200 ||
        res?.payload?.status_code === 200
      ) {
        toast.success(`Student "${updatedStudent.name}" updated successfully!`);
        dispatch(getStudentList({ force: true, filter: filterType }));
        return true;
      } else {
        const status = res?.payload?.status;
        if (status === 404) {
          setLocalData((prev) =>
            prev.map((item) =>
              String(item.id ?? item.studentId ?? item.student_id) ===
              String(targetId)
                ? { ...item, ...updatedStudent }
                : item
            )
          );
          dispatch(updateStudentItem({ id: targetId, ...updatedStudent }));
          toast.info(
            `Student "${updatedStudent.name}" updated locally (backend /student/update endpoint not configured yet).`
          );
          return true;
        }
        const errMsg =
          res?.payload?.rawMessage ||
          res?.payload?.message ||
          (typeof res?.payload === "string" ? res.payload : null) ||
          "Failed to update student.";
        toast.error(errMsg);
        return false;
      }
    } catch (err) {
      console.error("Update student error:", err);
      toast.error("Failed to update student.");
      return false;
    }
  };

  // Delete Student handler
  const handleDeleteStudent = async (studentId) => {
    try {
      const res = await dispatch(deleteStudent(studentId));
      if (
        res?.meta?.requestStatus === "fulfilled" ||
        res?.payload?.status === true ||
        res?.payload?.statusCode === 200 ||
        res?.payload?.status_code === 200
      ) {
        setLocalData((prev) =>
          prev.filter(
            (item) =>
              String(item.id ?? item.studentId ?? item.student_id) !==
              String(studentId)
          )
        );
        toast.success("Student deleted successfully!");
        dispatch(getStudentList({ force: true, filter: filterType }));
        return true;
      } else {
        const status = res?.payload?.status;
        if (status === 404 && String(studentId).startsWith("temp-")) {
          setLocalData((prev) =>
            prev.filter(
              (item) =>
                String(item.id ?? item.studentId ?? item.student_id) !==
                String(studentId)
            )
          );
          dispatch(deleteStudentItem(studentId));
          toast.success("Student deleted locally.");
          return true;
        }
        const errMsg =
          res?.payload?.rawMessage ||
          res?.payload?.message ||
          (typeof res?.payload === "string" ? res.payload : null) ||
          "Failed to delete student.";
        toast.error(errMsg);
        return false;
      }
    } catch (err) {
      console.error("Delete student error:", err);
      toast.error("Failed to delete student.");
      return false;
    }
  };

  // Helper: Normalize student display name
  const getStudentName = (item) => {
    if (!item) return "Student";
    return (
      item.name ||
      item.studentName ||
      item.student_name ||
      item.fullName ||
      item.full_name ||
      (item.firstName || item.first_name
        ? `${item.firstName || item.first_name} ${
            item.lastName || item.last_name || ""
          }`.trim()
        : "Student")
    );
  };

  // Helper: Check active status
  const isStudentActive = (item) => {
    return (
      item?.status === 1 ||
      item?.status === "1" ||
      item?.status === true ||
      String(item?.status || "").toUpperCase() === "ACTIVE" ||
      item?.isActive === 1 ||
      item?.isActive === "1" ||
      item?.isActive === true ||
      item?.is_active === 1 ||
      item?.is_active === "1" ||
      item?.is_active === true
    );
  };

  // Filtered list based on search
  const filteredList = useMemo(() => {
    return localData.filter((item) => {
      const term = searchTerm.toLowerCase().trim();
      const name = getStudentName(item).toLowerCase();
      const email = String(
        item.email || item.studentEmail || item.student_email || ""
      ).toLowerCase();
      const phone = String(
        item.phone ||
          item.studentPhone ||
          item.student_phone ||
          item.mobile ||
          item.contactNo ||
          ""
      ).toLowerCase();
      const roll = String(
        item.rollNo ||
          item.roll_no ||
          item.rollNumber ||
          item.registrationNo ||
          item.studentCode ||
          ""
      ).toLowerCase();

      return (
        !term ||
        name.includes(term) ||
        email.includes(term) ||
        phone.includes(term) ||
        roll.includes(term)
      );
    });
  }, [localData, searchTerm]);

  const handleOpenDetails = (student) => {
    setSelectedStudent(student);
    setOpenDetailsModal(true);
  };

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
            title="Go back"
          >
            <FiArrowLeft className="text-base" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                Students
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-[#536EFF] border border-blue-100">
                {localData.length || totalRecords} Total
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage registered students, contact details, and statuses.
            </p>
          </div>
        </div>

        {/* Action Controls: Add Student & Refresh */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#536EFF] hover:bg-[#4359e0] rounded-xl shadow-xs transition duration-150"
          >
            <FiPlus className="text-sm" />
            <span>Add Student</span>
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-2xs transition duration-150 disabled:opacity-50"
            title="Refresh List"
          >
            <FiRefreshCw
              className={`text-xs ${
                loading ? "animate-spin text-[#536EFF]" : ""
              }`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
        {/* Controls Toolbar: Search & Dropdown Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
            <input
              type="text"
              placeholder="Search by student name, email, phone, roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition duration-150"
            />
          </div>

          {/* Backend API Filter Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="student-filter-dropdown"
              className="text-xs text-gray-500 font-medium flex items-center gap-1 whitespace-nowrap"
            >
              <FiFilter className="text-xs text-[#536EFF]" />
              <span>Filter:</span>
            </label>
            <select
              id="student-filter-dropdown"
              value={filterType}
              onChange={handleFilterChange}
              className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-50/70 border border-gray-200 rounded-xl focus:bg-white focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition duration-150 cursor-pointer min-w-[155px]"
            >
              <option value="ALL">All Students</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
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
                Fetching students from database...
              </p>
            </div>
          ) : error && localData.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-50 text-red-500 mb-3">
                <PiStudentBold className="text-2xl" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800">
                Unable to load students
              </h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                {typeof error === "string"
                  ? error
                  : error?.message ||
                    "Please ensure the backend server is running and try again."}
              </p>
              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#536EFF] hover:bg-[#4359e0] rounded-xl transition"
              >
                <FiRefreshCw className="text-xs" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 text-gray-400 mb-3">
                <PiStudentBold className="text-2xl" />
              </div>
              <h3 className="text-sm font-semibold text-gray-800">
                No students found
              </h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                {searchTerm
                  ? `No records match "${searchTerm}". Try adjusting your search or filter.`
                  : "No student records available in the database."}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
                  <th className="py-3 px-4 rounded-l-xl">Student Name</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Created By Superadmin</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-center rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredList.map((item, index) => {
                  const id =
                    item.id ?? item.studentId ?? item.student_id ?? index + 1;
                  const name = getStudentName(item);
                  const rollNo =
                    item.rollNo ||
                    item.roll_no ||
                    item.rollNumber ||
                    item.registrationNo ||
                    item.studentCode ||
                    "";
                  const email =
                    item.email ||
                    item.studentEmail ||
                    item.student_email ||
                    "-";
                  const phone =
                    item.phone ||
                    item.studentPhone ||
                    item.student_phone ||
                    item.mobile ||
                    item.contactNo ||
                    "-";
                  const isActive = isStudentActive(item);

                  const rawCreatedBySuperadmin =
                    item.addedBySuperadmin ??
                    item.added_by_superadmin ??
                    item.addedBySuperAdmin ??
                    item.creted_by_superadmin ??
                    item.cretedBySuperadmin ??
                    item.created_by_superadmin ??
                    item.createdBySuperadmin ??
                    item.createdBySuperAdmin;

                  const rawDate =
                    item.createdAt ||
                    item.created_at ||
                    item.joiningDate ||
                    item.joining_date ||
                    item.admissionDate ||
                    "-";
                  const createdAt =
                    rawDate !== "-" ? String(rawDate).replace("T", " ") : "-";

                  return (
                    <tr
                      key={id}
                      className="hover:bg-blue-50/30 transition duration-150 group"
                    >
                      {/* Student Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#536EFF] flex items-center justify-center shrink-0">
                            <PiStudentBold className="text-lg" />
                          </div>
                          <div>
                            <span className="font-semibold text-gray-800 text-sm block">
                              {name}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {rollNo ? `Roll: ${rollNo}` : "Student"}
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
                              <span className="truncate max-w-[180px]">
                                {email}
                              </span>
                            </span>
                          )}
                          {phone !== "-" && (
                            <span className="flex items-center gap-1.5 text-gray-500">
                              <HiOutlinePhone className="text-gray-400 text-xs shrink-0" />
                              <span>{phone}</span>
                            </span>
                          )}
                          {email === "-" && phone === "-" && (
                            <span className="text-gray-400 italic">-</span>
                          )}
                        </div>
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

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                        <span className="font-mono text-[11px]">
                          {createdAt}
                        </span>
                      </td>

                      {/* Actions: View Details & Edit */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(item)}
                            title="View Student Details"
                            className="p-1.5 rounded-lg text-[#536EFF] hover:bg-blue-50 transition duration-150"
                          >
                            <HiOutlineEye className="text-base" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudent(item);
                              setOpenEditModal(true);
                            }}
                            title="Edit Student"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition duration-150"
                          >
                            <BiSolidMessageSquareEdit className="text-base" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudent(item);
                              setOpenDeleteModal(true);
                            }}
                            title="Delete Student"
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition duration-150"
                          >
                            <MdDelete className="text-base" />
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

      {/* Add Student Modal */}
      <AddStudentModal
        isOpen={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onAdd={handleAddStudent}
      />

      {/* Edit Student Modal */}
      {selectedStudent && (
        <EditStudentModal
          isOpen={openEditModal}
          onClose={() => {
            setOpenEditModal(false);
            setSelectedStudent(null);
          }}
          student={selectedStudent}
          onUpdate={handleEditStudent}
        />
      )}

      {/* Delete Student Modal */}
      {selectedStudent && (
        <DeleteStudentModal
          isOpen={openDeleteModal}
          onClose={() => {
            setOpenDeleteModal(false);
            setSelectedStudent(null);
          }}
          student={selectedStudent}
          onDelete={handleDeleteStudent}
        />
      )}

      {/* Student Details Modal */}
      {selectedStudent && (
        <StudentDetailsModal
          isOpen={openDetailsModal}
          onClose={() => {
            setOpenDetailsModal(false);
            setSelectedStudent(null);
          }}
          student={selectedStudent}
        />
      )}
    </div>
  );
};

export default Students;
