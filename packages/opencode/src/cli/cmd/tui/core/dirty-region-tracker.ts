/**
 * Rectangle interface for defining dirty regions
 */
export interface Rectangle {
  x: number
  y: number
  width: number
  height: number
}

/**
 * DirtyRegionTracker efficiently manages and merges dirty regions
 * to minimize terminal redraw operations.
 *
 * This implementation is inspired by dirty rectangle systems used in
 * high-performance UI frameworks like ECharts and game engines.
 */
export class DirtyRegionTracker {
  private regions: Rectangle[] = []

  /**
   * Add a dirty region
   * @param x X coordinate
   * @param y Y coordinate
   * @param width Width of region
   * @param height Height of region
   */
  add(x: number, y: number, width: number, height: number): void {
    // Normalize coordinates
    if (width <= 0 || height <= 0) return

    this.regions.push({
      x: Math.floor(x),
      y: Math.floor(y),
      width: Math.ceil(width),
      height: Math.ceil(height),
    })
  }

  /**
   * Merge overlapping regions to minimize redraws
   * @returns Array of merged, non-overlapping rectangles
   */
  merge(): Rectangle[] {
    if (this.regions.length === 0) return []

    // Sort by y coordinate first, then x for consistent merging
    const sorted = [...this.regions].sort((a, b) => {
      if (a.y !== b.y) return a.y - b.y
      return a.x - b.x
    })

    const merged: Rectangle[] = [sorted[0]]

    for (let i = 1; i < sorted.length; i++) {
      const current = sorted[i]
      const last = merged[merged.length - 1]

      // Check if rectangles overlap or are adjacent
      if (this.rectanglesIntersectOrAdjacent(last, current)) {
        // Merge rectangles
        const boundingBox = this.getBoundingBox(last, current)
        merged[merged.length - 1] = boundingBox
      } else {
        merged.push(current)
      }
    }

    return merged
  }

  /**
   * Clear all tracked regions
   */
  clear(): void {
    this.regions = []
  }

  /**
   * Check if there are any dirty regions
   */
  isEmpty(): boolean {
    return this.regions.length === 0
  }

  /**
   * Get number of tracked regions (before merging)
   */
  size(): number {
    return this.regions.length
  }

  /**
   * Check if two rectangles intersect or are adjacent
   */
  private rectanglesIntersectOrAdjacent(a: Rectangle, b: Rectangle): boolean {
    return a.x <= b.x + b.width && b.x <= a.x + a.width && a.y <= b.y + b.height && b.y <= a.y + a.height
  }

  /**
   * Get bounding box that contains both rectangles
   */
  private getBoundingBox(a: Rectangle, b: Rectangle): Rectangle {
    const minX = Math.min(a.x, b.x)
    const minY = Math.min(a.y, b.y)
    const maxX = Math.max(a.x + a.width, b.x + b.width)
    const maxY = Math.max(a.y + a.height, b.y + b.height)

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    }
  }
}
