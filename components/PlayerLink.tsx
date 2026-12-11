import Link from "next/link";
import type { Player } from "@/lib/types";

/** Links to the player page when the name matches a listed player, plain text otherwise. */
export default function PlayerLink({ name, player }: { name: string; player: Player | null }) {
  return player ? <Link href={`/players/${player.id}`}>{player.ign}</Link> : <>{name}</>;
}
