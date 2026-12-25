/** Shown instantly while the operator's legal pages load (see app/Skeleton.tsx). */
import { Bone, SkeletonCard, SkeletonHeader, SkeletonScreen } from "@/app/Skeleton";

export default function OperatorLegalLoading() {
  return (
    <SkeletonScreen label="Loading the legal pages" tinted>
      <div className="mx-auto w-full max-w-4xl px-5 py-8">
        <SkeletonHeader titleWidth="w-44" action />
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <SkeletonCard key={i}>
              <Bone className="h-5 w-40 rounded-md" />
              <Bone className="mt-3 h-4 w-32 rounded-md" />
              <Bone className="mt-3 h-4 w-56 max-w-full rounded-md" />
              <div className="mt-5 flex gap-3">
                <Bone className="h-9 w-16 rounded-xl" />
                <Bone className="h-9 w-28 rounded-xl" />
              </div>
            </SkeletonCard>
          ))}
        </div>
        <SkeletonCard className="mt-8">
          <Bone className="h-5 w-40 rounded-md" />
          {[0, 1, 2].map((i) => (
            <Bone key={i} className="mt-4 h-11 w-full rounded-xl" />
          ))}
        </SkeletonCard>
      </div>
    </SkeletonScreen>
  );
}
