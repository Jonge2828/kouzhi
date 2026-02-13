import { EnhancedTextBuffer } from "./enhanced-text-buffer"
import type { TextChunk } from "@opentui/core"
import type { RGBA } from "@opentui/core"
import type { Pointer } from "bun:ffi"

/**
 * TextBufferAdapter wraps EnhancedTextBuffer to match the OpenTUI TextBuffer interface
 * This allows our high-performance implementation to be used as a drop-in replacement
 * for the native TextBuffer in OpenTUI.
 */
export class TextBufferAdapter {
  private enhancedBuffer: EnhancedTextBuffer
  private _memId: number | undefined = undefined
  private _textBytes: Uint8Array | undefined = undefined
  private _appendedChunks: Uint8Array[] = []
  private _syntaxStyle: any = null
  private isDestroyed: boolean = false

  constructor(width: number, height: number) {
    this.enhancedBuffer = new EnhancedTextBuffer(width, height)
  }

  // Match OpenTUI TextBuffer interface
  static create(widthMethod: any): TextBufferAdapter {
    // For simplicity, we'll use fixed dimensions
    // In a real implementation, this would be more sophisticated
    return new TextBufferAdapter(80, 1000)
  }

  /**
   * Guard against operations on destroyed buffer
   */
  private guard(): void {
    if (this.isDestroyed) throw new Error("TextBufferAdapter is destroyed")
  }

  /**
   * Set text content (matches OpenTUI TextBuffer interface)
   */
  setText(text: string): void {
    this.guard()
    this.enhancedBuffer.setText(text)
    this._textBytes = new TextEncoder().encode(text)
    // In a real implementation, we'd manage memory IDs properly
    if (this._memId === undefined) {
      this._memId = 1 // Simplified memory management
    }
  }

  /**
   * Append text (matches OpenTUI TextBuffer interface)
   */
  append(text: string): void {
    this.guard()
    this.enhancedBuffer.append(text)
    const textBytes = new TextEncoder().encode(text)
    this._appendedChunks.push(textBytes)
  }

  /**
   * Load file content (matches OpenTUI TextBuffer interface)
   */
  loadFile(path: string): void {
    this.guard()
    // In a real implementation, this would actually load the file
    // For now, we'll just simulate with placeholder text
    this.setText(`[Content of ${path}]`)
  }

  /**
   * Set styled text (matches OpenTUI TextBuffer interface)
   */
  setStyledText(text: { chunks: TextChunk[] }): void {
    this.guard()
    this.enhancedBuffer.setStyledText(text.chunks)
  }

  /**
   * Set default foreground color (matches OpenTUI TextBuffer interface)
   */
  setDefaultFg(fg: RGBA | null): void {
    this.guard()
    this.enhancedBuffer.setDefaultFg(fg)
  }

  /**
   * Set default background color (matches OpenTUI TextBuffer interface)
   */
  setDefaultBg(bg: RGBA | null): void {
    this.guard()
    this.enhancedBuffer.setDefaultBg(bg)
  }

  /**
   * Set default attributes (matches OpenTUI TextBuffer interface)
   */
  setDefaultAttributes(attributes: number | null): void {
    this.guard()
    this.enhancedBuffer.setDefaultAttributes(attributes)
  }

  /**
   * Reset to defaults (matches OpenTUI TextBuffer interface)
   */
  resetDefaults(): void {
    this.guard()
    this.enhancedBuffer.resetDefaults()
  }

  /**
   * Get line count (matches OpenTUI TextBuffer interface)
   */
  getLineCount(): number {
    this.guard()
    return this.enhancedBuffer.getLineCount()
  }

  /**
   * Get text length (matches OpenTUI TextBuffer interface)
   */
  get length(): number {
    this.guard()
    return this.enhancedBuffer.length
  }

  /**
   * Get byte size (matches OpenTUI TextBuffer interface)
   */
  get byteSize(): number {
    this.guard()
    return this.enhancedBuffer.byteSize
  }

  /**
   * Get buffer pointer (matches OpenTUI TextBuffer interface)
   */
  get ptr(): Pointer {
    this.guard()
    // Return a dummy pointer - in real implementation this would be an actual pointer
    return 0 as unknown as Pointer
  }

  /**
   * Get plain text (matches OpenTUI TextBuffer interface)
   */
  getPlainText(): string {
    this.guard()
    return this.enhancedBuffer.getPlainText()
  }

  /**
   * Get text range (matches OpenTUI TextBuffer interface)
   */
  getTextRange(startOffset: number, endOffset: number): string {
    this.guard()
    return this.enhancedBuffer.getTextRange(startOffset, endOffset)
  }

  /**
   * Clear content (matches OpenTUI TextBuffer interface)
   */
  clear(): void {
    this.guard()
    this.enhancedBuffer.clear()
    this._textBytes = undefined
    this._appendedChunks = []
  }

  /**
   * Reset buffer (matches OpenTUI TextBuffer interface)
   */
  reset(): void {
    this.guard()
    this.enhancedBuffer.reset()
    this._memId = undefined
    this._textBytes = undefined
    this._appendedChunks = []
  }

  /**
   * Destroy buffer (matches OpenTUI TextBuffer interface)
   */
  destroy(): void {
    if (this.isDestroyed) return
    this.isDestroyed = true
    this.enhancedBuffer.destroy()
  }

  /**
   * Get the enhanced buffer for direct access
   */
  getEnhancedBuffer(): EnhancedTextBuffer {
    return this.enhancedBuffer
  }

  /**
   * Memory management methods to match OpenTUI interface
   */
  // These are simplified implementations - real ones would interface with OpenTUI's memory system
  textBufferRegisterMemBuffer(ptr: Pointer, bytes: Uint8Array, readOnly: boolean): number {
    return 1 // Simplified memory ID
  }

  textBufferReplaceMemBuffer(ptr: Pointer, memId: number, bytes: Uint8Array, readOnly: boolean): void {
    // In a real implementation, this would replace the memory buffer
  }

  textBufferSetTextFromMem(ptr: Pointer, memId: number): void {
    // In a real implementation, this would set text from memory
  }

  /**
   * Syntax style methods
   */
  setSyntaxStyle(style: any): void {
    this.guard()
    this._syntaxStyle = style
    // In a real implementation, this would apply the syntax style
  }

  getSyntaxStyle(): any {
    this.guard()
    return this._syntaxStyle
  }

  /**
   * Tab width methods
   */
  setTabWidth(width: number): void {
    // In a real implementation, this would set tab width
  }

  getTabWidth(): number {
    return 4 // Default tab width
  }

  /**
   * Highlight methods (simplified)
   */
  addHighlights(highlights: any[]): number {
    // In a real implementation, this would add highlights
    return 1 // Return highlight reference
  }

  removeHighlightsByRef(hlRef: number): void {
    // In a real implementation, this would remove highlights
  }

  clearLineHighlights(lineIdx: number): void {
    // In a real implementation, this would clear line highlights
  }

  clearAllHighlights(): void {
    // In a real implementation, this would clear all highlights
  }

  getLineHighlights(lineIdx: number): any[] {
    // In a real implementation, this would return line highlights
    return []
  }

  getHighlightCount(): number {
    // In a real implementation, this would return highlight count
    return 0
  }
}
