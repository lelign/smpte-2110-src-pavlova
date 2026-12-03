---
title: SDP Files
description: What Session Description Protocol files are, what they contain, and how ST 2110 systems use them to describe and negotiate media streams.
---

SDP — Session Description Protocol — is how ST 2110 devices describe their media streams. An SDP file is a plain-text document that tells a receiver everything it needs to find, receive, and decode a stream: the multicast address, port, payload type, video format, frame rate, sampling structure, and timing parameters.

There is no SDI equivalent. On a coax plant, the signal carries its own embedded timing and metadata; a monitor just locks up. On an IP network, a receiver gets nothing until someone tells it where to look and what to expect. That document is the SDP.

---

## The Label on the Cable Analogy

Think of SDI routing like this: you plug a cable in and the signal either locks or it doesn't. The format is implicit — the receiver figures it out from the signal itself.

IP is different. A multicast stream is invisible until a device deliberately joins the group. And once it joins, the packets arrive as raw bytes. The receiver cannot infer sampling structure, frame rate, or colorimetry from the RTP payload alone. The SDP is the label you attach to every stream. Without it, the receiver is reading unlabeled tapes.

---

## SDP Fundamentals

SDP is defined in RFC 4566 (superseded by RFC 8866). It uses a dead-simple line format: `type=value`. Each line is exactly one field. Lines cannot wrap. Order matters in some sections. The file is always UTF-8 plain text.

SDP was originally designed for session announcement (SIP, SAP) but in the ST 2110 world it is used as a static configuration document — you write one per stream, store it somewhere, and give it to receivers that need to tune in.

---

## Annotated ST 2110-20 Video SDP

This is a complete, real-world SDP for a 1080i59.94 video stream conforming to ST 2110-20. Every line is explained.

```
v=0
o=- 1443716955 1443716955 IN IP4 192.168.1.10
s=Camera 1 Video
t=0 0
a=group:DUP primary secondary
```

```
m=video 5000 RTP/AVP 96
c=IN IP4 239.1.1.1/32
a=source-filter: incl IN IP4 239.1.1.1 192.168.1.10
a=rtpmap:96 raw/90000
a=fmtp:96 sampling=YCbCr-4:2:2; width=1920; height=1080; exactframerate=30000/1001; depth=10; TCS=SDR; colorimetry=BT709; PM=2110GPM; SSN=ST2110-20:2017; TP=2110TPN; interlace
a=ts-refclk:ptp=IEEE1588-2008:39-A7-94-FF-FE-02-C4-D4:127
a=mediaclk:direct=0
```

### Session-Level Lines

**`v=0`**
Protocol version. Always 0. This field has never been incremented in the history of SDP. It exists; it is always 0.

**`o=- 1443716955 1443716955 IN IP4 192.168.1.10`**
Origin. Fields: username, session-id, version, network-type, address-type, originator-address. The `-` username is conventional for systems without user accounts. The two timestamps are the session creation and modification time (seconds since NTP epoch). The IP address is the originator — usually the device generating the stream.

**`s=Camera 1 Video`**
Session name. Freeform human-readable label. In NMOS deployments, this is often populated automatically from the flow label.

**`t=0 0`**
Timing. Start and stop time. Both zero means the session is permanent (no scheduled end). This is always `t=0 0` in ST 2110.

**`a=group:DUP primary secondary`**
ST 2022-7 redundancy grouping. This attribute links two media sections (`primary` and `secondary`) and tells the receiver they carry identical content on separate networks. The `DUP` tag means "duplicate." When you have a single non-redundant stream, omit this line.

### Media-Level Lines

**`m=video 5000 RTP/AVP 96`**
Media announcement. Type (`video`), base port (`5000`), transport profile (`RTP/AVP`), and payload type (`96`). Port 5000 carries RTP data. Port 5001 carries RTCP control (always base port + 1). Payload type 96–127 are dynamic — the mapping to actual format is declared in `a=rtpmap`.

**`c=IN IP4 239.1.1.1/32`**
Connection data. Network type (`IN` = Internet), address type (`IP4`), multicast group address. The `/32` suffix is the TTL for IPv4 multicast — 32 is standard for facility-internal multicast. This is the address the receiver joins to get the stream.

**`a=source-filter: incl IN IP4 239.1.1.1 192.168.1.10`**
Source-Specific Multicast (SSM) filter. `incl` means "only accept packets from this source." The first address is the multicast group; the second is the sender's unicast IP. This is mandatory for ST 2110 — SSM prevents receiving streams from unintended sources sharing the same multicast address.

**`a=rtpmap:96 raw/90000`**
Payload type mapping. Payload type 96 maps to format `raw` (uncompressed) with 90000 Hz RTP clock. All ST 2110-20 video uses a 90 kHz RTP clock regardless of frame rate.

**`a=fmtp:96 sampling=YCbCr-4:2:2; width=1920; height=1080; exactframerate=30000/1001; depth=10; TCS=SDR; colorimetry=BT709; PM=2110GPM; SSN=ST2110-20:2017; TP=2110TPN; interlace`**
Format parameters. This is the most important and most error-prone line in the entire SDP. Each semicolon-separated parameter is defined by ST 2110-20:

- `sampling=YCbCr-4:2:2` — Sampling structure. Valid values include `YCbCr-4:2:2`, `YCbCr-4:4:4`, `RGB`, `YCbCr-4:2:0`.
- `width=1920` — Raster width in pixels.
- `height=1080` — Raster height in pixels (active lines).
- `exactframerate=30000/1001` — Frame rate as an exact integer ratio. This is critical. `29.97` is wrong. `30` is wrong for 1080i59.94. The correct form is `30000/1001`. For 25 Hz: `25`. For 50 Hz: `50`. For 23.98: `24000/1001`. For 59.94: `60000/1001`.
- `depth=10` — Bit depth. 8 or 10 for ST 2110-20.
- `TCS=SDR` — Transfer Characteristic System. `SDR` for standard dynamic range; `PQ` for HDR10/Dolby Vision PQ; `HLG` for hybrid log-gamma.
- `colorimetry=BT709` — Color primaries. `BT709` for HD; `BT2020` for UHD/HDR; `BT601` for SD.
- `PM=2110GPM` — Packing mode. `2110GPM` (General Packing Mode) is the standard. `2110BPM` (Block Packing Mode) exists but is rare.
- `SSN=ST2110-20:2017` — Standard and version declaration.
- `TP=2110TPN` — Traffic shaping. `2110TPN` (narrow) is standard; `2110TPNL` (narrow linear) and `2110TPW` (wide) also exist. Mismatched TP between sender and receiver can cause buffer overruns at ingress.
- `interlace` — Indicates interlaced content. Omit this parameter for progressive.

**`a=ts-refclk:ptp=IEEE1588-2008:39-A7-94-FF-FE-02-C4-D4:127`**
Timing reference clock. This tells the receiver which PTP grandmaster the sender is locked to, and on which PTP domain. Format: `IEEE1588-2008:[EUI-64 of grandmaster]:[domain number]`. The EUI-64 is the grandmaster clock's hardware identifier (derived from its MAC address). Domain 127 is the SMPTE ST 2059 default. If this does not match the receiver's PTP grandmaster identity, the receiver knows timing is mismatched.

**`a=mediaclk:direct=0`**
Media clock offset. `direct=0` means the RTP timestamps directly track the PTP epoch with no offset. This is the standard value for ST 2110.

---

## Annotated ST 2110-30 Audio SDP

A 1080i59.94 companion audio stream: 16 channels of PCM at 48 kHz.

```
v=0
o=- 1443716955 1443716955 IN IP4 192.168.1.10
s=Camera 1 Audio
t=0 0
```

```
m=audio 5002 RTP/AVP 97
c=IN IP4 239.1.2.1/32
a=source-filter: incl IN IP4 239.1.2.1 192.168.1.10
a=rtpmap:97 L24/48000/16
a=fmtp:97 channel-order=SMPTE2110.(ST,ST,ST,ST,ST,ST,ST,ST)
a=ptime:1
a=ts-refclk:ptp=IEEE1588-2008:39-A7-94-FF-FE-02-C4-D4:127
a=mediaclk:direct=0
```

**`m=audio 5002 RTP/AVP 97`**
Audio stream on port 5002. Note the video was on 5000/5001 (RTP/RTCP). Audio uses 5002/5003. Payload type 97 — different dynamic PT from the video stream.

**`c=IN IP4 239.1.2.1/32`**
Separate multicast address from the video. Each essence flow is its own multicast group. Camera 1 video might be 239.1.1.1; camera 1 audio is 239.1.2.1. They are independent flows the receiver joins separately.

**`a=rtpmap:97 L24/48000/16`**
Payload type 97 maps to format `L24` (24-bit linear PCM), sample rate 48000 Hz, 16 channels. The three fields are format/clock-rate/channels.

**`a=fmtp:97 channel-order=SMPTE2110.(ST,ST,ST,ST,ST,ST,ST,ST)`**
Channel order defines how channels map to audio groups. Each grouping in the parentheses describes a set of channels, and they must add up to the total channel count. Here, 8 stereo pairs (ST) = 16 channels. Other valid groupings include: `(M)` for mono, `(51)` for 5.1 surround (6 channels), `(71)` for 7.1 (8 channels), `(222)` for 22.2 (24 channels). This is defined in ST 2110-30.

**`a=ptime:1`**
Packet time in milliseconds. 1 ms is standard for ST 2110-30 (giving 48 samples per packet at 48 kHz). Other values defined by ST 2110-30: 0.125 ms is the minimum.

---

## Annotated ST 2110-40 Ancillary SDP

Ancillary data (VANC/HANC) for the same camera — closed captions, timecode, AFD.

```
v=0
o=- 1443716955 1443716955 IN IP4 192.168.1.10
s=Camera 1 Ancillary
t=0 0
```

```
m=video 5004 RTP/AVP 100
c=IN IP4 239.1.3.1/32
a=source-filter: incl IN IP4 239.1.3.1 192.168.1.10
a=rtpmap:100 smpte291/90000
a=fmtp:100 DID_SDID=0x6101; VPID_Code=134
a=ts-refclk:ptp=IEEE1588-2008:39-A7-94-FF-FE-02-C4-D4:127
a=mediaclk:direct=0
```

**`m=video 5004 RTP/AVP 100`**
ST 2110-40 uses media type `video` even though it carries ancillary data — this is the RFC classification for the `smpte291` payload format.

**`a=rtpmap:100 smpte291/90000`**
The SMPTE 291 payload format at 90 kHz clock — same as video.

**`a=fmtp:100 DID_SDID=0x6101; VPID_Code=134`**
`DID_SDID` identifies the ANC data type this stream carries. `0x61 0x01` is the DID/SDID pair for CEA-608 closed captions embedded in CEA-708 (VANC). `VPID_Code=134` (0x86) identifies the video signal format this ancillary data accompanies — 134 maps to 1080i59.94. Multiple `DID_SDID` values can appear in one stream; list them comma-separated.

---

## ST 2022-7 Redundancy: Dual SDP

For ST 2022-7 seamless protection switching, a single SDP describes two parallel network paths. The session-level `a=group:DUP` attribute links two `m=` sections — one per network path.

```
v=0
o=- 1443716955 1443716955 IN IP4 192.168.1.10
s=Camera 1 Video (Redundant)
t=0 0
a=group:DUP primary secondary

m=video 5000 RTP/AVP 96
c=IN IP4 239.1.1.1/32
a=source-filter: incl IN IP4 239.1.1.1 192.168.1.10
a=rtpmap:96 raw/90000
a=fmtp:96 sampling=YCbCr-4:2:2; width=1920; height=1080; exactframerate=30000/1001; depth=10; TCS=SDR; colorimetry=BT709; PM=2110GPM; SSN=ST2110-20:2017; TP=2110TPN; interlace
a=ts-refclk:ptp=IEEE1588-2008:39-A7-94-FF-FE-02-C4-D4:127
a=mediaclk:direct=0
a=mid:primary

m=video 5000 RTP/AVP 96
c=IN IP4 239.2.1.1/32
a=source-filter: incl IN IP4 239.2.1.1 192.168.1.20
a=rtpmap:96 raw/90000
a=fmtp:96 sampling=YCbCr-4:2:2; width=1920; height=1080; exactframerate=30000/1001; depth=10; TCS=SDR; colorimetry=BT709; PM=2110GPM; SSN=ST2110-20:2017; TP=2110TPN; interlace
a=ts-refclk:ptp=IEEE1588-2008:39-A7-94-FF-FE-02-C4-D4:127
a=mediaclk:direct=0
a=mid:secondary
```

The `a=mid:primary` and `a=mid:secondary` attributes label each `m=` section. The `a=group:DUP primary secondary` at session level links them. Receivers that understand ST 2022-7 receive both streams simultaneously and use sequence number comparison to select the better packet on every delivery interval — typically every RTP packet. The two `c=` lines point to different multicast addresses on different physical networks (the A and B legs of a 2022-7 fabric).

---

## How SDP Is Distributed

### With NMOS

In a managed NMOS deployment (IS-04 / IS-05):

1. Each device registers with an NMOS Registry and publishes its senders, including the SDP for each flow.
2. A controller queries the registry to discover available streams.
3. When making a connection, the controller uses IS-05 to push the sender's SDP to the receiver, activating the connection.

The engineer never handles SDP files directly. The system manages them.

### Without NMOS

Without an NMOS controller, SDPs must be exchanged manually. In practice this means:

- Copying the SDP text from a device's web UI and pasting it into the receiving device's web UI
- Exporting `.sdp` files and moving them via USB drive or shared network folder
- Emailing SDP files between engineers working on different parts of the signal chain

This is workable for small installations or commissioning, but it does not scale. Every format change (switching a camera from 1080i to 1080p, for example) requires regenerating and redistributing the SDP to every receiver of that stream.

---

## Common SDP Errors

These are the mistakes that most reliably break ST 2110 streams.

**Wrong `exactframerate` format**
Using `29.97` instead of `30000/1001` will cause receivers to reject the stream or mishandle timestamps. Always use the integer ratio form. Reference: 23.98 Hz = `24000/1001`, 29.97 Hz = `30000/1001`, 59.94 Hz = `60000/1001`.

**Wrong PTP grandmaster EUI-64 in `a=ts-refclk`**
This is usually copy-paste error. If the EUI-64 in the SDP does not match the facility's actual grandmaster, receivers that validate this field will refuse to connect. Some receivers silently ignore it; others treat it as a fatal mismatch. Always verify the EUI-64 against the live grandmaster identity.

**Wrong PTP domain**
SMPTE ST 2059 specifies domain 127. If your grandmaster is running on domain 0 (the IEEE default) and your SDP says 127, receivers will report a timing mismatch. Confirm the domain number matches your grandmaster configuration.

**Missing `a=source-filter`**
Omitting the SSM filter means the stream is ASM (Any-Source Multicast). This works with IGMPv2 switches but leaves the receiver open to receiving traffic from any sender joining that multicast group. ST 2110 requires SSM; equipment validation may reject SDPs lacking `a=source-filter`.

**`interlace` present on progressive streams**
This flag should be present for interlaced content and absent for progressive. Having it wrong causes frame doublers and de-interlacers to behave incorrectly.

**Port number conflicts**
If two streams on the same device use the same port number on the same multicast address, both streams are broken. Even port numbers for RTP, odd for RTCP. Keep a port allocation spreadsheet for any facility of meaningful size.

**`sampling` parameter mismatch**
Declaring `YCbCr-4:2:2` when the sender is actually generating `YCbCr-4:4:4` means receivers allocate buffer space for the wrong amount of data and decode incorrectly or fail.
