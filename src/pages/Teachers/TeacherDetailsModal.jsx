import React from "react";
import { Modal } from "flowbite-react";
import {
  HiOutlineAcademicCap,
  HiOutlineOfficeBuilding,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineCalendar,
  HiOutlineGlobeAlt,
  HiOutlineInformationCircle,
} from "react-icons/hi";
import { MdSchool } from "react-icons/md";

const TeacherDetailsModal = ({
  isOpen,
  onClose,
  teacher,
  specializations = [],
  companies = [],
}) => {
  if (!teacher) return null;

  const name =
    teacher.name ||
    teacher.fullName ||
    teacher.full_name ||
    teacher.teacher_name ||
    (teacher.first_name
      ? `${teacher.first_name} ${teacher.last_name || ""}`
      : "Faculty Member");
  const email = teacher.email || teacher.teacher_email || "-";
  const phone = teacher.phone || teacher.mobile || "-";
  const isActive =
    teacher.status === 1 ||
    teacher.status === "1" ||
    teacher.status === true ||
    teacher.isActive === true;
  const createdAt =
    teacher.created_at ||
    teacher.createdAt ||
    teacher.join_date ||
    teacher.joining_date ||
    "-";

  return (
    <Modal show={isOpen} size="lg" onClose={onClose} popup>
      <Modal.Header />
      <Modal.Body>
        <div className="px-2 pb-2">
          {/* Top Header Card */}
          <div className="flex items-center gap-3.5 pb-4 mb-5 border-b border-gray-100">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#536EFF] flex items-center justify-center shrink-0">
              <MdSchool className="text-2xl" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-gray-900 truncate">
                {name}
              </h3>
              <p className="text-xs text-gray-500">
                Teacher Profile & Mapped Academic Information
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
            {/* Contact Information */}
            <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/60">
              <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <HiOutlineInformationCircle className="text-sm text-[#536EFF]" />
                Contact Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-gray-600">
                  <HiOutlineMail className="text-gray-400 text-sm shrink-0" />
                  <span className="font-medium text-gray-800 truncate">
                    {email}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <HiOutlinePhone className="text-gray-400 text-sm shrink-0" />
                  <span className="font-medium text-gray-800">{phone}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 sm:col-span-2">
                  <HiOutlineCalendar className="text-gray-400 text-sm shrink-0" />
                  <span>
                    Joined on:{" "}
                    <strong className="text-gray-800">
                      {createdAt.replace("T", " ")}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Specialisations Card (table: teacher_specialization_maps & specialization) */}
            <div className="p-3.5 rounded-xl border border-indigo-100/70 bg-indigo-50/30">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                  <HiOutlineAcademicCap className="text-base text-indigo-600" />
                  Specialisation(s)
                </h4>
                <span className="text-[10px] font-mono text-indigo-500 bg-indigo-100/60 px-2 py-0.5 rounded-md">
                  specialization
                </span>
              </div>

              {specializations.length === 0 ? (
                <div className="p-3 text-center bg-white/80 rounded-lg border border-dashed border-indigo-200">
                  <p className="text-xs text-gray-500">
                    No specialisations mapped to this teacher yet.
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {specializations.map((spec, idx) => (
                    <div
                      key={spec.id ? `${spec.id}-${idx}` : idx}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 shadow-2xs text-xs font-medium text-indigo-900"
                    >
                      <HiOutlineAcademicCap className="text-indigo-600 text-sm" />
                      <span>{spec.name}</span>
                      {spec.shortName && (
                        <span className="text-[10px] font-semibold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">
                          {spec.shortName}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Organizations / Companies Card (table: teacher_company_maps) */}
            <div className="p-3.5 rounded-xl border border-blue-100/70 bg-blue-50/30">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                  <HiOutlineOfficeBuilding className="text-base text-[#536EFF]" />
                  Mapped Organization / Company
                </h4>
                <span className="text-[10px] font-mono text-blue-500 bg-blue-100/60 px-2 py-0.5 rounded-md">
                  teacher_company_maps
                </span>
              </div>

              {companies.length === 0 ? (
                <div className="p-3 text-center bg-white/80 rounded-lg border border-dashed border-blue-200">
                  <p className="text-xs text-gray-500">
                    No company / organization mapped to this teacher yet.
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {companies.map((comp, idx) => (
                    <div
                      key={comp.id || idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-200 shadow-2xs text-xs font-medium text-gray-800"
                    >
                      <HiOutlineOfficeBuilding className="text-[#536EFF] text-sm" />
                      <span>{comp.name}</span>
                      {comp.domain && (
                        <span className="text-[10px] text-gray-400 font-mono flex items-center gap-0.5">
                          <HiOutlineGlobeAlt className="text-xs" />
                          {comp.domain}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer Action */}
          <div className="mt-5 pt-3.5 border-t border-gray-100 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-medium text-gray-600 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
            >
              Close
            </button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default TeacherDetailsModal;
