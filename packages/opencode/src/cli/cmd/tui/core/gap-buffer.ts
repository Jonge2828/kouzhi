/**
 * GapBuffer implementation optimized for terminal UI text rendering.
 * Provides O(1) insertion/deletion operations when edits are clustered near the same location.
 *
 * This data structure is ideal for LLM streaming output where characters are appended
 * sequentially and occasional edits happen near the cursor position.
 */
export class GapBuffer {
  private buffer: string[]
  private gapStart: number
  private gapEnd: number
  private capacity: number

  /**
   * Create a new GapBuffer
   * @param initialText Initial text content
   * @param capacity Initial buffer capacity (will expand as needed)
   */
  constructor(initialText: string = "", capacity: number = 1024) {
    this.capacity = Math.max(capacity, initialText.length + 64)
    this.buffer = new Array(this.capacity)
    this.gapStart = 0
    this.gapEnd = this.capacity

    if (initialText.length > 0) {
      this.insert(0, initialText)
    }
  }

  /**
   * Get character at specified index
   * @param index Position in the logical buffer
   * @returns Character at position or undefined if out of bounds
   */
  get(index: number): string | undefined {
    if (index < 0 || index >= this.length) return undefined
    if (index >= this.gapStart) {
      return this.buffer[index + (this.gapEnd - this.gapStart)]
    }
    return this.buffer[index]
  }

  /**
   * Insert text at specified position
   * @param position Position to insert text
   * @param text Text to insert
   */
  insert(position: number, text: string): void {
    if (position < 0 || position > this.length) {
      throw new RangeError(`Position ${position} out of bounds [0, ${this.length}]`)
    }

    // Expand buffer if needed
    if (this.gapEnd - this.gapStart < text.length) {
      this.expandBuffer(text.length)
    }

    // Move gap to insertion point
    this.moveGapTo(position)

    // Insert text into gap
    for (let i = 0; i < text.length; i++) {
      this.buffer[this.gapStart + i] = text[i]
    }
    this.gapStart += text.length
  }

  /**
   * Delete text from start to end positions
   * @param start Start position (inclusive)
   * @param end End position (exclusive)
   */
  delete(start: number, end: number): void {
    if (start < 0 || end > this.length || start > end) {
      throw new RangeError(`Invalid range [${start}, ${end}] for buffer length ${this.length}`)
    }

    this.moveGapTo(start)
    this.gapEnd += end - start
  }

  /**
   * Get the full text content
   * @returns Complete text content
   */
  getText(): string {
    return this.buffer.slice(0, this.gapStart).join("") + this.buffer.slice(this.gapEnd).join("")
  }

  /**
   * Get current logical length of buffer
   */
  get length(): number {
    return this.buffer.length - (this.gapEnd - this.gapStart)
  }

  /**
   * Clear the buffer
   */
  clear(): void {
    this.gapStart = 0
    this.gapEnd = this.capacity
  }

  /**
   * Move the gap to specified position
   * @param position Target position for gap
   */
  private moveGapTo(position: number): void {
    if (position < this.gapStart) {
      // Move gap left
      const delta = this.gapStart - position
      for (let i = 0; i < delta; i++) {
        this.buffer[this.gapEnd - delta + i] = this.buffer[position + i]
      }
      this.gapStart = position
      this.gapEnd -= delta
    } else if (position > this.gapStart) {
      // Move gap right
      const delta = position - this.gapStart
      for (let i = 0; i < delta; i++) {
        this.buffer[this.gapStart + i] = this.buffer[this.gapEnd + i]
      }
      this.gapStart += delta
      this.gapEnd += delta
    }
  }

  /**
   * Expand buffer capacity when needed
   * @param minAdditionalSpace Minimum additional space required
   */
  private expandBuffer(minAdditionalSpace: number): void {
    const newCapacity = Math.max(this.capacity * 2, this.capacity + minAdditionalSpace)

    const newBuffer = new Array(newCapacity)
    const gapSize = this.gapEnd - this.gapStart
    const newGapEnd = newCapacity - gapSize

    // Copy data before gap
    for (let i = 0; i < this.gapStart; i++) {
      newBuffer[i] = this.buffer[i]
    }

    // Copy data after gap
    for (let i = this.gapEnd; i < this.buffer.length; i++) {
      newBuffer[newGapEnd + (i - this.gapEnd)] = this.buffer[i]
    }

    this.buffer = newBuffer
    this.capacity = newCapacity
    this.gapEnd = newGapEnd + gapSize
  }
}
