# Verified order inputs

TV and radio rates come from the published quote records already in the database. Saved placements retain their existing terms. To change an agreed broadcast rate in the workbook, publish a verified rate for the placement and flight, then approve it in the workbook. Pricing and schedule changes use the open order's saved revision.

The migration creates `ff_verified_order_inputs`, a service-role-only table for inputs that did not have a structured source. Each record is scoped by `client_id`, `market_id`, and `year`. Set `source_ref` to a human-readable reference for the verification. Publish only after reviewing the exact value, units, market, placement, and applicable period.

| Kind | Payload |
| --- | --- |
| `past-broadcast` | `media` (TV or Radio), `station`, `program`, `days`, `format`, `rate`. Optional `quantity` and `impressions`. Use the year the order ran. |
| `past-digital` | `product`, `vendor`, `format`, `start`, `end`, `amount`, `feeBasisPoints`, `impressions`. Use the year the order ran. |
| `digital-quote` | Same fields as prior Digital. Use the year and exact dates for the current quote. Set `replacesLineId` to publish revised terms for a specific saved digital placement. Review and apply those terms in the regional Make order view. |
| `broadcast-rate` | `lineId`, `start`, `end`, `rate`. Use the saved line ID and the dates covered by the confirmed price. |
| `buying-policy` | Optional `audience`, `ratingPeriod`, `ratingProvider`, `minimumRadioMinutes`, `minimumRadioSpotsPerWeek`, and `allowedMedia`. One record per client, market, and year. |

Use integer cents for prices, basis points for fees (e.g. 1500 for 15%), counts for impressions (`null` when unavailable on Digital), and ISO dates for flights. If covered periods have conflicting rates for the same placement, resolve the discrepancy in the verified records before approval. Publishing inputs does not reprice or reschedule saved orders. Missing rates and history are surfaced in the app and Frankie.

Archive workbooks, PDFs, and other files remain available for explicit cross-checks. The app generates PDF downloads directly from the selected saved revision. Draft PDF downloads do not finalize or send an order.
