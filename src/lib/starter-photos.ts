/** Cover photo (a label registered in photos.ts) for each trip shape. */
export const STARTER_PHOTO: Record<string, string> = {
  cmb1: "Galle Face Green at sunset, 3:2",
  rock2: "Sigiriya rock at sunrise",
  hills3: "Tea estate morning mist",
  safari4: "Leopard on a rock, Yala, 3:2",
  mix5: "Nine Arch Bridge",
  sampler6: "Kandy lake",
  wild7: "Jeep track at dawn, 4:5",
  classic10: "Sigiriya rock from the water gardens, 3:2",
  honeymoon12: "Galle rampart sunset",
  family14: "Elephants, Udawalawe",
};

export function starterPhoto(id: string): string {
  return STARTER_PHOTO[id] ?? "Tea estate morning mist";
}
