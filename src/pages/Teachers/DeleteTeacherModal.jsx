import { useState } from "react";
import { Modal } from "flowbite-react";
import { MdDelete, MdSchool } from "react-icons/md";
import { HiOutlineMail, HiOutlinePhone, HiOutlineAcademicCap } from "react-icons/hi";

const DeleteTeacherModal = ({
  isOpen,
  onClose,
  teacher,
  onDelete,
  specializations = [],
}) => {
  const [deleting, setDeleting] = useState(false);

  if (!teacher) return null;

  const teacherName =
    teacher.name ||
    teacher.fullName ||
    teacher.full_name ||
    teacher.teacher_name ||
    "this faculty member";

  const email = teacher.email || teacher.teacher_email || "-";
  const phone = teacher.phone || teacher.mobile || "-";

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (onDelete) {
        await onDelete(teacher.id ?? teacher.teacher_id);
      }
      onClose();
    } catch (err) {
      console.error("Error deleting teacher:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal show={isOpen} size="md" onClose={onClose} popup>
      <Modal.Header />
      <Modal.Body>
        <div className="text-center px-2 pb-2">
          {/* Danger Icon */}
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-[#bf0300]">
            <MdDelete className="h-8 w-8" />
          </div>

          <h3 className="mb-2 text-lg font-bold text-gray-800">
            Delete Teacher
          </h3>

          <p className="mb-4 text-xs text-gray-500">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-gray-800">"{teacherName}"</span>?
            This action cannot be undone.
          </p>

          {/* Teacher Details Preview Card */}
          <div className="mb-5 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 text-left text-xs">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200/50">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-[#536EFF] flex items-center justify-center shrink-0">
                <MdSchool className="text-base" />
              </div>
              <div>
                <span className="font-semibold text-gray-800 text-xs block">
                  {teacherName}
                </span>
                <span className="text-[10px] text-gray-400">Faculty Member</span>
              </div>
            </div>

            <div className="space-y-1.5 text-gray-600 text-xs">
              <div className="flex items-center gap-2">
                <HiOutlineMail className="text-gray-400 text-xs shrink-0" />
                <span className="truncate">{email}</span>
              </div>
              <div className="flex items-center gap-2">
                <HiOutlinePhone className="text-gray-400 text-xs shrink-0" />
                <span>{phone}</span>
              </div>
              {specializations.length > 0 && (
                <div className="flex items-center gap-2">
                  <HiOutlineAcademicCap className="text-indigo-500 text-xs shrink-0" />
                  <span className="truncate">
                    {specializations.map((s) => s.name).join(", ")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="px-4 py-2 text-xs font-medium text-gray-600 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#bf0300] hover:bg-red-700 rounded-xl shadow-xs transition disabled:opacity-60"
            >
              {deleting ? (
                <span>Deleting...</span>
              ) : (
                <>
                  <MdDelete className="text-sm" />
                  <span>Yes, Delete</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DeleteTeacherModal;
