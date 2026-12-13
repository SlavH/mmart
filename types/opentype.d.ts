declare module "opentype.js" {
  export interface Glyph {
    advanceWidth?: number
    getPath(
      x: number,
      y: number,
      fontSize: number
    ): { toPathData(decimalPlaces?: number): string }
  }

  export interface Font {
    unitsPerEm: number
    charToGlyph(char: string): Glyph
  }

  export function parse(buffer: ArrayBuffer): Font
}
