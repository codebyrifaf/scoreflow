/** The loading shape shared by /terms and /privacy (see app/Skeleton.tsx). */
import { Bone, SkeletonScreen } from "@/app/Skeleton";

export default function LegalSkeleton() {
  return (
    <SkeletonScreen label="Loading">
      <div className="border-b border-[#E2E8F0]">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5">
          <Bone className="h-7 w-32 rounded-lg" />
          <Bone className="h-4 w-28 rounded-md" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
        <Bone className="h-3.5 w-14 rounded-md" />
        <Bone className="mt-3 h-10 w-72 max-w-full rounded-lg" />
        <Bone className="mt-4 h-4 w-56 max-w-full rounded-md" />
        <Bone className="mt-10 h-40 w-full rounded-2xl" />
        {["w-full", "w-11/12", "w-4/5", "w-full", "w-2/3"].map((w, i) => (
          <Bone key={i} className={`mt-4 h-4 rounded-md ${w}`} />
        ))}
      </div>
    </SkeletonScreen>
  );
}
