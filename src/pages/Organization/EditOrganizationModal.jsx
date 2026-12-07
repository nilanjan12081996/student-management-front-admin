import { useEffect, useState } from "react";
import { Modal } from "flowbite-react";
import { useForm } from "react-hook-form";
import {
  HiOutlineOfficeBuilding,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineGlobeAlt,
} from "react-icons/hi";
import { BiSolidMessageSquareEdit } from "react-icons/bi";

const EditOrganizationModal = ({ isOpen, onClose, organization, onUpdate }) => {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      domain: "",
    },
  });

  // Pre-fill form when organization changes or modal opens
  useEffect(() => {
    if (organization) {
      reset({
        name: organization.name || organization.company_name || "",
        email: organization.email || organization.company_email || "",
        phone: organization.phone || organization.mobile || "",
        domain: organization.domain || "",
      });
    }
  }, [organization, reset]);

  const onSubmit = async (data) => {
    if (!organization) return;
    setSubmitting(true);

    const updatedOrg = {
      ...organization,
      name: data.name.trim(),
      company_name: data.name.trim(),
      companyName: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      company_email: data.email.trim().toLowerCase(),
      companyEmail: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      mobile: data.phone.trim(),
      domain: data.domain.trim() || organization.domain || "yopmail.com",
      status: organization.status ?? 1,
      adminApprove: organization.adminApprove ?? organization.admin_approve ?? 1,
      admin_approve: organization.adminApprove ?? organization.admin_approve ?? 1,
      verifyotp: organization.verifyotp ?? organization.verifyOtp ?? 1,
      verifyOtp: organization.verifyotp ?? organization.verifyOtp ?? 1,
      updatedAt: new Date().toISOString().replace("T", " ").substring(0, 19),
      updated_at: new Date().toISOString().replace("T", " ").substring(0, 19),
    };

    try {
      if (onUpdate) {
        const result = await onUpdate(updatedOrg);
        if (result !== false) {
          onClose();
        }
      } else {
        onClose();
      }
    } catch (err) {
      console.error("Error updating organization:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal show={isOpen} size="lg" onClose={handleClose} popup>
      <Modal.Header />
      <Modal.Body>
        <div className="px-2 pb-2">
          {/* Header */}
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#536EFF] flex items-center justify-center shrink-0">
              <BiSolidMessageSquareEdit className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Edit Organization
              </h3>
              <p className="text-xs text-gray-500">
                Modify existing organization details, approvals, and status.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Organization Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Company / Organization Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <HiOutlineOfficeBuilding className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                <input
                  type="text"
                  placeholder="e.g. Acme Corporation"
                  {...register("name", { required: "Organization name is required" })}
                  className={`w-full pl-10 pr-3 py-2 text-xs rounded-xl border ${
                    errors.name ? "border-red-400 focus:ring-red-200" : "border-gray-200"
                  } focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition`}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-[11px] text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Email & Phone Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                  <input
                    type="email"
                    placeholder="contact@company.com"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address",
                      },
                    })}
                    className={`w-full pl-10 pr-3 py-2 text-xs rounded-xl border ${
                      errors.email ? "border-red-400 focus:ring-red-200" : "border-gray-200"
                    } focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <HiOutlinePhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                  <input
                    type="text"
                    placeholder="e.g. 9876543210"
                    {...register("phone", { required: "Phone number is required" })}
                    className={`w-full pl-10 pr-3 py-2 text-xs rounded-xl border ${
                      errors.phone ? "border-red-400 focus:ring-red-200" : "border-gray-200"
                    } focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.phone.message}</p>
                )}
              </div>
            </div>

            {/* Domain */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Domain
              </label>
              <div className="relative">
                <HiOutlineGlobeAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
                <input
                  type="text"
                  placeholder="e.g. yopmail.com or company.com"
                  {...register("domain")}
                  className="w-full pl-10 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-[#536EFF] focus:ring-2 focus:ring-[#536EFF]/20 focus:outline-none transition"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-gray-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-medium text-gray-600 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#536EFF] hover:bg-[#4359e0] rounded-xl shadow-xs transition disabled:opacity-60"
              >
                {submitting ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <BiSolidMessageSquareEdit className="text-sm" />
                    <span>Update Organization</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default EditOrganizationModal;
