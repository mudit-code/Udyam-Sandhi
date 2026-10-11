import { LogoLoader } from '@/components/LogoLoader';

export default function Loading() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12">
      <LogoLoader
        size="lg"
        variant="merge"
        showText={true}
        showProgressBar={true}
        message="Connecting Innovators & Scale..."
      />
    </div>
  );
}
