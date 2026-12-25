/** Shown instantly while a legal page's editor loads (see app/Skeleton.tsx). */
import { Bone, SkeletonHeader, SkeletonScreen } from "@/app/Skeleton";

export default function LegalEditorLoading() {
  return (
    <SkeletonScreen label="Loading the editor" tinted>
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <SkeletonHeader back titleWidth="w-60" action />
        <Bone className="mb-5 h-12 w-full rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-2">
          <Bone className="h-[60vh] min-h-80 w-full rounded-2xl" />
          <Bone className="hidden h-[60vh] min-h-80 w-full rounded-2xl lg:block" />
        </div>
      </div>
    </SkeletonScreen>
  );
}
