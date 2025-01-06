import Filters from "./_components/filters";

export default function WeeklyReport() {
  return (
    <div className="flex flex-col gap-6 p-7">
      <h1 className="text-4xl">Weekly Report</h1>

      <Filters />
    </div>
  );
}
