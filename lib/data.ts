export const source = 'https://guides.sll.texas.gov/landlord-tenant-law/security-deposits';
export const steps = [
 { title: 'Prepare your move-out', detail: 'Keep your lease, deposit receipt, and dated condition photos together.' },
 { title: 'Hand over & share your address', detail: 'Keep a record of surrendering the property and provide your forwarding address in writing.' },
 { title: 'Wait for the refund', detail: 'Texas generally requires a refund within 30 days of surrender. The written forwarding-address requirement matters.' },
 { title: 'Review any deductions', detail: 'Normal wear and tear cannot be deducted. Itemization requirements have an exception involving unpaid, undisputed rent.' },
 { title: 'Resolve & close the loop', detail: 'Compare the response with your records. The official guide links to demand-letter resources and court information.' },
];
export type Experience = { id: string; step: number; days: number; obstacle: string; resolution: string; exception: string; outcome: 'resolved' | 'pending' | 'unresolved'; created_at: string; is_demo?: boolean };
export type Draft = Omit<Experience, 'id' | 'created_at' | 'is_demo'>;
export const demo: Experience[] = [
 {id:'demo-1',step:2,days:24,obstacle:'No update after move-out',resolution:'Sent a written follow-up with my forwarding address.',exception:'',outcome:'resolved',created_at:'2026-12-08T12:00:00Z',is_demo:true},
 {id:'demo-2',step:3,days:12,obstacle:'Disputed cleaning deduction',resolution:'Shared dated move-out photos and requested a review.',exception:'Shared lease with a roommate',outcome:'resolved',created_at:'2026-12-09T12:00:00Z',is_demo:true},
 {id:'demo-3',step:2,days:32,obstacle:'Still waiting for a response',resolution:'Requested a written status update.',exception:'Moved out of state',outcome:'pending',created_at:'2026-12-10T12:00:00Z',is_demo:true},
];
export function normalizeDraft(d: Draft): Draft {
 const clean = (text: string) => text.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
 return {...d, obstacle:clean(d.obstacle), resolution:clean(d.resolution), exception:clean(d.exception)};
}
export function matchesProcess(query: string) {
 const searchable = 'security deposit recovery texas apartment renting move out';
 return query.toLowerCase().trim().split(/\s+/).every(word => searchable.includes(word));
}
export function validateDraft(d: Draft,count=steps.length): string | null {
 d = normalizeDraft(d);
 if (!Number.isInteger(d.step) || d.step < 0 || d.step >= count) return 'Choose a valid journey step.';
 if (!Number.isInteger(d.days) || d.days < 0 || d.days > 3650) return 'Enter a whole number of days from 0 to 3650.';
 if (!['resolved','pending','unresolved'].includes(d.outcome)) return 'Choose a valid outcome.';
 if (!/[\p{L}\p{N}]/u.test(d.obstacle)) return 'Describe your experience using words, not only symbols or invisible characters.';
 if (d.obstacle.trim().length < 5 || d.obstacle.length > 500) return 'Describe the experience in 5–500 characters.';
 if (d.resolution.length > 500 || d.exception.length > 300) return 'Please shorten the resolution or exception.';
 return null;
}
export function aggregate(rows: Experience[],count=steps.length) {
 const days = rows.map(r=>r.days).sort((a,b)=>a-b);
 const n=days.length;
 return { count:n, median:n ? (days[Math.floor((n-1)/2)]+days[Math.floor(n/2)])/2 : null, resolved:rows.filter(r=>r.outcome==='resolved').length, byStep:Array.from({length:count},(_,i)=>rows.filter(r=>r.step===i).length) };
}
