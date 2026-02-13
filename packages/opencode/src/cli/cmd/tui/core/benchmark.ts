import { GapBuffer } from "./gap-buffer"
import { CanvasRenderer } from "./canvas-renderer"
import { performance } from "perf_hooks"

/**
 * Benchmark suite for testing performance improvements
 */
export class Benchmark {
  /**
   * Benchmark gap buffer vs array operations
   */
  static textOperations(): void {
    console.log("=== Text Operations Benchmark ===")

    // Test data
    const iterations = 10000
    const testText = "Hello, World! "

    // Gap Buffer Test
    console.log("Testing Gap Buffer...")
    const gapBuffer = new GapBuffer()

    const gapStart = performance.now()
    for (let i = 0; i < iterations; i++) {
      gapBuffer.insert(Math.floor(Math.random() * gapBuffer.length), testText)
    }
    const gapEnd = performance.now()

    console.log(`Gap Buffer: ${(gapEnd - gapStart).toFixed(2)}ms`)

    // Array Test (naive implementation)
    console.log("Testing Array...")
    let arrayBuffer: string[] = []

    const arrayStart = performance.now()
    for (let i = 0; i < iterations; i++) {
      const pos = Math.floor(Math.random() * arrayBuffer.length)
      arrayBuffer = [...arrayBuffer.slice(0, pos), ...testText.split(""), ...arrayBuffer.slice(pos)]
    }
    const arrayEnd = performance.now()

    console.log(`Array: ${(arrayEnd - arrayStart).toFixed(2)}ms`)
    console.log(`Improvement: ${((arrayEnd - arrayStart) / (gapEnd - gapStart)).toFixed(1)}x faster`)
  }

  /**
   * Benchmark memory usage
   */
  static memoryUsage(): void {
    console.log("\n=== Memory Usage Benchmark ===")

    // Test with 100k characters
    const charCount = 100000

    // Gap Buffer
    const gapStartMem = process.memoryUsage().heapUsed
    const gapBuffer = new GapBuffer()

    for (let i = 0; i < charCount; i++) {
      gapBuffer.insert(gapBuffer.length, "A")
    }

    const gapEndMem = process.memoryUsage().heapUsed
    console.log(`Gap Buffer memory usage: ${((gapEndMem - gapStartMem) / 1024 / 1024).toFixed(2)} MB`)

    // Array
    const arrayStartMem = process.memoryUsage().heapUsed
    let arrayBuffer: string[] = []

    for (let i = 0; i < charCount; i++) {
      arrayBuffer.push("A")
    }

    const arrayEndMem = process.memoryUsage().heapUsed
    console.log(`Array memory usage: ${((arrayEndMem - arrayStartMem) / 1024 / 1024).toFixed(2)} MB`)
  }

  /**
   * Simulate LLM streaming performance
   */
  static llmStreaming(): void {
    console.log("\n=== LLM Streaming Simulation ===")

    // Simulate 1000 character updates (typical LLM response)
    const updates = 1000

    // Gap Buffer approach
    const gapBuffer = new GapBuffer()
    const gapStart = performance.now()

    for (let i = 0; i < updates; i++) {
      gapBuffer.insert(gapBuffer.length, "A")
    }

    const gapEnd = performance.now()
    console.log(`Gap Buffer streaming: ${(gapEnd - gapStart).toFixed(2)}ms`)

    // Array approach
    let stringBuffer = ""
    const arrayStart = performance.now()

    for (let i = 0; i < updates; i++) {
      stringBuffer += "A"
    }

    const arrayEnd = performance.now()
    console.log(`String concatenation: ${(arrayEnd - arrayStart).toFixed(2)}ms`)

    // Canvas renderer approach
    const canvas = new CanvasRenderer(80, 25)
    const canvasStart = performance.now()

    for (let i = 0; i < updates; i++) {
      canvas.write("A", i % 80, Math.floor(i / 80))
    }
    canvas.swapBuffers()

    const canvasEnd = performance.now()
    console.log(`Canvas renderer: ${(canvasEnd - canvasStart).toFixed(2)}ms`)
  }

  /**
   * Run all benchmarks
   */
  static runAll(): void {
    console.log("Running Performance Benchmarks...\n")

    this.textOperations()
    this.memoryUsage()
    this.llmStreaming()

    console.log("\n=== Benchmark Complete ===")
  }
}

// If run directly, execute benchmarks
if (import.meta.main) {
  Benchmark.runAll()
}
