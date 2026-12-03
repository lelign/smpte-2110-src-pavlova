---
title: Video Formats Reference
description: Reference tables for standard broadcast video formats — resolution, frame rate, sampling, bandwidth, SDI equivalents, JPEG XS bitrates, and link capacity for ST 2110 network design.
---

All bitrate figures on this page are for the RTP payload (video data only) unless explicitly labelled as wire rate. Wire rates include all protocol overhead: RTP header (12 bytes), UDP header (8 bytes), IP header (20 bytes), Ethernet header (14 bytes), and FCS (4 bytes). Figures assume 1500-byte standard MTU unless noted.

For ST 2110 network design, use the wire rate figures — these are the rates your switches must carry.

---

## Table 1: Standard Broadcast Video Formats

| Format | Common Name | Active Pixels (W × H) | Aspect Ratio | Scanning | Standard Frame Rates | Notes |
|--------|-------------|----------------------|--------------|----------|---------------------|-------|
| 720p | HD | 1280 × 720 | 16:9 | Progressive | 50, 59.94, 60 | Common in sports, news |
| 1080i | HD | 1920 × 1080 | 16:9 | Interlaced | 25 (50i), 29.97 (59.94i) | Legacy broadcast standard; frame = two fields |
| 1080p | HD / Full HD | 1920 × 1080 | 16:9 | Progressive | 23.98, 24, 25, 29.97, 30, 47.95, 48, 50, 59.94, 60 | Production standard |
| 2160p | UHD-1 / 4K | 3840 × 2160 | 16:9 | Progressive | 23.98, 24, 25, 29.97, 30, 50, 59.94, 60, 119.88, 120 | Consumer and broadcast 4K |
| 4320p | UHD-2 / 8K | 7680 × 4320 | 16:9 | Progressive | 23.98, 24, 25, 29.97, 30, 50, 59.94, 60 | SMPTE ST 2082 domain |
| DCI 2K | Digital Cinema 2K | 2048 × 1080 | ~1.90:1 (flat) / 2.39:1 (scope) | Progressive | 24, 25, 30, 48 | Cinema distribution |
| DCI 4K | Digital Cinema 4K | 4096 × 2160 | ~1.90:1 (flat) / 2.39:1 (scope) | Progressive | 24, 25, 30, 48 | Cinema distribution |

**Frame rate notation:** 59.94 = 60000/1001 ≈ 59.9401 fps. 29.97 = 30000/1001. 23.98 = 24000/1001. These are exact rational fractions, not rounded decimals.

---

## Table 2: Uncompressed Bandwidth per Format (10-bit 4:2:2)

Payload bitrate formula: `Width × Height × Frame_rate × Bits_per_pixel`

For 10-bit 4:2:2: bits_per_pixel = 20 (10 bits Y, 5 bits Cb, 5 bits Cr per pixel in the 4:2:2 model, giving 20 bits/pixel averaged).

Wire rate overhead at standard 1500-byte MTU adds approximately 8–10% to payload bitrate. At jumbo frame MTU (9000 bytes) overhead is approximately 3.5%.

| Format | Frame Rate | Payload Bitrate | Wire Rate (std MTU) | Wire Rate (9K MTU) |
|--------|------------|-----------------|--------------------|--------------------|
| 720p | 50 | 921.6 Mb/s | ~1.01 Gb/s | ~954 Mb/s |
| 720p | 59.94 | 1,103.3 Mb/s | ~1.21 Gb/s | ~1.14 Gb/s |
| 720p | 60 | 1,105.9 Mb/s | ~1.21 Gb/s | ~1.15 Gb/s |
| 1080i | 25 (50i) | 1,244.2 Mb/s | ~1.36 Gb/s | ~1.29 Gb/s |
| 1080i | 29.97 (59.94i) | 1,485.0 Mb/s | ~1.63 Gb/s | ~1.54 Gb/s |
| 1080p | 25 | 1,244.2 Mb/s | ~1.36 Gb/s | ~1.29 Gb/s |
| 1080p | 29.97 | 1,485.0 Mb/s | ~1.63 Gb/s | ~1.54 Gb/s |
| 1080p | 30 | 1,492.9 Mb/s | ~1.63 Gb/s | ~1.55 Gb/s |
| 1080p | 50 | 2,488.3 Mb/s | ~2.73 Gb/s | ~2.57 Gb/s |
| 1080p | 59.94 | 2,970.0 Mb/s | ~3.25 Gb/s | ~3.08 Gb/s |
| 1080p | 60 | 2,985.9 Mb/s | ~3.27 Gb/s | ~3.09 Gb/s |
| 2160p | 25 | 4,976.6 Mb/s | ~5.45 Gb/s | ~5.15 Gb/s |
| 2160p | 29.97 | 5,940.0 Mb/s | ~6.51 Gb/s | ~6.15 Gb/s |
| 2160p | 30 | 5,971.8 Mb/s | ~6.54 Gb/s | ~6.18 Gb/s |
| 2160p | 50 | 9,953.3 Mb/s | ~10.9 Gb/s | ~10.3 Gb/s |
| 2160p | 59.94 | 11,880.0 Mb/s | ~13.0 Gb/s | ~12.3 Gb/s |
| 2160p | 60 | 11,943.5 Mb/s | ~13.1 Gb/s | ~12.4 Gb/s |
| 4320p | 25 | 19,906.6 Mb/s | ~21.8 Gb/s | ~20.6 Gb/s |
| 4320p | 50 | 39,813.1 Mb/s | ~43.6 Gb/s | ~41.2 Gb/s |
| 4320p | 59.94 | 47,520.0 Mb/s | ~52.1 Gb/s | ~49.2 Gb/s |
| DCI 2K | 24 | 1,327.1 Mb/s | ~1.45 Gb/s | ~1.37 Gb/s |
| DCI 4K | 24 | 5,308.4 Mb/s | ~5.82 Gb/s | ~5.50 Gb/s |
| DCI 4K | 48 | 10,616.8 Mb/s | ~11.6 Gb/s | ~11.0 Gb/s |

**Note on 1080i:** Interlaced formats transmit two fields per frame. Each field contains half the active lines. The payload bitrate for 1080i/59.94 equals 1080p/29.97 — the same total pixel data is transmitted, just in two fields rather than one frame.

---

## Table 3: Bits per Pixel by Sampling and Depth

This table gives the bits consumed per original pixel (accounting for chroma subsampling).

| Sampling | 8-bit | 10-bit | 12-bit | 16-bit |
|----------|-------|--------|--------|--------|
| 4:2:0 | 12 | 15 | 18 | 24 |
| 4:2:2 | 16 | 20 | 24 | 32 |
| 4:4:4 | 24 | 30 | 36 | 48 |
| 4:4:4:4 (with alpha) | 32 | 40 | 48 | 64 |
| RAW (Bayer) | 8 | 10 | 12 | 16 |

**Sampling definitions:**
- **4:2:0** — Full luminance, half horizontal and half vertical chroma resolution. Used in H.264/H.265, consumer delivery. Not common in broadcast production.
- **4:2:2** — Full luminance, half horizontal chroma resolution. Standard broadcast production format. ST 2110-20 default.
- **4:4:4** — Full luminance and full chroma at every pixel. Used in high-end production and compositing.
- **4:4:4:4** — As 4:4:4 plus full-resolution alpha channel. Used in compositing and graphics workflows.

To calculate payload bitrate: `Width × Height × Frame_rate × Bits_per_pixel_from_table`

Example: 1080p/50, 12-bit 4:4:4 = 1920 × 1080 × 50 × 36 = 3,732.5 Mb/s

---

## Table 4: SDI Format Equivalents

| SDI Standard | Common Name | SDI Wire Rate | Equivalent ST 2110 Format | ST 2110-20 Payload Rate |
|-------------|-------------|--------------|--------------------------|------------------------|
| SMPTE 259M | SD-SDI | 270 Mb/s | 486i/29.97 or 576i/25 10-bit 4:2:2 | 244.4 Mb/s (NTSC) / 248.8 Mb/s (PAL) |
| SMPTE 292M | HD-SDI | 1.485 Gb/s | 1080i/29.97 or 720p/59.94 10-bit 4:2:2 | 1,485.0 Mb/s / 1,103.3 Mb/s |
| SMPTE 424M | 3G-SDI Level A | 2.97 Gb/s | 1080p/59.94 10-bit 4:2:2 | 2,970.0 Mb/s |
| SMPTE 424M | 3G-SDI Level B | 2.97 Gb/s | 1080p/59.94 as dual-link HD | 2,970.0 Mb/s (combined) |
| SMPTE 2081 | 6G-SDI | 5.94 Gb/s | 2160p/29.97 or 1080p/59.94 10-bit 4:2:2 | 5,940.0 Mb/s / 2,970.0 Mb/s |
| SMPTE 2082 | 12G-SDI | 11.88 Gb/s | 2160p/59.94 10-bit 4:2:2 | 11,880.0 Mb/s |
| Quad-link 12G | — | 4 × 11.88 Gb/s | 4320p/59.94 10-bit 4:2:2 | 47,520.0 Mb/s |

**Key difference:** SDI wire rate includes blanking intervals, embedded audio, and ANC data — the SDI signal is larger than its active video payload. ST 2110-20 carries only active video pixels. ST 2110-30 and ST 2110-40 carry audio and ANC separately. The ST 2110 payload rate is therefore lower than the SDI wire rate for equivalent video content.

---

## Table 5: JPEG XS Compressed Bitrates

JPEG XS (ISO 21122, carried per ST 2110-22) is a wavelet codec with sub-frame latency suitable for production and contribution. Quality is specified by compression ratio (uncompressed:compressed).

Payload rates below. Wire rates add approximately 3–4% overhead.

### 1080p Formats

| Format | Frame Rate | Uncompressed (10-bit 4:2:2) | 3:1 | 5:1 | 8:1 | 10:1 | 15:1 |
|--------|------------|---------------------------|-----|-----|-----|------|------|
| 1080p | 25 | 1,244 Mb/s | 415 Mb/s | 249 Mb/s | 156 Mb/s | 124 Mb/s | 83 Mb/s |
| 1080p | 29.97 | 1,485 Mb/s | 495 Mb/s | 297 Mb/s | 186 Mb/s | 149 Mb/s | 99 Mb/s |
| 1080p | 50 | 2,488 Mb/s | 829 Mb/s | 498 Mb/s | 311 Mb/s | 249 Mb/s | 166 Mb/s |
| 1080p | 59.94 | 2,970 Mb/s | 990 Mb/s | 594 Mb/s | 371 Mb/s | 297 Mb/s | 198 Mb/s |

### 2160p (UHD-1 / 4K) Formats

| Format | Frame Rate | Uncompressed (10-bit 4:2:2) | 3:1 | 5:1 | 8:1 | 10:1 | 15:1 |
|--------|------------|---------------------------|-----|-----|-----|------|------|
| 2160p | 25 | 4,977 Mb/s | 1,659 Mb/s | 995 Mb/s | 622 Mb/s | 498 Mb/s | 332 Mb/s |
| 2160p | 29.97 | 5,940 Mb/s | 1,980 Mb/s | 1,188 Mb/s | 743 Mb/s | 594 Mb/s | 396 Mb/s |
| 2160p | 50 | 9,953 Mb/s | 3,318 Mb/s | 1,991 Mb/s | 1,244 Mb/s | 995 Mb/s | 664 Mb/s |
| 2160p | 59.94 | 11,880 Mb/s | 3,960 Mb/s | 2,376 Mb/s | 1,485 Mb/s | 1,188 Mb/s | 792 Mb/s |

**Practical quality guidance:**
- **3:1 to 5:1** — Visually lossless for most content; suitable for master recording and primary production.
- **8:1** — Indistinguishable from uncompressed in most production monitoring contexts.
- **10:1** — Suitable for contribution feeds; may show minor artefacts on highly detailed or high-motion content.
- **15:1** — Economical WAN transport; perceptible degradation on some content.

---

## Table 6: Link Capacity — Streams per Link

How many uncompressed 10-bit 4:2:2 ST 2110-20 video streams fit on common link speeds. Figures use wire rates at 9000-byte jumbo MTU (lower overhead, higher payload efficiency). Assumes no other traffic on the link.

### 10GbE (9.99 Gb/s usable at L1)

| Format | Frame Rate | Wire Rate (9K MTU) | Streams per 10GbE |
|--------|------------|-------------------|------------------|
| 720p | 59.94 | ~1.14 Gb/s | 8 |
| 1080i | 29.97 (59.94i) | ~1.54 Gb/s | 6 |
| 1080p | 29.97 | ~1.54 Gb/s | 6 |
| 1080p | 59.94 | ~3.08 Gb/s | 3 |
| 2160p | 29.97 | ~6.15 Gb/s | 1 |
| 2160p | 59.94 | ~12.3 Gb/s | 0 (exceeds link) |

### 25GbE (24.97 Gb/s usable at L1)

| Format | Frame Rate | Wire Rate (9K MTU) | Streams per 25GbE |
|--------|------------|-------------------|------------------|
| 1080p | 59.94 | ~3.08 Gb/s | 8 |
| 2160p | 29.97 | ~6.15 Gb/s | 4 |
| 2160p | 59.94 | ~12.3 Gb/s | 2 |
| 4320p | 29.97 | ~20.6 Gb/s | 1 |
| 4320p | 59.94 | ~49.2 Gb/s | 0 (exceeds link) |

### 100GbE (99.9 Gb/s usable at L1)

| Format | Frame Rate | Wire Rate (9K MTU) | Streams per 100GbE |
|--------|------------|-------------------|--------------------|
| 1080p | 59.94 | ~3.08 Gb/s | 32 |
| 2160p | 59.94 | ~12.3 Gb/s | 8 |
| 4320p | 59.94 | ~49.2 Gb/s | 2 |

### 400GbE (399.9 Gb/s usable at L1)

| Format | Frame Rate | Wire Rate (9K MTU) | Streams per 400GbE |
|--------|------------|-------------------|--------------------|
| 1080p | 59.94 | ~3.08 Gb/s | 129 |
| 2160p | 59.94 | ~12.3 Gb/s | 32 |
| 4320p | 59.94 | ~49.2 Gb/s | 8 |

**Network design note:** These figures represent theoretical maximums with video traffic only. Real facilities carry ST 2022-7 redundant copies (effectively doubling bandwidth), ST 2110-30 audio streams, ST 2110-40 ANC streams, NMOS control traffic, PTP, and management traffic. A conservative design budget is 50–60% of theoretical link capacity for media traffic, leaving headroom for redundancy and control plane traffic.

ST 2022-7 doubles the required bandwidth for each protected stream — a 2160p/59.94 stream protected with ST 2022-7 requires two copies of the stream on separate paths, consuming approximately 24.6 Gb/s of total network bandwidth (12.3 Gb/s on each path).
