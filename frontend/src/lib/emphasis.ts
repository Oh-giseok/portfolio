// 데이터 문장의 **강조** 표시를 조각으로 나눈다. innerHTML 없이 <strong>으로 그리기 위해 쓴다.

export type TextPart = { text: string; strong: boolean }

export function splitEmphasis(source: string): TextPart[] {
  return source
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part !== '')
    .map((part) =>
      part.startsWith('**') && part.endsWith('**') && part.length > 4
        ? { text: part.slice(2, -2), strong: true }
        : { text: part, strong: false },
    )
}
