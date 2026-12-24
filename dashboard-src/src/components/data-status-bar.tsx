import { AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { LIVE_META } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { formatKstTimestamp, formatMarketDate } from "@/lib/date-time";

function statusMessage() {
  switch (LIVE_META.status) {
    case "stale":
      return `최신 미국 거래일보다 ${LIVE_META.delayTradingDays}거래일 늦은 수치입니다`;
    case "partial":
      return LIVE_META.error || "일부 보조 데이터가 지연되고 있습니다";
    case "failed":
      return "최신 데이터를 불러오지 못했습니다. 화면의 수치를 투자 판단에 사용하지 마세요";
    default:
      return null;
  }
}

/** 데이터 기준일과 지연 여부를 알리는 유일한 안내입니다. 정상이면 한 줄, 문제가 있으면 강조합니다. */
export function DataStatusBar() {
  const warning = statusMessage();
  const failed = LIVE_META.status === "failed";
  const loading = LIVE_META.status === "loading";
  const Icon = warning ? AlertTriangle : loading ? Clock3 : CheckCircle2;

  return (
    <div
      className={cn(
        "mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground",
        warning && "rounded-lg border px-3 py-2.5",
        warning &&
          (failed
            ? "border-danger/30 bg-danger/[0.06]"
            : "border-warning/30 bg-warning/[0.07]"),
      )}
      role="status"
      aria-live="polite"
    >
      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <Icon
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            failed ? "text-danger" : warning ? "text-warning" : loading ? "text-info" : "text-success",
          )}
        />
        {loading ? "업데이트 확인 중" : `${formatMarketDate(LIVE_META.asOf)} 미국 정규장 종가`}
      </span>
      {warning && (
        <span className={cn("font-medium", failed ? "text-danger" : "text-warning")}>
          {warning}
        </span>
      )}
      <span className="tabular">
        {formatKstTimestamp(LIVE_META.updatedAt)} 업데이트
      </span>
      <a
        href="/methodology/"
        className="inline-flex min-h-8 items-center font-semibold text-brand hover:underline sm:ml-auto sm:min-h-0"
      >
        데이터 기준
      </a>
    </div>
  );
}
