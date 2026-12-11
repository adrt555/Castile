import type { Metadata } from "next";
import Link from "next/link";
import prisma from "../../../../lib/prisma";
import { verifyAction } from "../../../../lib/appointmentEmails";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage appointment | Castile", robots: { index: false, follow: false } };

type SP = Promise<{ id?: string; a?: string; sig?: string; done?: string; mail?: string }>;

export default async function ManageAppointment({ searchParams }: { searchParams: SP }) {
    const { id = "", a = "", sig = "", done, mail } = await searchParams;
    const valid = verifyAction(id, a, sig);
    const appt = valid ? await prisma.appointment.findUnique({ where: { id } }) : null;
    const confirm = a === "confirm";

    return (
        <div className="bg-ivory pt-[76px] sm:pt-[88px] min-h-[80vh]">
            <div className="mx-auto max-w-xl px-5 sm:px-8 py-16 sm:py-24">
                <p className="eyebrow mb-4">Appointment</p>
                {!valid || !appt ? (
                    <>
                        <h1 className="font-display text-5xl text-ink">Link not valid.</h1>
                        <p className="mt-4 text-stone">This link is invalid or the appointment no longer exists.</p>
                    </>
                ) : (
                    <>
                        <h1 className="font-display text-5xl text-ink leading-tight">
                            {done ? (confirm ? "Confirmed." : "Declined.") : confirm ? "Confirm this appointment?" : "Decline this appointment?"}
                        </h1>
                        {done && (
                            <p className="mt-4 text-stone">
                                {done === "already"
                                    ? `It was already ${appt.status.toLowerCase()}. No email was sent.`
                                    : mail === "failed"
                                        ? "Status saved, but the email to the client failed. Please contact them directly."
                                        : confirm
                                            ? `${appt.name} was emailed a confirmation with a calendar invite.`
                                            : `${appt.name} was emailed and invited to choose another time.`}
                            </p>
                        )}

                        <dl className="mt-10 border-t border-line">
                            {[
                                ["Client", appt.name],
                                ["When", `${appt.date} · ${appt.timeSlot} (ET)`],
                                ["Format", appt.meetingType || "—"],
                                ["Phone", appt.phone],
                                ["Email", appt.email],
                                ["Status", appt.status],
                            ].map(([k, v]) => (
                                <div key={k} className="grid grid-cols-[110px_1fr] gap-4 py-4 border-b border-line">
                                    <dt className="font-caps text-[10.5px] tracking-[0.26em] text-gold pt-1">{k}</dt>
                                    <dd className="text-ink break-words">{v}</dd>
                                </div>
                            ))}
                        </dl>

                        {!done && (
                            <form action="/api/appointments/action" method="post" className="mt-10 flex flex-wrap gap-3">
                                <input type="hidden" name="id" value={id} />
                                <input type="hidden" name="a" value={a} />
                                <input type="hidden" name="sig" value={sig} />
                                <button type="submit" className={confirm ? "btn-gold" : "btn-ink"}>
                                    {confirm ? "Confirm & email client" : "Decline & email client"}
                                </button>
                            </form>
                        )}
                    </>
                )}
                <Link href="/" className="link-line mt-12 inline-block text-sm text-stone">castileusa.com</Link>
            </div>
        </div>
    );
}
