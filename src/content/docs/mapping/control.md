---
title: Control & Management
description: How SDI control protocols (SW-P-08, GVG Native, tally) map to NMOS and IP-based control in ST 2110 facilities.
---

SDI facilities rely on a collection of proprietary and semi-standard control protocols — SW-P-08 for router control, GVG Native for automation, RS-422 for machine control, tally systems tied to physical wiring. In ST 2110, NMOS (Networked Media Open Specifications) provides an open, REST-based alternative for device discovery (IS-04) and connection management (IS-05), with further specs covering audio levels (IS-08) and event/tally signalling (IS-07). This page maps the familiar control vocabulary to its IP equivalents.

## Core Concept Mapping

| SDI / Legacy Concept | IP / NMOS Equivalent | Notes |
|---|---|---|
| Router control protocol (SW-P-08, GVG NP) | NMOS IS-05 Connection Management | REST API, HTTP PUT, JSON payloads |
| Router control panel | NMOS broadcast controller UI | Software application, talks IS-05 to devices |
| Tally system (physical wiring) | NMOS IS-07 Event & Tally, or vendor-specific | Software events replace voltage-level GPIO |
| GPI input (contact closure) | MQTT message, IS-07 event, REST webhook | Hardware contact closure → software event |
| GPO output (relay closure) | MQTT, IS-07, or vendor REST API | Software event triggers hardware output on a gateway device |
| UMD (Under Monitor Display) | TSL UMD protocol over IP (UDP), or NMOS IS-07 | TSL UMD v3.1/5 run over UDP — well-established IP transition |
| Device configuration (DIP switches, menus) | IP address, PTP domain, multicast config, SDP | IP devices require substantially more configuration than SDI |
| SW-P-08 to NMOS | Gateway/converter device | Software or hardware translators exist from all major vendors |
| Automation system integration | NMOS IS-05, or vendor proprietary API | Viz Mosart, Ross OverDrive, and others support NMOS directly |

## Router Control: SW-P-08 to IS-05

### SW-P-08 (Probel/Snell Protocol)

SW-P-08 was developed by Probel (later Snell & Wilcox, later Grass Valley) and has been the de facto standard for router control in broadcast facilities since the 1990s. It runs over RS-422 serial or TCP/IP. The protocol is binary: a crosspoint command is a short byte sequence specifying the source number, destination number, and level. The router acknowledges with a confirmation or a tally update indicating the current routing state.

Key characteristics of SW-P-08:
- Binary protocol, not human-readable
- Crosspoint commands are source/destination index pairs with a level byte
- Router tally (current routing state) returned as a matrix snapshot
- Panel-to-router and automation-to-router both use the same protocol
- TCP port 2000 is the convention for SW-P-08 over IP (though not standardised)
- No concept of device discovery, flow metadata, or transport parameters

Other common legacy router control protocols follow the same pattern: GVG Native Protocol (NP), Leitch Protocol, Utah Scientific, and Miranda/Grass Valley NP all encode crosspoint commands as binary or simple ASCII sequences over serial or TCP.

### NMOS IS-05 (Connection Management)

NMOS IS-05 (AMWA Networked Media Open Specifications, Connection Management API, currently v1.1) is an HTTP REST API. Every ST 2110 device exposes IS-05 endpoints. A routing operation is an HTTP PUT to the receiver's staged endpoint:

```
PUT /x-nmos/connection/v1.1/single/receivers/{receiver-id}/staged
Content-Type: application/json

{
  "sender_id": "e5e89c34-8b12-4c9f-b3e1-1a2b3c4d5e6f",
  "master_enable": true,
  "activation": {
    "mode": "activate_immediate"
  },
  "transport_params": [
    {
      "destination_ip": "239.100.10.1",
      "destination_port": 5004,
      "interface_ip": "192.168.10.20"
    }
  ]
}
```

The receiver activates the connection, sends an IGMP join for the specified multicast group, and begins receiving packets. The sender ID links back to the IS-04 registry, where the sender's full SDP (Session Description Protocol) file is available, describing the stream format (resolution, frame rate, sampling, bit depth).

Key characteristics of IS-05:
- HTTP REST — any standard HTTP client can interact with it
- JSON payloads — human-readable, debuggable with curl or a browser
- Staged + activated model: changes are staged first, then activated (immediate or at a scheduled time)
- WebSocket subscriptions to the IS-04 registry provide real-time state change notifications
- Bulk endpoint for salvos: `POST /x-nmos/connection/v1.1/bulk/receivers`
- Device self-description: IS-04 provides capability and constraint information before connection is attempted

| Characteristic | SW-P-08 | NMOS IS-05 |
|---|---|---|
| Transport | RS-422 serial or TCP | HTTP over TCP |
| Encoding | Binary | JSON |
| Human-readable | No | Yes |
| Device discovery | No | Yes (IS-04) |
| Flow metadata | No | Yes (SDP via IS-04) |
| Bulk operations | Vendor-specific salvo | Standard bulk endpoint |
| Authentication | None | OAuth2 (IS-10, optional) |
| Open standard | No (proprietary) | Yes (AMWA open spec) |

## Tally: Physical Wiring vs. IS-07

### SDI Tally

In an SDI facility, tally is a voltage-level signal. When a source goes on-air (is taken to program), the router or production switcher closes a relay or asserts a GPIO line. That voltage travels over dedicated tally wiring to camera control units, operator panels, on-camera tally lights, and production monitors. The system is simple and deterministic: the wire is either high or low.

Problems with physical tally:
- Requires dedicated copper cabling throughout the facility
- Tally state is tied to physical GPIO on specific hardware
- Difficult to integrate with virtual or software sources
- Adding new tally destinations requires running new cable

### NMOS IS-07 (Event & Tally)

IS-07 defines a mechanism for broadcasting state changes — including tally events — over the network using WebSocket connections. An IS-07 source publishes events (e.g. "source 12 is on program") to an event emitter. Subscribers (camera tally lights, monitor walls, operator panels) connect to the emitter via WebSocket and receive state updates in real time.

IS-07 events are JSON objects carrying the source identity, event type, and current state. The spec supports boolean events (on/off), string events (labels), and number events (levels).

IS-07 adoption is growing but not universal. Many facilities use a hybrid approach:
- IS-07 for software-native tally consumers (operator UIs, NLE integrations)
- TSL UMD protocol over IP for hardware UMD displays (well-supported and widely deployed)
- Vendor-specific tally APIs for production switchers (Ross, Grass Valley, Sony)

## GPI/GPO: Contact Closures to Software Events

SDI facilities use GPIO (General Purpose Input/Output) for triggering events between equipment. A GPI input detects a contact closure (e.g. from a remote panel button or an automation system). A GPO output drives a relay or transistor closure to trigger downstream equipment.

In ST 2110 and IP-native facilities, the equivalent mechanisms are:

| SDI GPIO | IP Equivalent | Use Case |
|---|---|---|
| GPI contact closure in | MQTT message, HTTP POST webhook, IS-07 event | Remote trigger from control panel |
| GPO contact closure out | MQTT, REST API, or IS-07 driving a GPIO gateway | Trigger legacy equipment from IP automation |
| GPIO cable run | MQTT broker or HTTP webhook over existing IP network | No dedicated cabling required |
| GPIO state monitoring | IS-07 WebSocket subscription | Real-time state visibility |

For facilities that must interface IP systems with legacy GPIO equipment, hardware gateway devices convert between contact closures and MQTT/REST events. Several router and production switcher manufacturers offer gateway modules.

## UMD: Under Monitor Display

UMD (Under Monitor Display) controllers — devices that drive text labels on production monitor lower thirds — use the TSL UMD protocol. TSL UMD v3.1 and the newer v5 protocol are well-supported over UDP/IP. Most UMD displays and controllers already support TSL over IP, making this one of the simpler SDI-to-IP transitions.

| Approach | Protocol | Notes |
|---|---|---|
| Legacy TSL UMD | Serial (RS-422) | Common in older facilities |
| TSL UMD over IP | TSL v3.1 or v5 over UDP | Most modern UMD hardware supports this directly |
| NMOS IS-07 UMD | IS-07 string events | Growing support; requires IS-07-capable UMD controller |
| Vendor UMD integration | Proprietary (Ross, Grass Valley, etc.) | Often exposed via NMOS on modern systems |

## Device Configuration: The Management Burden

This is the most significant operational difference in control and management. SDI devices are largely self-configuring: connect the BNC, set a channel number or format via DIP switches or a simple front-panel menu, and the device works. Configuration is minimal. A skilled engineer can install a new SDI card in minutes.

An ST 2110 device requires configuration across multiple layers before it will pass media:

| Configuration Item | SDI Equivalent | Typical ST 2110 Requirement |
|---|---|---|
| IP address / DHCP | None | Static IP or DHCP reservation; must be stable |
| Subnet / gateway | None | Correct subnet for management and media networks (often separate) |
| PTP domain | None | Must match facility PTP domain number (SMPTE domain 127 is typical) |
| PTP profile | None | SMPTE ST 2059-2 profile selection |
| NMOS IS-04 registry address | None | Device must know where to register |
| Multicast send address | None | Unique multicast group IP for each sender flow |
| Multicast receive address | None | Must match sender; configured via IS-05 or manually |
| SDP file | None | Generated by sender, consumed by receiver for format negotiation |
| Media NIC selection | None | Multi-NIC devices must specify which interface carries media |
| ST 2110-21 sender model | None | Narrow or Wide timing model declaration |

A misconfigured IP address, wrong PTP domain, or incorrect multicast address will silently fail — no stream passes, no obvious error indicator. Systematic commissioning procedures and documented IP address plans are not optional in an ST 2110 facility.

## Legacy Integration: SW-P-08 to NMOS Gateways

Most facilities transitioning to ST 2110 have existing automation systems, control panels, and workflows built around SW-P-08 or GVG Native Protocol. Replacing all control infrastructure simultaneously is impractical.

Gateway devices and software translate between legacy protocols and NMOS:

| Gateway Type | Function | Examples |
|---|---|---|
| SW-P-08 to NMOS | Accepts SW-P-08 commands, issues IS-05 API calls | Grass Valley IP Gateway, Nevion VideoIPath, custom solutions |
| GVG NP to NMOS | As above for GVG Native Protocol | Similar options |
| NMOS to SW-P-08 | Translates IS-05 state to SW-P-08 tally for legacy panels | Required when new IP routing must feed legacy SDI control panels |
| GPIO to IS-07 | Converts contact closures to IS-07 events | Hardware gateway appliances |

These gateways allow a phased migration: keep the existing control layer and router control panels unchanged while the underlying routing infrastructure moves to IP.

## Automation System Integration

Broadcast automation systems (play-out servers, rundown controllers, master control) issue routing commands, trigger playback, and manage production workflows. In SDI facilities they speak SW-P-08 to routers, RS-422 to VTRs, and BVW or VDCP to play-out servers.

NMOS integration in automation platforms:

| Platform | NMOS Support |
|---|---|
| Viz Mosart | IS-04 device discovery, IS-05 connection management |
| Ross OverDrive | IS-04 / IS-05 support in current versions |
| Grass Valley Morpheus | Native NMOS integration |
| Imagine Versio | IS-04 / IS-05 supported |
| Dalet AmberFin / Galaxy | IS-05 routing integration |
| Pharos (formerly Pebble Beach) | NMOS IS-04/IS-05 |

For platforms that do not yet support NMOS natively, SW-P-08 to NMOS gateway software allows the automation system to continue using SW-P-08 commands while the network infrastructure operates on IS-05.

## Summary

| Control Capability | SDI Approach | ST 2110 / NMOS Approach |
|---|---|---|
| Routing commands | SW-P-08, GVG NP (binary, proprietary) | NMOS IS-05 (REST, JSON, open) |
| Tally | Physical GPIO wiring | NMOS IS-07 (WebSocket events) or TSL over IP |
| Monitor labels (UMD) | TSL serial or vendor protocol | TSL over UDP/IP, or IS-07 |
| GPI/GPO | Dedicated copper wiring | MQTT, REST webhooks, IS-07, or GPIO gateway |
| Device configuration | DIP switches, simple menus | IP addressing, PTP, SDP, multicast, IS-04/IS-05 |
| Automation integration | SW-P-08, RS-422, VDCP | NMOS IS-05, or SW-P-08 via gateway |
| Legacy compatibility | Native | Gateway devices available; phased migration feasible |

The management burden is the defining challenge of ST 2110 control. NMOS and REST APIs are more capable and more flexible than SW-P-08 — but they also require more rigorous configuration, documentation, and operational discipline. Facilities transitioning to IP must invest in commissioning procedures, IP address plans, and staff training on the new control paradigm.
