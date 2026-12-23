'use server';
import { revalidatePath } from 'next/cache';
import { exec } from '@nully/core/db';

// Records Eyal's decision only. Executing an approved proposal is a separate step,
// run by an executor that holds a key scoped to one channel.
export async function decide(formData: FormData) {
  const id = Number(formData.get('id'));
  const decision = String(formData.get('decision'));
  const note = String(formData.get('note') ?? '').slice(0, 1000);
  if (!Number.isInteger(id) || !['approved', 'rejected'].includes(decision)) return;
  await exec`update mkt.proposals set status = ${decision}::mkt.proposal_status, decided_at = now(), decided_note = ${note || null}
             where id = ${id} and status = 'pending'`;
  revalidatePath('/');
}
