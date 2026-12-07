import React from "react";
import { Modal } from "flowbite-react";
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineCalendar,
  HiOutlineIdentification,
  HiOutlineLocationMarker,
  HiOutlineUser,
} from "react-icons/hi";
import { PiStudentBold } from "react-icons/pi";

const StudentDetailsModal = ({ isOpen, onClose, student }) => {
  if (!student) return null;

  const fullName =
    student.name ||
    student.studentName ||
    student.student_name ||
    student.fullName ||
    student.full_name ||
    (student.firstName || student.first_name
      ? `${student.firstName || student.first_name} ${
          student.lastName || student.last_name || ""
        }`.trim()
      : "Student");

  const email =
    student.email || student.studentEmail || student.student_email || "-";
  const phone =
    student.phone ||
    student.studentPhone ||
    student.student_phone ||
    student.mobile ||
    student.contactNo ||
    "-";

  const rollNo =
    student.rollNo ||
    student.roll_no ||
    student.rollNumber ||
    student.roll_number ||
    student.registrationNo ||
    student.regNo ||
    student.studentCode ||
    student.student_code ||
    "";

  const isActive =
    student.status === 1 ||
    student.status === "1" ||
    student.status === true ||
    String(student.status || "").toUpperCase() === "ACTIVE" ||
    student.isActive === true;

  const rawDate =
    student.createdAt ||
    student.created_at ||
    student.joiningDate ||
    student.joining_date ||
    student.admissionDate ||
    "-";
  const createdAt = rawDate !== "-" ? String(rawDate).replace("T", " ") : "-";

  const address =
    student.address ||
    [student.city, student.state, student.country].filter(Boolean).join(", ") ||
    "";

  const guardian =
    student.parentName ||
    student.parent_name ||
    student.guardianName ||
    student.fatherName ||
    "";

  const gender = student.gender || "";
  const dob = student.dob || student.dateOfBirth || student.date_of_birth || "";

  return (
    <Modal show={isOpen} size="lg" onClose={onClose} popup>
      <Modal.Header />
      <Modal.Body>
        <div className="px-2 pb-2">
          {/* Header */}
          <div className="flex items-center gap-3.5 pb-4 mb-5 border-b border-gray-100">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#536EFF] flex items-center justify-center shrink-0">
              <PiStudentBold className="text-2xl" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-gray-900 truncate">
                {fullName}
              </h3>
              <p className="text-xs text-gray-500">
                Student Profile & Enrollment Overview
              </p>
            </div>
            <div>
              {isActive ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                  Inactive
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {/* Contact Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2.5">
                <HiOutlineMail className="text-gray-400 text-base shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-gray-400 font-medium uppercase">
                    Email Address
                  </p>
                  <p className="text-xs font-semibold text-gray-800 truncate">
                    {email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <HiOutlinePhone className="text-gray-400 text-base shrink-0" />
                <div>
                  <p className="text-[11px] text-gray-400 font-medium uppercase">
                    Phone Number
                  </p>
                  <p className="text-xs font-semibold text-gray-800">{phone}</p>
                </div>
              </div>
            </div>

            {/* Extra Metadata Grid (if available) */}
            {(rollNo || gender || dob || guardian) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                {rollNo && (
                  <div className="flex items-center gap-2.5">
                    <HiOutlineIdentification className="text-gray-400 text-base shrink-0" />
                    <div>
                      <p className="text-[11px] text-gray-400 font-medium uppercase">
                        Roll / Reg No
                      </p>
                      <p className="text-xs font-semibold text-gray-800">
                        {rollNo}
                      </p>
                    </div>
                  </div>
                )}
                {guardian && (
                  <div className="flex items-center gap-2.5">
                    <HiOutlineUser className="text-gray-400 text-base shrink-0" />
                    <div>
                      <p className="text-[11px] text-gray-400 font-medium uppercase">
                        Parent / Guardian
                      </p>
                      <p className="text-xs font-semibold text-gray-800">
                        {guardian}
                      </p>
                    </div>
                  </div>
                )}
                {gender && (
                  <div className="flex items-center gap-2.5">
                    <HiOutlineUser className="text-gray-400 text-base shrink-0" />
                    <div>
                      <p className="text-[11px] text-gray-400 font-medium uppercase">
                        Gender
                      </p>
                      <p className="text-xs font-semibold text-gray-800 capitalize">
                        {gender}
                      </p>
                    </div>
                  </div>
                )}
                {dob && (
                  <div className="flex items-center gap-2.5">
                    <HiOutlineCalendar className="text-gray-400 text-base shrink-0" />
                    <div>
                      <p className="text-[11px] text-gray-400 font-medium uppercase">
                        Date of Birth
                      </p>
                      <p className="text-xs font-semibold text-gray-800">
                        {String(dob).split("T")[0]}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Address */}
            {address && (
              <div className="flex items-start gap-2.5 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                <HiOutlineLocationMarker className="text-gray-400 text-base shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-gray-400 font-medium uppercase">
                    Address
                  </p>
                  <p className="text-xs font-medium text-gray-700">{address}</p>
                </div>
              </div>
            )}

            {/* Joined Date Footer */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <HiOutlineCalendar className="text-gray-400" />
                Joined: <span className="font-mono">{createdAt}</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default StudentDetailsModal;
