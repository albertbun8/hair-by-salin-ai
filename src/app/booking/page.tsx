import type { Metadata } from "next";
import BookingConfirmation from "@/components/BookingConfirmation";
import BookingDayPicker from "@/components/BookingDayPicker";
import BookingDetailsForm from "@/components/BookingDetailsForm";
import BookingServicePicker from "@/components/BookingServicePicker";
import BookingSteps from "@/components/BookingSteps";
import BookingTimePicker from "@/components/BookingTimePicker";
import { bookingPage } from "@/data/bookingPage";
import { formatTime } from "@/data/hours";
import { site } from "@/data/site";
import {
  bookingHref,
  findBookableService,
  formatDay,
  readParams,
  resolveStep,
  type BookingStep,
  type BusyTimes,
} from "@/lib/bookingFlow";
import { getBusyTimes, getConfirmation } from "@/lib/bookingQueries";
import type { Confirmation } from "@/lib/bookingSave";

// Our own booking flow (PLAN.md step 34), driven by the URL so it works
// without JavaScript: service → day → time → details → confirmation (step 35:
// the booking is saved). Not linked and not
// indexed until it goes live (step 39); "Book now" still points to Vagaro.
export const metadata: Metadata = {
  title: bookingPage.title,
  robots: { index: false, follow: false },
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export default async function BookingPage(props: PageProps<"/booking">) {
  const params = readParams(await props.searchParams);

  if (params.booked) {
    let confirmation: Confirmation | null;
    try {
      confirmation = await getConfirmation(params.booked);
    } catch (error) {
      console.error("Could not read the booking:", error);
      return <Unavailable text={bookingPage.loadFailed} />;
    }
    if (!confirmation) {
      return <Unavailable text={bookingPage.booked.notFound} />;
    }
    return (
      <Shell>
        <BookingConfirmation
          service={confirmation.serviceName}
          day={formatDay(confirmation.date, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
          time={formatTime(confirmation.time)}
        />
      </Shell>
    );
  }

  // Reading searchParams makes the page render on every request, so `now`
  // and the busy times are current.
  const now = new Date();

  let step: BookingStep;
  // The service is checked first, so a wrong link never reads the database.
  if (!params.service) {
    step = { step: "service" };
  } else if (!findBookableService(params.service)) {
    step = { step: "service", notice: "unknownService" };
  } else {
    let busy: BusyTimes;
    try {
      busy = await getBusyTimes(now);
    } catch (error) {
      console.error("Could not read busy times:", error);
      return <Unavailable text={bookingPage.loadFailed} />;
    }
    step = resolveStep(params, {
      ...busy,
      now,
    });
  }

  return (
    <Shell>
      <BookingSteps step={step} />
      <div className="mt-10">
        {step.step === "service" && <BookingServicePicker step={step} />}
        {step.step === "date" && <BookingDayPicker step={step} />}
        {step.step === "time" && <BookingTimePicker step={step} />}
        {step.step === "details" && (
          <BookingDetailsForm
            service={step.service.service.id}
            date={step.date}
            time={step.time}
            chooseAnotherHref={bookingHref({
              service: step.service.service.id,
              date: step.date,
            })}
          />
        )}
      </div>
    </Shell>
  );
}

/** A message instead of the flow, with the phone number. */
function Unavailable({ text }: { text: string }) {
  return (
    <Shell>
      <p className="mt-10 border-l-2 border-gold pl-4">
        {text}{" "}
        <a
          href={site.phoneHref}
          className={`whitespace-nowrap underline underline-offset-4 ${focusRing}`}
        >
          {site.phone}
        </a>
        .
      </p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 px-6 py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-center text-xs font-medium tracking-[0.28em] text-gold uppercase">
          {bookingPage.eyebrow}
        </p>
        <h1 className="mt-3 text-center font-serif text-[clamp(2.125rem,5vw,3rem)] font-light tracking-[0.08em] uppercase">
          {bookingPage.title}
        </h1>
        {children}
      </div>
    </main>
  );
}
