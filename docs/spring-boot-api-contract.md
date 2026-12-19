# Spring Boot public appointment API contract

This is the proposed wire contract for a future integration. The current website still uses
the local mock availability fixture and creates only a preview; it does not call these endpoints,
persist a booking, reserve a slot, or confirm an appointment.

## Trust boundaries

- Resolve the tenant from the verified request host/domain on the server. Do not accept a
  `tenantId` in query parameters, headers, or JSON as proof of tenant identity.
- `doctorId` and `serviceId` are public selection references only. The server must verify both
  belong to the resolved tenant and that the service is bookable for that doctor.
- Treat the requested timezone as an IANA timezone preference and validate it. Return the
  canonical tenant/service timezone in availability results; never use the client to override
  server schedule configuration.
- The server owns slot duration, availability, appointment status, and appointment references.
  Ignore client attempts to set those values.
- Availability is advisory, not a reservation. The create endpoint must re-check the slot and
  reserve it atomically with creating the request.

## 1. Read availability

`GET /api/public/v1/availability`

Query parameters:

| Name | Type | Meaning |
| --- | --- | --- |
| `doctorId` | string | Doctor selection reference; server validates tenant membership. |
| `serviceId` | string | Consultation service reference; server validates doctor and tenant membership. |
| `requestedDate` | `YYYY-MM-DD` | Requested local calendar date. |
| `timeZone` | IANA timezone string | Explicit requested timezone, e.g. `Asia/Dhaka`; server validates and returns its configured timezone. |

No tenant identifier is sent. The server resolves it from the verified host.

`200 OK` response:

```json
{
  "availabilityToken": "opaque-server-generated-snapshot-token",
  "expiresAt": "2026-12-19T05:30:00Z",
  "timeZone": "Asia/Dhaka",
  "slots": [
    {
      "slotId": "slot_01J...",
      "startsAt": "2026-12-20T10:00:00+06:00",
      "endsAt": "2026-12-20T10:20:00+06:00",
      "durationMinutes": 20,
      "status": "available"
    },
    {
      "slotId": "slot_01K...",
      "startsAt": "2026-12-20T10:20:00+06:00",
      "endsAt": "2026-12-20T10:40:00+06:00",
      "durationMinutes": 20,
      "status": "unavailable"
    }
  ]
}
```

`availabilityToken` identifies a short-lived snapshot and binds the resolved tenant, doctor,
service, date, timezone, and slot set. It is not a reservation or authorization credential.
`expiresAt` is an RFC 3339 UTC timestamp. Slot duration and timestamps are generated from the
server's schedule and service configuration.

## 2. Create an appointment request

`POST /api/public/v1/appointment-requests`

Headers:

```http
Content-Type: application/json
Idempotency-Key: 8b19c638-9e53-4d18-80c4-56bd9e7e...
```

The client creates the idempotency key once per user submission and reuses it for retries of that
same submission. The server must persist/enforce the key within the resolved tenant scope, return
the original result for an identical retry, and reject reuse with a different payload. A client
key alone provides no idempotency guarantee.

Request body:

```json
{
  "doctorId": "doctor_public_ref",
  "serviceId": "service_public_ref",
  "slotId": "slot_01J...",
  "availabilityToken": "opaque-server-generated-snapshot-token",
  "patient": {
    "name": "Sample Patient",
    "phone": "+880 1712-345678"
  }
}
```

The request contains no `tenantId`, appointment reference, status, timezone, or slot duration.
The doctor and service IDs are references to validate, not authorization proof. The server must
validate the token and slot expiry, confirm current availability, and atomically reserve the slot
while creating the request. If another request has taken the slot, do not create a request.

`201 Created` response:

```json
{
  "requestId": "request_01M...",
  "appointmentReference": "APT-2026-000123",
  "status": "pending_confirmation",
  "createdAt": "2026-12-19T04:56:53Z",
  "doctorId": "doctor_public_ref",
  "serviceId": "service_public_ref",
  "slot": {
    "slotId": "slot_01J...",
    "startsAt": "2026-12-20T10:00:00+06:00",
    "endsAt": "2026-12-20T10:20:00+06:00",
    "timeZone": "Asia/Dhaka",
    "durationMinutes": 20
  }
}
```

Only the server assigns `appointmentReference` and `status`. A `confirmed` response is valid only
after the server has committed the reservation and the practice's confirmation rules are met. A
request accepted for later review remains `pending_confirmation`; the frontend must display that
status and must not infer confirmation from HTTP success.

## Error responses and stale selections

Use Spring `ProblemDetail` / RFC 9457 fields with the typed `code` extension. Example:

```json
{
  "type": "https://api.example.test/problems/availability-expired",
  "title": "Availability expired",
  "status": 409,
  "detail": "Refresh availability and select a current time.",
  "instance": "/api/public/v1/appointment-requests",
  "code": "AVAILABILITY_EXPIRED",
  "retryable": true
}
```

Expected codes include:

| HTTP | `code` | Client behavior |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Show `fieldErrors`; preserve recoverable patient input. |
| `404` | `INVALID_REFERENCE` | Refresh tenant/doctor/service selection; do not disclose cross-tenant records. |
| `409` | `AVAILABILITY_EXPIRED` | Reload availability and require a fresh slot selection. |
| `409` | `SLOT_UNAVAILABLE` | Keep patient input, refresh availability, and ask the patient to select again. |
| `409` | `IDEMPOTENCY_CONFLICT` | Do not retry with a new key silently; surface a recoverable error. |
| `429` | `RATE_LIMITED` | Respect `Retry-After` and prevent rapid duplicate requests. |
| `5xx` | `INTERNAL_ERROR` | Show a non-confirmation error and allow a safe retry with the same idempotency key. |

The client may check `expiresAt` before submission for a faster experience, but the server is the
authority and must reject expired snapshots and stale slots even if the client submits them.
Never treat the availability token as a lock.

## Frontend integration boundary

`app/services/api-contracts.ts` defines the typed wire request, response, IANA timezone, and
ProblemDetail contracts. No HTTP adapter is implemented. `AvailabilityService` and
`mockAvailabilityService` remain the explicitly labeled local preview fixture; replace the service
implementation only when the Spring Boot endpoints and tenant-domain resolution are available.
