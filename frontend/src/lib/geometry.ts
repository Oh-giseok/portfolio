export type Box = { left: number; top: number; width: number; height: number }

/** a의 중심이 b(사방으로 pad만큼 넓힌 영역) 안에 있는지. 키워드를 칸 위에 놓았는지 판단할 때 쓴다. */
export function centerInside(a: Box, b: Box, pad = 0): boolean {
  const cx = a.left + a.width / 2
  const cy = a.top + a.height / 2
  return cx > b.left - pad && cx < b.left + b.width + pad && cy > b.top - pad && cy < b.top + b.height + pad
}
