"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  ExternalLink,
  Info,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { useDialogLightDismiss } from "@/lib/useDialogLightDismiss";

export function DemoActionDialog() {
  const { activeModalAction, closeDemoActionModal, notify } =
    useCampusVerdict();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [groupSize, setGroupSize] = useState("4 students");
  const [timeSlot, setTimeSlot] = useState("Saturday, 7:30 PM");
  const [simulatedForKey, setSimulatedForKey] = useState<string | null>(null);

  const currentActionKey = activeModalAction
    ? `${activeModalAction.kind}-${activeModalAction.restaurant.id}`
    : null;
  const simulatedDone = Boolean(
    currentActionKey && simulatedForKey === currentActionKey
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeModalAction) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeModalAction]);

  useDialogLightDismiss(dialogRef, closeDemoActionModal);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = "";
    closeDemoActionModal();
  };

  const handleSimulate = () => {
    if (!activeModalAction || !currentActionKey) return;
    setSimulatedForKey(currentActionKey);
    if (activeModalAction.kind === "dineout") {
      notify(
        `Demo Dineout preview completed for ${activeModalAction.restaurant.name} (${groupSize})`
      );
    } else if (activeModalAction.kind === "swiggy") {
      notify(
        `Demo Swiggy handoff previewed for ${activeModalAction.restaurant.name}`
      );
    } else {
      handleClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="demo-action-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      className="w-[min(92vw,32rem)] rounded-3xl border border-[#e8e0d3] bg-white p-0 text-[#191817] shadow-2xl"
    >
      {activeModalAction && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffe7dc] px-3 py-1 text-xs font-semibold text-[#c93b0e]">
                {activeModalAction.kind === "dineout" && (
                  <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {activeModalAction.kind === "swiggy" && (
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {activeModalAction.kind === "menu" && (
                  <UtensilsCrossed
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                )}
                {activeModalAction.partnerLabel}
              </span>
              <h1
                id="demo-action-dialog-title"
                className="mt-3 font-display text-xl font-bold tracking-tight text-[#191817]"
              >
                {activeModalAction.title}
              </h1>
              <p className="mt-1 text-sm text-[#5e5952]">
                {activeModalAction.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close preview dialog"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e8e0d3] text-[#5e5952] transition hover:bg-[#f3ede2] hover:text-[#191817]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 rounded-2xl border border-[#f2d6c8] bg-[#fff7f3] p-3.5 text-xs leading-relaxed text-[#70361d]">
            <div className="flex items-start gap-2">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5a26]"
                aria-hidden="true"
              />
              <p>{activeModalAction.disclaimer}</p>
            </div>
          </div>

          {activeModalAction.kind === "menu" && (
            <div className="mt-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5e5952]">
                Top student-ordered items
              </p>
              <ul className="divide-y divide-[#efe8dc] rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3]">
                {activeModalAction.restaurant.menuHighlights.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full border ${
                            item.isVeg
                              ? "border-green-700 bg-green-600"
                              : "border-red-700 bg-red-600"
                          }`}
                          aria-label={item.isVeg ? "Vegetarian" : "Non-vegetarian"}
                        />
                        <span className="font-medium text-[#191817]">
                          {item.name}
                        </span>
                      </div>
                      {item.note && (
                        <p className="mt-0.5 pl-4 text-xs text-[#c93b0e]">
                          {item.note}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-semibold text-[#191817]">
                      ₹{item.price}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeModalAction.kind === "dineout" && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#5e5952]">
                Party size (demo)
                <select
                  value={groupSize}
                  onChange={(e) => setGroupSize(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 py-2.5 text-sm font-medium text-[#191817]"
                >
                  <option>2 students</option>
                  <option>4 students</option>
                  <option>6+ students</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-[#5e5952]">
                Preferred slot (demo)
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 py-2.5 text-sm font-medium text-[#191817]"
                >
                  <option>Today, 8:00 PM</option>
                  <option>Saturday, 7:30 PM</option>
                  <option>Sunday, 1:30 PM</option>
                </select>
              </label>
            </div>
          )}

          {activeModalAction.kind === "swiggy" && (
            <div className="mt-4 rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] p-4 text-sm">
              <p className="font-semibold text-[#191817]">
                Campus Delivery Context
              </p>
              <p className="mt-1 text-xs text-[#5e5952]">
                Drop point: IIIT Lucknow Main Gate (Chak Ganjaria) •{" "}
                {activeModalAction.restaurant.distanceLabel} away
              </p>
              <p className="mt-2 text-xs text-[#5e5952]">
                Popular campus pick:{" "}
                <span className="font-semibold text-[#191817]">
                  {activeModalAction.restaurant.menuHighlights[0]?.name}
                </span>
              </p>
            </div>
          )}

          {simulatedDone && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-2xl border border-green-200 bg-[#dcfce7] p-3.5 text-sm text-green-900"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-green-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Prototype handoff simulated — no real{" "}
                  {activeModalAction.kind === "dineout" ? "booking" : "order"}{" "}
                  placed.
                </p>
                <p className="mt-0.5 text-xs text-green-800">
                  In a live integration, this would transition seamlessly to{" "}
                  {activeModalAction.kind === "dineout"
                    ? `Dineout for ${groupSize} (${timeSlot})`
                    : `Swiggy Food for ${activeModalAction.restaurant.name}`}
                  .
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-11 rounded-full border border-[#dfd5c5] px-5 py-2.5 text-sm font-semibold text-[#191817] transition hover:bg-[#f3ede2]"
            >
              Close
            </button>
            {activeModalAction.kind !== "menu" && !simulatedDone && (
              <button
                type="button"
                onClick={handleSimulate}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#ff5a26] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e54917]"
              >
                {activeModalAction.ctaLabel}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
