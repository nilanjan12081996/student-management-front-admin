import StatusDonutChart from "./StatusDonutChart";

const TeacherStatusPieChart = ({
  activeCount = 0,
  inactiveCount = 0,
  loading = false,
}) => (
  <StatusDonutChart
    title="Teachers Status"
    subtitle="Active vs Inactive Teachers"
    entityLabel="Teachers"
    emptyLabel="No teachers"
    activeCount={activeCount}
    inactiveCount={inactiveCount}
    loading={loading}
  />
);

export default TeacherStatusPieChart;
