import type { ClosureKind } from "@/lib/closures";
import type { ClosureReasonValue, OperatorCode } from "@/lib/operators";

export interface RouteClosure {
  id: string;
  reason: ClosureReasonValue;
  note: string | null;
  endsAt: string;
  kind: ClosureKind;
  fromStopId: string | null;
  toStopId: string | null;
}

/** A route as the console network map lists it. */
export interface NetworkRoute {
  id: string;
  shortName: string;
  longName: string;
  operatorCode: OperatorCode | null;
  closure: RouteClosure | null;
}
