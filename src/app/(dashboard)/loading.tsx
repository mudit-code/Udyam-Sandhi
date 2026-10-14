import { UdyamPipelineLoader } from "@/components/UdyamPipelineLoader";

export default function DashboardLoading() {
  return (
    <div 
      aria-label="Loading dashboard content"
      className="absolute inset-0 z-30 flex items-center justify-center bg-slate-50/85 backdrop-blur-xs min-h-[calc(100vh-4rem)]"
    >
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
