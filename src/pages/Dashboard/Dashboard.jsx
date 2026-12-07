import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaChalkboardTeacher, FaGraduationCap } from "react-icons/fa";
import { HiOfficeBuilding } from "react-icons/hi";
import { FiRefreshCw } from "react-icons/fi";
import {
  dashboardCards,
  fetchTeacherStatusCounts,
} from "../../Reducer/DashBoardSlice";
import TeacherStatusPieChart from "../../components/TeacherStatusPieChart";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    counts,
    dashboardData,
    loading,
    error,
    message,
    teacherStatus,
    teacherStatusLoading,
  } = useSelector((state) => state?.dash || {});

  useEffect(() => {
    dispatch(dashboardCards());
    dispatch(fetchTeacherStatusCounts());
  }, [dispatch]);

  const totalStudents =
    counts?.totalStudents ??
    dashboardData?.data?.totalStudents ??
    dashboardData?.totalStudents ??
    0;

  const totalTeachers =
    counts?.totalTeachers ??
    dashboardData?.data?.totalTeachers ??
    dashboardData?.totalTeachers ??
    0;

  const totalCompanies =
    counts?.totalCompanies ??
    dashboardData?.data?.totalCompanies ??
    dashboardData?.totalCompanies ??
    0;

  const statCards = [
    {
      id: "students",
      label: "Students",
      count: totalStudents,
      route: "/students",
      gradient: "linear-gradient(135deg, #F98B45 0%, #FFB47B 100%)",
      shadow: "0 14px 28px -8px rgba(249, 139, 69, 0.42)",
      iconColor: "#F98B45",
      Icon: FaGraduationCap,
    },
    {
      id: "teachers",
      label: "Teachers",
      count: totalTeachers,
      route: "/teachers",
      gradient: "linear-gradient(135deg, #6F63E6 0%, #9E95F5 100%)",
      shadow: "0 14px 28px -8px rgba(111, 99, 230, 0.42)",
      iconColor: "#6F63E6",
      Icon: FaChalkboardTeacher,
    },
    {
      id: "organisation",
      label: "Organisation",
      count: totalCompanies,
      route: "/organization",
      gradient: "linear-gradient(135deg, #00A8D6 0%, #26D7F0 100%)",
      shadow: "0 14px 28px -8px rgba(0, 168, 214, 0.42)",
      iconColor: "#00A8D6",
      Icon: HiOfficeBuilding,
    },
  ];

  return (
    <div className="wrapper_area my-0 mx-auto px-0">
      <div className="min-h-[calc(100vh-140px)]">
        {error && !loading && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{message || "Failed to load dashboard counts."}</span>
            <button
              type="button"
              onClick={() => {
                dispatch(dashboardCards());
                dispatch(fetchTeacherStatusCounts());
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-red-700 shadow-sm hover:bg-red-100 transition-colors"
            >
              <FiRefreshCw className="text-sm" />
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statCards.map(({ id, label, count, route, gradient, shadow, iconColor, Icon }) => (
            <div
              key={id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(route)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(route);
                }
              }}
              style={{ background: gradient, boxShadow: shadow }}
              className="relative overflow-hidden rounded-[22px] px-7 py-6 min-h-[138px] flex items-center justify-between cursor-pointer transition-all duration-200 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-400"
            >
              {/* Subtle decorative glow matching card design */}
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -left-6 -bottom-12 h-28 w-28 rounded-full bg-white/10" />

              <div className="relative z-10 flex flex-col justify-center">
                {loading ? (
                  <div className="h-10 w-20 rounded-lg bg-white/30 animate-pulse mb-2" />
                ) : (
                  <h3 className="text-[34px] sm:text-[38px] font-bold text-white leading-tight tracking-tight">
                    {count}
                  </h3>
                )}
                <p className="text-sm sm:text-[15px] font-medium text-white/95 mt-1">
                  {label}
                </p>
              </div>

              <div className="relative z-10 flex h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                <Icon className="text-[30px] sm:text-[34px]" style={{ color: iconColor }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 xl:col-span-4">
            <TeacherStatusPieChart
              activeCount={teacherStatus?.active ?? 0}
              inactiveCount={teacherStatus?.inactive ?? 0}
              loading={teacherStatusLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
