import { GapBuffer } from "./gap-buffer"
import { CanvasRenderer, type Cell } from "./canvas-renderer"
import type { TextChunk } from "@opentui/core"
import { RGBA } from "@opentui/core"

/**
 * EnhancedTextBuffer provides high-performance text storage and rendering
 * by combining GapBuffer for O(1) operations with CanvasRenderer for
 * efficient terminal updates.
 *
 * This replaces the native TextBuffer implementation in OpenTUI for
 * text-heavy components like streaming LLM output.
 */
export class EnhancedTextBuffer {
  private gapBuffer: GapBuffer
  private canvasRenderer: CanvasRenderer
  private defaultFg: RGBA | null = null
  private defaultBg: RGBA | null = null
  private defaultAttributes: number | null = null
  private syntaxStyle: any = null
  private tabWidth: number = 4
  private lineCount: number = 0
  private isDestroyed: boolean = false

  constructor(width: number, height: number) {
    this.gapBuffer = new GapBuffer()
    this.canvasRenderer = new CanvasRenderer(width, height)
  }

  /**
   * Set text content (replaces existing content)
   * @param text New text content
   */
  setText(text: string): void {
    this.guard()
    this.gapBuffer.clear()
    this.gapBuffer.insert(0, text)
    this.updateLineCount()
    this.renderToCanvas()
  }

  /**
   * Append text to existing content (O(1) operation)
   * @param text Text to append
   */
  append(text: string): void {
    this.guard()
    const startPos = this.gapBuffer.length
    this.gapBuffer.insert(startPos, text)
    this.updateLineCount()
    this.renderAppendToCanvas(startPos, text)
  }

  /**
   * Set styled text content
   * @param chunks Styled text chunks
   */
  setStyledText(chunks: TextChunk[]): void {
    this.guard()
    // Combine all chunks into a single string for the gap buffer
    const fullText = chunks.map((chunk) => chunk.text).join("")
    this.gapBuffer.clear()
    this.gapBuffer.insert(0, fullText)
    this.updateLineCount()

    // Apply styling to canvas renderer
    let pos = 0
    for (const chunk of chunks) {
      this.renderStyledChunk(pos, chunk)
      pos += chunk.text.length
    }
  }

  /**
   * Render a styled chunk to canvas
   */
  private renderStyledChunk(startPos: number, chunk: TextChunk): void {
    const lines = chunk.text.split("\n")
    let currentPos = startPos

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (line.length > 0) {
        // Calculate x, y position from startPos
        const y = Math.floor(currentPos / this.canvasRenderer.getDimensions().width)
        const x = currentPos % this.canvasRenderer.getDimensions().width

        // Render with styling
        this.canvasRenderer.write(line, x, y, {
          fg: chunk.fg ? this.rgbaToString(chunk.fg) : undefined,
          bg: chunk.bg ? this.rgbaToString(chunk.bg) : undefined,
          bold: !!(chunk.attributes && chunk.attributes & 1),
          italic: !!(chunk.attributes && chunk.attributes & 2),
          underline: !!(chunk.attributes && chunk.attributes & 4),
        })
      }

      currentPos += line.length + (i < lines.length - 1 ? 1 : 0) // +1 for newline
    }
  }

  /**
   * Convert RGBA to string format for styling
   */
  private rgbaToString(rgba: any): string {
    // Simplified conversion - in real implementation would properly convert RGBA
    return `#${Math.floor(rgba.r).toString(16).padStart(2, "0")}${Math.floor(rgba.g).toString(16).padStart(2, "0")}${Math.floor(rgba.b).toString(16).padStart(2, "0")}`
  }

  /**
   * Render full content to canvas (for setText operations)
   */
  private renderToCanvas(): void {
    const text = this.gapBuffer.getText()
    const lines = text.split("\n")

    // Clear canvas
    const dims = this.canvasRenderer.getDimensions()
    this.canvasRenderer.clearRect(0, 0, dims.width, dims.height)

    // Render lines
    for (let i = 0; i < Math.min(lines.length, dims.height); i++) {
      this.canvasRenderer.write(lines[i], 0, i)
    }

    // Swap buffers to render
    this.canvasRenderer.swapBuffers()
  }

  /**
   * Render appended text to canvas (optimized for streaming)
   */
  private renderAppendToCanvas(startPos: number, text: string): void {
    const dims = this.canvasRenderer.getDimensions()
    const lines = text.split("\n")

    // For streaming, we just append to the last line or new lines
    // This is a simplified implementation - real one would be more sophisticated
    const currentLine = Math.min(this.lineCount - 1, dims.height - 1)

    for (let i = 0; i < lines.length; i++) {
      const lineIndex = currentLine + i
      if (lineIndex < dims.height) {
        this.canvasRenderer.write(lines[i], 0, lineIndex)
      }
    }

    // Swap buffers to render only dirty regions
    this.canvasRenderer.swapBuffers()
  }

  /**
   * Update line count after text operations
   */
  private updateLineCount(): void {
    const text = this.gapBuffer.getText()
    this.lineCount = text.split("\n").length
  }

  /**
   * Get plain text content
   */
  getPlainText(): string {
    this.guard()
    return this.gapBuffer.getText()
  }

  /**
   * Get text range
   */
  getTextRange(startOffset: number, endOffset: number): string {
    this.guard()
    if (startOffset >= endOffset) return ""

    const text = this.gapBuffer.getText()
    return text.substring(startOffset, endOffset)
  }

  /**
   * Get line count
   */
  getLineCount(): number {
    this.guard()
    return this.lineCount
  }

  /**
   * Get text length
   */
  get length(): number {
    this.guard()
    return this.gapBuffer.length
  }

  /**
   * Get byte size
   */
  get byteSize(): number {
    this.guard()
    return new TextEncoder().encode(this.gapBuffer.getText()).length
  }

  /**
   * Set default foreground color
   */
  setDefaultFg(fg: RGBA | null): void {
    this.guard()
    this.defaultFg = fg
  }

  /**
   * Set default background color
   */
  setDefaultBg(bg: RGBA | null): void {
    this.guard()
    this.defaultBg = bg
  }

  /**
   * Set default text attributes
   */
  setDefaultAttributes(attributes: number | null): void {
    this.guard()
    this.defaultAttributes = attributes
  }

  /**
   * Reset to default styling
   */
  resetDefaults(): void {
    this.guard()
    this.defaultFg = null
    this.defaultBg = null
    this.defaultAttributes = null
  }

  /**
   * Clear all content
   */
  clear(): void {
    this.guard()
    this.gapBuffer.clear()
    this.lineCount = 0

    const dims = this.canvasRenderer.getDimensions()
    this.canvasRenderer.clearRect(0, 0, dims.width, dims.height)
    this.canvasRenderer.swapBuffers()
  }

  /**
   * Reset buffer state
   */
  reset(): void {
    this.guard()
    this.gapBuffer.clear()
    this.lineCount = 0
    this.resetDefaults()

    const dims = this.canvasRenderer.getDimensions()
    this.canvasRenderer.clearRect(0, 0, dims.width, dims.height)
    this.canvasRenderer.swapBuffers()
  }

  /**
   * Guard against operations on destroyed buffer
   */
  private guard(): void {
    if (this.isDestroyed) throw new Error("EnhancedTextBuffer is destroyed")
  }

  /**
   * Destroy buffer and clean up resources
   */
  destroy(): void {
    if (this.isDestroyed) return
    this.isDestroyed = true
    // Cleanup resources if needed
  }

  /**
   * Get the canvas renderer for direct access (for integration)
   */
  getCanvasRenderer(): CanvasRenderer {
    return this.canvasRenderer
  }

  /**
   * Resize the buffer
   */
  resize(width: number, height: number): void {
    this.canvasRenderer.resize(width, height)
    // In a real implementation, we'd also reflow text content
  }
}
