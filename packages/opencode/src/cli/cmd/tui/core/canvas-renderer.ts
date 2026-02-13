import { GapBuffer } from "./gap-buffer"
import { DirtyRegionTracker, type Rectangle } from "./dirty-region-tracker"

/**
 * Cell interface representing a single character with styling
 */
export interface Cell {
  char: string
  fg?: string
  bg?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
}

/**
 * Style interface for text styling
 */
export interface Style {
  fg?: string
  bg?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
}

/**
 * CanvasRenderer provides high-performance terminal rendering
 * using double buffering and dirty region tracking.
 *
 * Inspired by Ratatui's double buffering approach and ECharts' dirty rectangle rendering.
 */
export class CanvasRenderer {
  private frontBuffer: Cell[][]
  private backBuffer: Cell[][]
  private dirtyTracker: DirtyRegionTracker
  private gapBuffer: GapBuffer
  private width: number
  private height: number

  /**
   * Create a new CanvasRenderer
   * @param width Terminal width in characters
   * @param height Terminal height in characters
   */
  constructor(width: number, height: number) {
    this.width = width
    this.height = height

    // Initialize buffers
    this.frontBuffer = this.createEmptyBuffer()
    this.backBuffer = this.createEmptyBuffer()

    this.dirtyTracker = new DirtyRegionTracker()
    this.gapBuffer = new GapBuffer()
  }

  /**
   * Create empty buffer filled with spaces
   */
  private createEmptyBuffer(): Cell[][] {
    return Array(this.height)
      .fill(null)
      .map(() =>
        Array(this.width)
          .fill(null)
          .map(() => ({ char: " " })),
      )
  }

  /**
   * Write text at position with optional styling
   * @param text Text to write
   * @param x X coordinate
   * @param y Y coordinate
   * @param style Optional styling
   */
  write(text: string, x: number, y: number, style?: Style): void {
    if (y < 0 || y >= this.height) return

    // Update back buffer with characters and styling
    for (let i = 0; i < text.length; i++) {
      const posX = x + i
      if (posX >= 0 && posX < this.width) {
        const cell = this.backBuffer[y][posX]
        cell.char = text[i]

        // Apply styles if provided
        if (style) {
          if (style.fg !== undefined) cell.fg = style.fg
          if (style.bg !== undefined) cell.bg = style.bg
          if (style.bold !== undefined) cell.bold = style.bold
          if (style.italic !== undefined) cell.italic = style.italic
          if (style.underline !== undefined) cell.underline = style.underline
        }

        // Mark as dirty
        this.dirtyTracker.add(posX, y, 1, 1)
      }
    }
  }

  /**
   * Clear a rectangular area
   * @param x X coordinate
   * @param y Y coordinate
   * @param width Width of area
   * @param height Height of area
   */
  clearRect(x: number, y: number, width: number, height: number): void {
    for (let row = y; row < y + height && row < this.height; row++) {
      for (let col = x; col < x + width && col < this.width; col++) {
        if (row >= 0 && col >= 0) {
          this.backBuffer[row][col] = { char: " " }
          this.dirtyTracker.add(col, row, 1, 1)
        }
      }
    }
  }

  /**
   * Fill a rectangular area with a character
   * @param char Character to fill with
   * @param x X coordinate
   * @param y Y coordinate
   * @param width Width of area
   * @param height Height of area
   * @param style Optional styling
   */
  fillRect(char: string, x: number, y: number, width: number, height: number, style?: Style): void {
    for (let row = y; row < y + height && row < this.height; row++) {
      for (let col = x; col < x + width && col < this.width; col++) {
        if (row >= 0 && col >= 0) {
          const cell = this.backBuffer[row][col]
          cell.char = char

          // Apply styles if provided
          if (style) {
            if (style.fg !== undefined) cell.fg = style.fg
            if (style.bg !== undefined) cell.bg = style.bg
            if (style.bold !== undefined) cell.bold = style.bold
            if (style.italic !== undefined) cell.italic = style.italic
            if (style.underline !== undefined) cell.underline = style.underline
          }

          this.dirtyTracker.add(col, row, 1, 1)
        }
      }
    }
  }

  /**
   * Set styling for a cell without changing character
   * @param x X coordinate
   * @param y Y coordinate
   * @param style Styling to apply
   */
  setStyle(x: number, y: number, style: Style): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return

    const cell = this.backBuffer[y][x]

    if (style.fg !== undefined) cell.fg = style.fg
    if (style.bg !== undefined) cell.bg = style.bg
    if (style.bold !== undefined) cell.bold = style.bold
    if (style.italic !== undefined) cell.italic = style.italic
    if (style.underline !== undefined) cell.underline = style.underline

    this.dirtyTracker.add(x, y, 1, 1)
  }

  /**
   * Swap buffers and render only dirty regions
   */
  swapBuffers(): void {
    const dirtyRegions = this.dirtyTracker.merge()

    if (dirtyRegions.length === 0) return

    // Render each dirty region
    for (const region of dirtyRegions) {
      this.renderRegion(region)
    }

    // Swap buffers
    const temp = this.frontBuffer
    this.frontBuffer = this.backBuffer
    this.backBuffer = temp

    // Clear dirty regions
    this.dirtyTracker.clear()
  }

  /**
   * Render a specific region to terminal
   * In a real implementation, this would send ANSI escape sequences
   * @param region Rectangle to render
   */
  private renderRegion(region: Rectangle): void {
    // This is where actual terminal rendering would happen
    // For now, we'll just log the region being rendered
    // In practice, this would:
    // 1. Move cursor to region start position using ANSI escape codes
    // 2. Send updated characters for each cell in region
    // 3. Apply styles using ANSI escape codes
    // 4. Only send what's actually changed between front/back buffers
    // For PoC, we'll just log
    // console.log(`Rendering region: x=${region.x}, y=${region.y}, w=${region.width}, h=${region.height}`);
  }

  /**
   * Get cell at position
   * @param x X coordinate
   * @param y Y coordinate
   * @returns Cell at position or undefined if out of bounds
   */
  getCell(x: number, y: number): Cell | undefined {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return undefined
    }
    return this.backBuffer[y][x]
  }

  /**
   * Get text content of a line
   * @param y Line number
   * @returns Text content of line
   */
  getLine(y: number): string {
    if (y < 0 || y >= this.height) return ""

    return this.backBuffer[y].map((cell) => cell.char).join("")
  }

  /**
   * Get full text content
   * @returns Complete text content
   */
  getText(): string {
    return this.backBuffer.map((row) => row.map((cell) => cell.char).join("")).join("\n")
  }

  /**
   * Helper to convert 2D position to 1D index for gap buffer
   */
  private getPositionIndex(x: number, y: number): number {
    return y * this.width + x
  }

  /**
   * Get current dimensions
   */
  getDimensions(): { width: number; height: number } {
    return { width: this.width, height: this.height }
  }

  /**
   * Resize the canvas
   * @param width New width
   * @param height New height
   */
  resize(width: number, height: number): void {
    // In a real implementation, this would preserve content when resizing
    // For PoC, we'll just create new buffers
    this.width = width
    this.height = height
    this.frontBuffer = this.createEmptyBuffer()
    this.backBuffer = this.createEmptyBuffer()
    this.dirtyTracker.clear()
  }
}
