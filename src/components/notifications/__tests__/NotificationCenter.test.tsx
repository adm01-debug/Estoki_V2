import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NotificationCenter } from "../NotificationCenter";

const ctx = vi.hoisted(() => ({
  notifications: [
    {
      id: "n1",
      type: "estoque_baixo",
      title: "Low",
      message: "CAN",
      read: false,
      createdAt: new Date(),
    },
  ],
  unreadCount: 1,
  markAsRead: vi.fn(),
  removeNotification: vi.fn(),
  markAllAsRead: vi.fn(),
  clearAll: vi.fn(),
  pushPermission: "granted",
  requestPushPermission: vi.fn(),
  soundEnabled: true,
  setSoundEnabled: vi.fn(),
}));
vi.mock("@/contexts/NotificationContext", () => ({ useNotifications: () => ctx }));

describe("NotificationCenter", () => {
  it("abre a lista pelo sino, marca como lida e dispensa", async () => {
    const usuario = userEvent.setup();
    render(<NotificationCenter />);
    expect(screen.getByText("1")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button"));

    await usuario.click(await screen.findByText("Low"));
    expect(ctx.markAsRead).toHaveBeenCalledWith("n1");

    await usuario.click(screen.getByRole("button", { name: /dismiss|dispensar/i }));
    expect(ctx.removeNotification).toHaveBeenCalledWith("n1");
    expect(ctx.markAsRead).toHaveBeenCalledTimes(1);
  });
});
