import { useState } from "react";
import { Modal } from "flowbite-react";
import { MdDelete } from "react-icons/md";
import { HiOutlineMail, HiOutlinePhone } from "react-icons/hi";
import { PiStudentBold } from "react-icons/pi";

const DeleteStudentModal = ({ isOpen, onClose, student, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  if (!student) return null;

  const studentName =
    student.name ||
    student.studentName ||
    student.student_name ||
    student.fullName ||
    student.full_name ||
    (student.firstName || student.first_name
      ? `${student.firstName || student.first_name} ${
          student.lastName || student.last_name || ""
        }`.trim()
      : "this student");

  const email =
    student.email || student.studentEmail || student.student_email || "-";
  const phone =
    student.phone ||
    student.studentPhone ||
    student.student_phone ||
    student.mobile ||
    student.contactNo ||
    "-";

  const studentId =
    student.id ?? student.studentId ?? student.student_id ?? null;

  const handleDelete = async () => {
    if (studentId === null || studentId === undefined) return;
    setDeleting(true);
    try {
      if (onDelete) {
        const result = await onDelete(studentId);
        if (result !== false) {
          onClose();
        }
      } else {
        onClose();
      }
    } catch (err) {
      console.error("Error deleting student:", err);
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
            Delete Student
          </h3>

          <p className="mb-4 text-xs text-gray-500">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-gray-800">"{studentName}"</span>?
            This action cannot be undone.
          </p>

          {/* Student Details Preview Card */}
          <div className="mb-5 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 text-left text-xs">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200/50">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#536EFF] flex items-center justify-center shrink-0">
                <PiStudentBold className="text-base" />
              </div>
              <div>
                <span className="font-semibold text-gray-800 text-xs block">
                  {studentName}
                </span>
                <span className="text-[10px] text-gray-400">Student</span>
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

export default DeleteStudentModal;
