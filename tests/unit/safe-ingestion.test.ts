// tests/unit/safe-ingestion.test.ts
// Sprint 1: runnable checks for the ingestion guards.
// Ponytail: one test per non-trivial guard; no test frameworks beyond Vitest
// (already installed). No fixtures on disk — all synthetic buffers.

import { describe, it, expect } from 'vitest'
import {
  validateFileBuffer,
  SafeIngestionError,
} from '../../lib/safe-ingestion'

// ─── Helper: build a minimal PDF header buffer ───────────────────────────────
function pdfBuf(extra = Buffer.alloc(0)): Buffer {
  return Buffer.concat([Buffer.from('%PDF-1.4\n'), extra])
}

// ─── Helper: build a minimal PK (ZIP) header buffer ─────────────────────────
function zipBuf(): Buffer {
  // PK\x03\x04 — the magic bytes all Office Open XML files start with
  return Buffer.from([0x50, 0x4b, 0x03, 0x04, ...new Array(16).fill(0)])
}

// ─── Helper: PE/MZ executable header ────────────────────────────────────────
function exeBuf(): Buffer {
  return Buffer.from([0x4d, 0x5a, 0x90, 0x00, ...new Array(12).fill(0)])
}

// ─── Helper: 1 MB of zeros (valid size, invalid for PDF) ─────────────────────
function junkBuf(bytes = 1024): Buffer {
  return Buffer.alloc(bytes, 0x00)
}

describe('validateFileBuffer', () => {
  // ── Empty file ───────────────────────────────────────────────────────────────
  it('rejects empty buffer', () => {
    expect(() => validateFileBuffer(Buffer.alloc(0), 'test.pdf'))
      .toThrow(SafeIngestionError)
  })

  it('rejects empty file with correct code', () => {
    try {
      validateFileBuffer(Buffer.alloc(0), 'test.pdf')
    } catch (e) {
      expect((e as SafeIngestionError).code).toBe('EMPTY_FILE')
    }
  })

  // ── File too large ────────────────────────────────────────────────────────────
  it('rejects files over 50 MB', () => {
    // Build a buffer just over the limit
    const tooBig = Buffer.alloc(50 * 1024 * 1024 + 1)
    // Write PDF magic so it doesn't fail on magic check first
    Buffer.from('%PDF-1.4').copy(tooBig)
    expect(() => validateFileBuffer(tooBig, 'big.pdf'))
      .toThrowError(SafeIngestionError)
  })

  // ── Executable rejection ──────────────────────────────────────────────────────
  it('rejects PE/DOS executables (.exe renamed to .pdf)', () => {
    expect(() => validateFileBuffer(exeBuf(), 'malware.pdf'))
      .toThrow(SafeIngestionError)
  })

  it('returns EXECUTABLE_SIGNATURE code for executables', () => {
    try {
      validateFileBuffer(exeBuf(), 'malware.pdf')
    } catch (e) {
      expect((e as SafeIngestionError).code).toBe('EXECUTABLE_SIGNATURE')
    }
  })

  // ── Magic-byte mismatch ───────────────────────────────────────────────────────
  it('rejects a .pdf file with ZIP magic bytes (spoofed extension)', () => {
    // ZIP magic but .pdf extension — classic spoof
    expect(() => validateFileBuffer(zipBuf(), 'notapdf.pdf'))
      .toThrow(SafeIngestionError)
  })

  it('returns WRONG_MAGIC for extension/content mismatch', () => {
    try {
      validateFileBuffer(zipBuf(), 'notapdf.pdf')
    } catch (e) {
      expect((e as SafeIngestionError).code).toBe('WRONG_MAGIC')
    }
  })

  it('rejects a .docx file without ZIP magic', () => {
    // Random bytes masquerading as a DOCX
    expect(() => validateFileBuffer(junkBuf(), 'fake.docx'))
      .toThrow(SafeIngestionError)
  })

  // ── Valid files pass ──────────────────────────────────────────────────────────
  it('accepts a valid PDF buffer', () => {
    expect(() => validateFileBuffer(pdfBuf(), 'real.pdf')).not.toThrow()
  })

  it('accepts a valid ZIP/DOCX buffer', () => {
    expect(() => validateFileBuffer(zipBuf(), 'real.docx')).not.toThrow()
  })

  it('accepts a plain-text file with no extension gate', () => {
    const txt = Buffer.from('Hello world, this is a plain text file.\n')
    expect(() => validateFileBuffer(txt, 'notes.txt')).not.toThrow()
  })
})

// ─── SafeIngestionError is properly typed ────────────────────────────────────
describe('SafeIngestionError', () => {
  it('is an instance of Error', () => {
    const e = new SafeIngestionError('EMPTY_FILE', 'empty')
    expect(e).toBeInstanceOf(Error)
    expect(e.code).toBe('EMPTY_FILE')
    expect(e.name).toBe('SafeIngestionError')
  })
})
