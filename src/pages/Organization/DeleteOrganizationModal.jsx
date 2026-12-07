import { useState } from "react";
import { Modal } from "flowbite-react";
import { MdDelete } from "react-icons/md";
import { HiOutlineOfficeBuilding, HiOutlineMail, HiOutlineGlobeAlt } from "react-icons/hi";

const DeleteOrganizationModal = ({
  isOpen,
  onClose,
  organization,
  onDelete,
}) => {
  const [deleting, setDeleting] = useState(false);

  if (!organization) return null;

  const orgName = organization.name || organization.company_name || "this organization";
  const orgEmail = organization.email || organization.company_email || "-";
  const orgDomain = organization.domain || "-";

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (onDelete) {
        await onDelete(organization.id);
      }
      onClose();
    } catch (err) {
      console.error("Error deleting organization:", err);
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
            Delete Organization
          </h3>

          <p className="mb-4 text-xs text-gray-500">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-gray-800">"{orgName}"</span>?
            This action cannot be undone.
          </p>

          {/* Organization Details Card */}
          <div className="mb-5 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 text-left text-xs">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200/50">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#536EFF] flex items-center justify-center shrink-0">
                <HiOutlineOfficeBuilding className="text-base" />
              </div>
              <div>
                <span className="font-semibold text-gray-800 text-xs block">
                  {orgName}
                </span>
                <span className="text-[10px] text-gray-400">ID: #{organization.id}</span>
              </div>
            </div>

            <div className="space-y-1 text-gray-600 text-xs">
              <div className="flex items-center gap-2">
                <HiOutlineMail className="text-gray-400 text-xs shrink-0" />
                <span className="truncate">{orgEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <HiOutlineGlobeAlt className="text-gray-400 text-xs shrink-0" />
                <span className="font-mono text-[11px]">{orgDomain}</span>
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

export default DeleteOrganizationModal;
