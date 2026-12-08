"use client";

import { useState } from "react";
import { ModulePage } from "@/components/shared/module-page";
import { ChipGroup, EmptyState, Modal, Section, Segmented } from "@/components/ui";
import type { Room, RoomStatus } from "@/domain/models";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { ROOM_STATUSES, setRoomStatus } from "@/services/room-service";
import { toast } from "@/stores/toast-store";

const TILE: Record<RoomStatus, string> = {
  dirty: "bg-warning-soft text-warning",
  clean: "bg-success-soft text-success",
  inspected: "bg-primary-soft text-primary",
  occupied: "bg-info-soft text-info",
  out_of_order: "bg-danger-soft text-danger",
};

type Filter = "all" | RoomStatus;

export function RoomsPage() {
  const t = useT();
  const db = useDb();
  const { user, can } = useSession();
  const { rooms } = useScopedData();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string>();
  const selected = rooms.find((r) => r.id === selectedId);
  const shown = rooms.filter((r) => filter === "all" || r.status === filter);
  const floors = db.locations.filter((l) => shown.some((r) => r.locationId === l.id));
  const editable = can("tasks.review");

  async function change(room: Room, status: RoomStatus) {
    await setRoomStatus(room, status, user.id);
    toast.success(t("rooms.changed", { number: room.number }));
    setSelectedId(undefined);
  }

  return (
    <ModulePage moduleId="rooms">
      <Segmented
        label={t("rooms.filter")}
        value={filter}
        onChange={setFilter}
        className="mb-5"
        options={[
          { id: "all", label: t("rooms.all"), count: rooms.length },
          ...ROOM_STATUSES.map((s) => ({ id: s, label: t(`rooms.status.${s}`), count: rooms.filter((r) => r.status === s).length })),
        ]}
      />
      {shown.length === 0 && <EmptyState title={t("rooms.empty")} />}
      <div className="flex flex-col gap-6">
        {floors.map((floor) => (
          <Section key={floor.id} title={floor.name}>
            <ul className="grid grid-cols-2 gap-3 min-[430px]:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {shown
                .filter((r) => r.locationId === floor.id)
                .map((room) => (
                  <li key={room.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(room.id)}
                      className={cn("flex min-h-24 w-full flex-col items-start justify-between rounded-xl p-3 text-left transition-transform active:scale-[0.97]", TILE[room.status])}
                    >
                      <span className="font-display text-2xl leading-none text-fg">{room.number}</span>
                      <span className="text-sm leading-tight">
                        <span className="block font-medium">{t(`rooms.status.${room.status}`)}</span>
                        <span className="block text-fg-muted">{t(`rooms.type.${room.type}`)}</span>
                      </span>
                    </button>
                  </li>
                ))}
            </ul>
          </Section>
        ))}
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelectedId(undefined)}
        title={t("rooms.change", { number: selected?.number ?? "" })}
        description={editable ? undefined : t("rooms.readOnly")}
      >
        {selected &&
          (editable ? (
            <ChipGroup
              legend={t("rooms.choose")}
              value={selected.status}
              onChange={(v) => void change(selected, v as RoomStatus)}
              options={ROOM_STATUSES.map((s) => ({ value: s, label: t(`rooms.status.${s}`) }))}
            />
          ) : (
            <p>
              {t(`rooms.status.${selected.status}`)} · {t(`rooms.type.${selected.type}`)}
            </p>
          ))}
      </Modal>
    </ModulePage>
  );
}
