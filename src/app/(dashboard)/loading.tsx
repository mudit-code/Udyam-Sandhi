import { UdyamPipelineLoader } from "@/components/UdyamPipelineLoader";

export default function DashboardLoading() {
  return (
    <div className="w-full h-full min-h-[60vh] flex items-center justify-center p-6">
      <UdyamPipelineLoader
        fullScreen={false}
        showText={false}
        loop={true}
        duration={1.25}
        transparent={true}
      />
    </div>
  );
}
