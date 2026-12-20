# Frankie instruction library

Open **Frankie library** from the app navigation. Use **Client settings** to find a client, or open **Frankie settings** from the Clients directory. Each client has its own standard field values and can have extra text, number, yes/no, or choice fields.

Members can view published records. An authorized library editor can create and edit records, save drafts, publish, and restore a recent version as a draft. The library records each save, publish, and restore with its timestamp and the editor’s user ID. A draft stays out of the active order context until an editor publishes it. To retire an instruction, mark it for retirement, save the draft, and publish it.

## Release and editor access

1. Apply `20261220142314_verified_order_inputs.sql` if it is pending, then apply `20261220145500_instruction_library.sql`. The second migration creates library tables and imports the six skills and five connector records as drafts. It makes no writes to order records or issued PDFs.
2. A database administrator adds the authorized member’s existing user ID to `public.ff_library_editors`. A member without that grant can view published content. Library editing is intentionally separate from ordinary Final Fore membership. Apply schema or access changes only after approval.
3. Deploy the app and connector. An editor can publish a single instruction and verify that it appears in an authenticated Frankie market context. Publish the remaining reviewed records after that check. Release the Ask Frankie 0.5.9 package after the app connector supports published guidance. The ZIP is a partial update for the existing private plugin.
4. Verify a test client through **Client settings**. Save and publish a test setting, reopen Frankie, and check the setting and its source against the same saved order revision. The database revision check rejects a stale proposal if applicable client settings or published instructions change before approval.

## Data use

The library provides guidance and typed client defaults. Verified market rules take precedence for the fields they supply. Additional client fields provide context. Quote rates, CPMs, delivery, and schedule eligibility continue to come from verified database records and app checks. The library does not generate order documents. The saved-order PDF export remains in the Orders app.

App and connector checks can use `npm test` and `npm run build`. Run `tests/instruction-library.sql` only in a disposable database after applying the library migration. It creates synthetic actors and two client scopes inside a transaction and rolls back its fixture changes.
