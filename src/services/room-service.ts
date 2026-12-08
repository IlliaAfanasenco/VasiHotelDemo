import type { Room, RoomStatus } from "@/domain/models";
import { repositories } from "@/repositories";

export const ROOM_STATUSES: RoomStatus[] = ["dirty", "clean", "inspected", "occupied", "out_of_order"];

export async function setRoomStatus(room: Room, status: RoomStatus, actorId: string): Promise<void> {
  if (room.status === status) return;
  await repositories.rooms.update(room.id, { status });
  await repositories.activityLogs.create({
    actorId,
    action: "room.status",
    entityType: "room",
    entityId: room.id,
    summary: `Room ${room.number} marked ${status.replace(/_/g, " ")}`,
    createdAt: new Date().toISOString(),
  });
}
