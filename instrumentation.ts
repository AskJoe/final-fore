// Idempotent backstop for ready-file receipts. The upload trigger handles normal intake.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.RENDER !== 'true'
    || process.env.NEXT_PHASE === 'phase-production-build' || process.env.FINAL_FORE_TEST_BUILD === '1') return;
  const {researchAdmin} = await import('./lib/research/config');
  async function check() {
    try {
      const {data, error} = await researchAdmin().rpc('ff_reconcile_broadcast_intake', {single_id: null});
      if (error) throw error;
      console.info('Broadcast intake checked. New or changed receipts:', data);
    } catch {
      console.error('Broadcast intake check failed. Check research service configuration and receipts.');
    }
  }
  void check();
  setInterval(check, 24 * 60 * 60 * 1000).unref();
}
