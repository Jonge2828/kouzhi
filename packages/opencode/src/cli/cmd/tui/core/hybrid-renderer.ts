import { CanvasRenderer, type Style } from "./canvas-renderer"
import type { Component } from "solid-js"

/**
 * HybridRenderer bridges SolidJS components with high-performance canvas rendering.
 *
 * This allows gradual migration from SolidJS virtual DOM rendering to custom
 * double-buffered rendering for text-heavy components while preserving
 * SolidJS for complex UI components.
 */
export class HybridRenderer {
  private canvasRenderer: CanvasRenderer
  private solidComponent: Component | null
  private isTextHeavy: boolean = false
  private textContent: string = ""
  private lastRenderTime: number = 0
  private renderCount: number = 0

  /**
   * Create a new HybridRenderer
   * @param width Terminal width in characters
   * @param height Terminal height in characters
   * @param solidComponent Optional SolidJS component for complex UI
   */
  constructor(width: number, height: number, solidComponent?: Component) {
    this.canvasRenderer = new CanvasRenderer(width, height)
    this.solidComponent = solidComponent || null

    // Analyze component to determine rendering strategy
    this.analyzeComponent()
  }

  /**
   * Analyze component to determine rendering strategy
   * In a real implementation, this would analyze content and update frequency
   */
  private analyzeComponent(): void {
    // For PoC, we'll default to text-heavy for streaming content
    this.isTextHeavy = true
  }

  /**
   * Write text content using high-performance canvas rendering
   * @param text Text to render
   * @param x X coordinate
   * @param y Y coordinate
   * @param style Optional styling
   */
  writeText(text: string, x: number, y: number, style?: Style): void {
    if (this.isTextHeavy) {
      // Use canvas renderer for text-heavy content
      this.canvasRenderer.write(text, x, y, style)
      this.textContent = this.canvasRenderer.getText()
    } else {
      // For non-text-heavy content, we'd use SolidJS
      // This is where we'd integrate with Solid's reactivity
      this.textContent = text
    }

    this.trackPerformance()
  }

  /**
   * Render component using appropriate strategy
   */
  render(): void {
    if (this.isTextHeavy) {
      // Use canvas renderer for text-heavy components
      this.renderWithCanvas()
    } else if (this.solidComponent) {
      // Use SolidJS for complex UI components
      this.renderWithSolid()
    }
  }

  /**
   * Render using canvas for performance
   */
  private renderWithCanvas(): void {
    // Swap buffers and render only dirty regions
    this.canvasRenderer.swapBuffers()
  }

  /**
   * Render using SolidJS for complex components
   */
  private renderWithSolid(): void {
    // Standard SolidJS rendering
    // This would be the existing rendering path
    // For PoC, we'll just log
    console.log("Rendering with SolidJS")
  }

  /**
   * Automatic migration based on performance metrics
   */
  migrateIfNeeded(): boolean {
    // In a real implementation, this would monitor performance
    // and automatically switch rendering strategies
    // For PoC, we'll use the predetermined strategy
    return this.isTextHeavy
  }

  /**
   * Track rendering performance for optimization decisions
   */
  private trackPerformance(): void {
    this.renderCount++
    const now = Date.now()

    // Track render frequency
    if (this.lastRenderTime > 0) {
      const timeSinceLast = now - this.lastRenderTime
      // In a real implementation, we'd use this data to optimize
    }

    this.lastRenderTime = now
  }

  /**
   * Get current text content
   */
  getText(): string {
    return this.textContent
  }

  /**
   * Check if this is a text-heavy component
   */
  isTextHeavyComponent(): boolean {
    return this.isTextHeavy
  }

  /**
   * Get canvas renderer for direct access
   */
  getCanvasRenderer(): CanvasRenderer {
    return this.canvasRenderer
  }

  /**
   * Update dimensions
   * @param width New width
   * @param height New height
   */
  resize(width: number, height: number): void {
    this.canvasRenderer.resize(width, height)
  }

  /**
   * Clear content
   */
  clear(): void {
    if (this.isTextHeavy) {
      // Clear canvas renderer
      const dims = this.canvasRenderer.getDimensions()
      this.canvasRenderer.clearRect(0, 0, dims.width, dims.height)
      this.textContent = ""
    } else {
      // For SolidJS components, we'd trigger a re-render with empty content
      this.textContent = ""
    }
  }
}
