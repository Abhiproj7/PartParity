import ActionCenter from "@/components/action-center";
import { PageHead } from "@/components/ui";
import { buildActions } from "@/lib/actions";

export default async function ActionsPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string; action?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHead eyebrow="Action Center" title="Now act on" highlight="the leakage."
        text="Every finding becomes an owned action with evidence, a playbook, a due date, and a savings stage. Assign an owner, move the status, download the evidence pack, and copy the supplier brief, directly from here." />
      <ActionCenter
        actions={buildActions()}
        initialModule={params.module}
        initialActionId={params.action}
      />
    </>
  );
}
