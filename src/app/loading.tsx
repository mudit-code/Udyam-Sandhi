import { UdyamPipelineLoader } from '@/components/UdyamPipelineLoader';

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-12">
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
