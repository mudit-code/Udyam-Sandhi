import { UdyamPipelineLoader } from "@/components/UdyamPipelineLoader";

export default function DashboardLoading() {
  return (
    <div className="w-full min-h-[calc(100vh-8rem)] flex items-center justify-center p-6">
      <UdyamPipelineLoader
        fullScreen={false}
        showText={false}
        loop={true}
        duration={1.35}
        transparent={true}
      />
    </div>
  );
}
